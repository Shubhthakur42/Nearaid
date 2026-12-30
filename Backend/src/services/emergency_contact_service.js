const crypto = require("crypto");
const { parsePhoneNumberFromString } = require("libphonenumber-js");
const { env } = require("../config");
const { emergencyContactRepository, auditLogRepository } = require("../repositories");
const { ApiError } = require("../utils");
const { sendSms } = require("./sms_provider");

const normalizePhone = (value) => {
  const phone = parsePhoneNumberFromString(String(value || "").trim(), env.PHONE_DEFAULT_REGION);
  if (!phone || !phone.isValid()) {
    throw new ApiError(400, "A valid phone number is required");
  }
  return phone.number;
};

const hashOtp = (code) => crypto.createHash("sha256").update(String(code)).digest("hex");

class EmergencyContactService {
  async list(ownerId) {
    return emergencyContactRepository.findByOwner(ownerId);
  }

  async create(owner, data, ip) {
    const phone = normalizePhone(data.phone);
    if (owner.phone) {
      const ownerPhone = normalizePhone(owner.phone);
      if (phone === ownerPhone) {
        throw new ApiError(400, "You cannot add your own phone number as a contact");
      }
    }

    const count = await emergencyContactRepository.countByOwner(owner._id);
    if (count >= 5) {
      throw new ApiError(400, "A user can have at most 5 emergency contacts");
    }

    if (await emergencyContactRepository.findOwnedByPhone(owner._id, phone)) {
      throw new ApiError(409, "This phone number is already in your emergency contacts");
    }

    if (data.isPrimary) {
      await emergencyContactRepository.clearPrimary(owner._id);
    }

    const contact = await emergencyContactRepository.create({
      owner: owner._id,
      fullName: data.fullName,
      phone,
      relationship: data.relationship,
      email: data.email || null,
      isPrimary: Boolean(data.isPrimary) || count === 0,
    });

    await this._audit(owner._id, "contact_created", contact._id, ip);
    return contact;
  }

  async update(owner, contactId, data, ip) {
    const contact = await emergencyContactRepository.findOwnedById(owner._id, contactId);
    if (!contact) throw new ApiError(404, "Emergency contact not found");

    const updates = {};
    if (data.fullName !== undefined) updates.fullName = data.fullName;
    if (data.relationship !== undefined) updates.relationship = data.relationship;
    if (data.email !== undefined) updates.email = data.email || null;

    if (data.phone !== undefined) {
      const phone = normalizePhone(data.phone);
      if (owner.phone) {
        const ownerPhone = normalizePhone(owner.phone);
        if (phone === ownerPhone) {
          throw new ApiError(400, "You cannot add your own phone number as a contact");
        }
      }
      if (phone !== contact.phone) {
        const duplicate = await emergencyContactRepository.findOwnedByPhone(owner._id, phone);
        if (duplicate && String(duplicate._id) !== String(contact._id)) {
          throw new ApiError(409, "This phone number is already in your emergency contacts");
        }
        updates.phone = phone;
        updates.verified = false;
        updates.verifiedAt = null;
        updates.otpHash = null;
        updates.otpExpiresAt = null;
        updates.otpAttempts = 0;
        updates.otpSentAt = null;
      }
    }

    if (data.isPrimary === true) {
      await emergencyContactRepository.clearPrimary(owner._id);
      updates.isPrimary = true;
    } else if (data.isPrimary === false) {
      updates.isPrimary = false;
    }

    Object.assign(contact, updates);
    await contact.save();
    await this._audit(owner._id, "contact_updated", contact._id, ip);
    return contact;
  }

  async remove(owner, contactId, ip) {
    const contact = await emergencyContactRepository.findOwnedById(owner._id, contactId);
    if (!contact) throw new ApiError(404, "Emergency contact not found");
    await emergencyContactRepository.deleteById(contact._id);
    await this._audit(owner._id, "contact_deleted", contact._id, ip);
    return {};
  }

  async markPrimary(owner, contactId, ip) {
    const contact = await emergencyContactRepository.findOwnedById(owner._id, contactId);
    if (!contact) throw new ApiError(404, "Emergency contact not found");
    await emergencyContactRepository.clearPrimary(owner._id);
    contact.isPrimary = true;
    await contact.save();
    await this._audit(owner._id, "contact_primary_changed", contact._id, ip);
    return contact;
  }

  async sendCode(owner, contactId, ip) {
    const contact = await emergencyContactRepository.findOwnedById(owner._id, contactId);
    if (!contact) throw new ApiError(404, "Emergency contact not found");
    if (contact.verified) return { alreadyVerified: true };

    const cooldownEnd = contact.otpSentAt
      ? new Date(contact.otpSentAt).getTime() + env.OTP_SEND_COOLDOWN_SECONDS * 1000
      : 0;
    if (Date.now() < cooldownEnd) {
      throw new ApiError(429, "Please wait before requesting another verification code");
    }

    const code = String(crypto.randomInt(100000, 1000000));
    contact.otpHash = hashOtp(code);
    contact.otpExpiresAt = new Date(Date.now() + env.OTP_TTL_SECONDS * 1000);
    contact.otpAttempts = 0;
    contact.otpSentAt = new Date();
    await contact.save();

    let delivery = "skipped";
    try {
      const result = await sendSms({
        to: contact.phone,
        body: `Your NearAid verification code is ${code}. It expires in ${env.OTP_TTL_SECONDS} seconds.`,
      });
      delivery = result.status;
    } catch {
      delivery = "failed";
    }
    await this._audit(owner._id, "contact_otp_sent", contact._id, ip);
    return { expiresInSeconds: env.OTP_TTL_SECONDS, delivery };
  }

  async confirmCode(owner, contactId, code, ip) {
    const contact = await emergencyContactRepository.findOwnedById(owner._id, contactId);
    if (!contact) throw new ApiError(404, "Emergency contact not found");
    if (contact.verified) return contact;
    if (!contact.otpHash || !contact.otpExpiresAt) {
      throw new ApiError(400, "Request a verification code first");
    }
    if (Date.now() > new Date(contact.otpExpiresAt).getTime()) {
      throw new ApiError(400, "Verification code has expired");
    }
    if (contact.otpAttempts >= env.OTP_MAX_ATTEMPTS) {
      throw new ApiError(429, "Too many verification attempts");
    }

    contact.otpAttempts += 1;
    if (hashOtp(code) !== contact.otpHash) {
      await contact.save();
      throw new ApiError(400, "Invalid verification code");
    }

    contact.verified = true;
    contact.verifiedAt = new Date();
    contact.otpHash = null;
    contact.otpExpiresAt = null;
    contact.otpAttempts = 0;
    contact.otpSentAt = null;
    await contact.save();
    await this._audit(owner._id, "contact_verified", contact._id, ip);
    return contact;
  }

  async _audit(actorId, action, contactId, ip) {
    await auditLogRepository.create({
      actor: actorId,
      action,
      entity: `EmergencyContact:${contactId}`,
      ip: ip || null,
    });
  }
}

module.exports = new EmergencyContactService();

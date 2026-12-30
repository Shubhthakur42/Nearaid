const { emergencyContactRepository, smsNotificationRepository } = require("../repositories");
const { sendSms } = require("./sms_provider");
const { env } = require("../config");

class SmsNotificationService {
  async notifyActivation(sos, requesterName) {
    const contacts = await emergencyContactRepository.findByOwner(sos.requester);
    return this._notifyContacts(sos, contacts.filter((contact) => contact.verified), "activation", requesterName);
  }

  async notifyEnded(sos, requesterName) {
    const contacts = await emergencyContactRepository.findByOwner(sos.requester);
    return this._notifyContacts(sos, contacts.filter((contact) => contact.verified), "ended", requesterName);
  }

  async notifyLocationUpdate(sos, requesterName) {
    const contacts = await emergencyContactRepository.findByOwner(sos.requester);
    return this._notifyContacts(sos, contacts.filter((contact) => contact.verified), "location_update", requesterName);
  }

  async listForSos(sosId) {
    const records = await smsNotificationRepository.findBySos(sosId);
    return records.map((record) => ({
      contact: record.contact,
      kind: record.kind,
      status: record.status,
      provider: record.provider,
      providerMessageId: record.providerMessageId,
      error: record.error,
    }));
  }

  async _notifyContacts(sos, contacts, kind, requesterName) {
    const [lng, lat] = sos.location.coordinates;
    const mapLink = `https://maps.google.com/?q=${lat},${lng}`;
    const bodyByKind = {
      activation: `${requesterName} activated an Emergency SOS. Location: ${mapLink}. Call them now, and call 112 if life is at risk.`,
      ended: `${requesterName}'s SOS has ended. No further location updates will be shared. Call 112 if you are still concerned.`,
      location_update: `${requesterName} explicitly shared an updated SOS location: ${mapLink}. Call them now, and call 112 if life is at risk.`,
    };

    const results = [];
    for (const contact of contacts) {
      const existing = await smsNotificationRepository.findForContactAndKind(sos._id, contact._id, kind);
      if (existing) {
        results.push(existing);
        continue;
      }

      let record;
      try {
        record = await smsNotificationRepository.create({
          sos: sos._id,
          contact: contact._id,
          kind,
          status: "queued",
          provider: env.SMS_PROVIDER,
        });
        const result = await sendSms({ to: contact.phone, body: bodyByKind[kind] });
        record.status = result.status;
        record.providerMessageId = result.providerMessageId;
        record.error = result.error;
        await record.save();
      } catch (error) {
        if (!record) continue;
        record.status = "failed";
        record.error = error.message ? String(error.message).slice(0, 500) : "SMS failed";
        await record.save();
      }
      results.push(record);
    }
    return results;
  }
}

module.exports = new SmsNotificationService();

const { env } = require("../config");

const consoleProvider = {
  async sendSms({ to, body }) {
    console.log(`[SMS:console] to=${to} body=${body}`);
    return { status: "skipped", providerMessageId: null, error: null };
  },
};

const twilioProvider = {
  async sendSms({ to, body }) {
    if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN || !env.TWILIO_FROM_NUMBER) {
      return { status: "failed", providerMessageId: null, error: "Twilio SMS is not configured" };
    }
    try {
      const twilio = require("twilio")(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);
      const message = await twilio.messages.create({
        to,
        from: env.TWILIO_FROM_NUMBER,
        body,
      });
      const delivered = ["delivered", "success"].includes(String(message.status).toLowerCase());
      return {
        status: delivered ? "delivered" : "sent_to_provider",
        providerMessageId: message.sid || null,
        error: null,
      };
    } catch (error) {
      return {
        status: "failed",
        providerMessageId: null,
        error: error.message ? String(error.message).slice(0, 500) : "Twilio SMS failed",
      };
    }
  },
};

const sendSms = async ({ to, body }) => {
  const provider = env.SMS_PROVIDER === "twilio" ? twilioProvider : consoleProvider;
  return provider.sendSms({ to, body });
};

module.exports = { sendSms };

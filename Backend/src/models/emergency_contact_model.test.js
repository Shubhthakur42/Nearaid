process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017";
process.env.DB_NAME = "nearaid_test";
process.env.SOS_ENABLED = "true";
process.env.ACCESS_TOKEN_SECRET = "test-access-secret-at-least-32-characters";
process.env.REFRESH_TOKEN_SECRET = "test-refresh-secret-at-least-32-chars";

const crypto = require("crypto");
const mongoose = require("mongoose");
const supertest = require("supertest");
const jwt = require("jsonwebtoken");
const { MongoMemoryServer } = require("mongodb-memory-server");

const { User, EmergencyContact } = require("./index");

let mongo;
let app;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri(), { dbName: "nearaid_test" });
  app = require("../app");
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    EmergencyContact.deleteMany({}),
  ]);
});

const createUser = async (overrides = {}) =>
  User.create({
    name: "Test User",
    email: overrides.email || "test@example.com",
    password: "password123",
    phone: overrides.phone || "+919876543210",
  });

const bearer = (user) =>
  `Bearer ${jwt.sign({ id: user._id }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" })}`;

describe("Emergency contacts", () => {
  test("rejects unauthenticated access", async () => {
    const response = await supertest(app).get("/api/v1/contacts");
    expect(response.status).toBe(401);
  });

  test("creates, lists and marks a contact primary", async () => {
    const user = await createUser();
    const created = await supertest(app)
      .post("/api/v1/contacts")
      .set("Authorization", bearer(user))
      .send({
        fullName: "Asha Singh",
        phone: "9876543211",
        relationship: "Sister",
        isPrimary: true,
      });

    expect(created.status).toBe(201);
    expect(created.body.data.phone).toBe("+919876543211");

    const list = await supertest(app)
      .get("/api/v1/contacts")
      .set("Authorization", bearer(user));
    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(1);
  });

  test("rejects duplicate, own phone and sixth contact", async () => {
    const user = await createUser();
    const headers = { Authorization: bearer(user) };

    const own = await supertest(app).post("/api/v1/contacts").set(headers).send({
      fullName: "Me",
      phone: "+919876543210",
      relationship: "Self",
    });
    expect(own.status).toBe(400);

    for (let i = 0; i < 5; i += 1) {
      const response = await supertest(app).post("/api/v1/contacts").set(headers).send({
        fullName: `Contact ${i}`,
        phone: `987654321${i + 1}`,
        relationship: "Friend",
      });
      expect(response.status).toBe(201);
    }

    const duplicate = await supertest(app).post("/api/v1/contacts").set(headers).send({
      fullName: "Duplicate",
      phone: "+919876543212",
      relationship: "Friend",
    });
    expect([400, 409]).toContain(duplicate.status);

    const sixth = await supertest(app).post("/api/v1/contacts").set(headers).send({
      fullName: "Sixth",
      phone: "9876543299",
      relationship: "Friend",
    });
    expect(sixth.status).toBe(400);
  });

  test("prevents one owner from changing another owner's contact", async () => {
    const owner = await createUser();
    const other = await createUser({ email: "other@example.com", phone: "+919876543218" });
    const contact = await EmergencyContact.create({
      owner: owner._id,
      fullName: "Private Contact",
      phone: "+919876543217",
      relationship: "Friend",
    });

    const response = await supertest(app)
      .patch(`/api/v1/contacts/${contact._id}`)
      .set("Authorization", bearer(other))
      .send({ fullName: "Changed" });
    expect(response.status).toBe(404);
  });

  test("sends OTP once per cooldown", async () => {
    const user = await createUser();
    const contact = await EmergencyContact.create({
      owner: user._id,
      fullName: "OTP Contact",
      phone: "+919876543219",
      relationship: "Family",
    });

    const first = await supertest(app)
      .post(`/api/v1/contacts/${contact._id}/send-code`)
      .set("Authorization", bearer(user));
    expect(first.status).toBe(200);

    const second = await supertest(app)
      .post(`/api/v1/contacts/${contact._id}/send-code`)
      .set("Authorization", bearer(user));
    expect(second.status).toBe(429);
  });

  test("confirms OTP, rejects expiry and enforces attempt limit", async () => {
    const user = await createUser();
    const contact = await EmergencyContact.create({
      owner: user._id,
      fullName: "OTP Contact",
      phone: "+919876543216",
      relationship: "Family",
    });
    const code = "123456";
    contact.otpHash = crypto.createHash("sha256").update(code).digest("hex");
    contact.otpExpiresAt = new Date(Date.now() + 300000);
    contact.otpAttempts = 0;
    await contact.save();

    const wrong = await supertest(app)
      .post(`/api/v1/contacts/${contact._id}/confirm-code`)
      .set("Authorization", bearer(user))
      .send({ code: "654321" });
    expect(wrong.status).toBe(400);

    const success = await supertest(app)
      .post(`/api/v1/contacts/${contact._id}/confirm-code`)
      .set("Authorization", bearer(user))
      .send({ code });
    expect(success.status).toBe(200);
    expect(success.body.data.verified).toBe(true);

    await EmergencyContact.updateOne(
      { _id: contact._id },
      {
        $set: {
          otpHash: crypto.createHash("sha256").update("111111").digest("hex"),
          otpExpiresAt: new Date(Date.now() - 1000),
          otpAttempts: 0,
          verified: false,
        },
      }
    );

    const expired = await supertest(app)
      .post(`/api/v1/contacts/${contact._id}/confirm-code`)
      .set("Authorization", bearer(user))
      .send({ code: "111111" });
    expect(expired.status).toBe(400);

    contact.otpExpiresAt = new Date(Date.now() + 300000);
    contact.otpAttempts = 5;
    await contact.save();
    const limited = await supertest(app)
      .post(`/api/v1/contacts/${contact._id}/confirm-code`)
      .set("Authorization", bearer(user))
      .send({ code: "111111" });
    expect(limited.status).toBe(429);
  });
});

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017";
process.env.DB_NAME = "nearaid_test";
process.env.SOS_ENABLED = "true";
process.env.ACCESS_TOKEN_SECRET = "test-access-secret-at-least-32-characters";
process.env.REFRESH_TOKEN_SECRET = "test-refresh-secret-at-least-32-chars";
process.env.SOS_LOCATION_UPDATE_INTERVAL_SECONDS = "10";

const mongoose = require("mongoose");
const supertest = require("supertest");
const jwt = require("jsonwebtoken");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { User, Emergency, EmergencyContact, SmsNotification } = require("./index");
const { env } = require("../config");

let mongo;
let app;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri(), { dbName: "nearaid_test" });
  await Promise.all([User.init(), Emergency.init()]);
  app = require("../app");
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Emergency.deleteMany({}),
    EmergencyContact.deleteMany({}),
    SmsNotification.deleteMany({}),
  ]);
});

const createUser = async (overrides = {}) =>
  User.create({
    name: overrides.name || "SOS User",
    email: overrides.email || "sos@example.com",
    password: "password123",
  });

const bearer = (user) =>
  `Bearer ${jwt.sign({ id: user._id }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" })}`;

describe("Emergency SOS", () => {
  test("rejects unauthenticated and invalid coordinate requests", async () => {
    const anonymous = await supertest(app).post("/api/v1/sos/activate").send({
      coordinates: [77.1, 28.6],
    });
    expect(anonymous.status).toBe(401);

    const user = await createUser();
    const invalid = await supertest(app)
      .post("/api/v1/sos/activate")
      .set("Authorization", bearer(user))
      .send({ coordinates: [181, 28.6], accuracy: 10 });
    expect(invalid.status).toBe(400);
  });

  test("allows exactly one of two simultaneous activations", async () => {
    const user = await createUser();
    const headers = { Authorization: bearer(user) };
    const payload = { coordinates: [77.1, 28.6], accuracy: 12 };

    const responses = await Promise.all([
      supertest(app).post("/api/v1/sos/activate").set(headers).send(payload),
      supertest(app).post("/api/v1/sos/activate").set(headers).send(payload),
    ]);

    expect(responses.filter((response) => response.status === 201)).toHaveLength(1);
    expect(responses.filter((response) => response.status === 409)).toHaveLength(1);
  });

  test("allows exactly one responder to accept", async () => {
    const requester = await createUser({ email: "requester@example.com" });
    const responder = await createUser({ email: "responder@example.com", name: "Responder" });
    responder.responderStatus = "approved";
    await responder.save();
    const sos = await Emergency.create({
      requester: requester._id,
      type: "other",
      severity: "critical",
      location: { type: "Point", coordinates: [77.1, 28.6] },
      status: "open",
      source: "sos",
    });

    const headers = { Authorization: bearer(responder) };
    const responses = await Promise.all([
      supertest(app).patch(`/api/v1/emergency/${sos._id}/accept`).set(headers),
      supertest(app).patch(`/api/v1/emergency/${sos._id}/accept`).set(headers),
    ]);

    expect(responses.filter((response) => response.status === 200)).toHaveLength(1);
    expect(responses.filter((response) => response.status === 409)).toHaveLength(1);
  });

  test("enforces ownership and terminal-state lifecycle", async () => {
    const owner = await createUser({ email: "owner@example.com" });
    const other = await createUser({ email: "other@example.com" });
    const sos = await Emergency.create({
      requester: owner._id,
      type: "other",
      severity: "critical",
      location: { type: "Point", coordinates: [77.1, 28.6] },
      locationUpdatedAt: new Date(Date.now() - 20000),
      status: "open",
      source: "sos",
    });

    const ownerHeaders = { Authorization: bearer(owner) };
    const otherHeaders = { Authorization: bearer(other) };

    const foreignCancel = await supertest(app)
      .patch(`/api/v1/sos/${sos._id}/cancel`)
      .set(otherHeaders);
    expect(foreignCancel.status).toBe(403);

    const foreignResolve = await supertest(app)
      .patch(`/api/v1/sos/${sos._id}/resolve`)
      .set(otherHeaders);
    expect(foreignResolve.status).toBe(403);

    const foreignLocation = await supertest(app)
      .patch(`/api/v1/sos/${sos._id}/location`)
      .set(otherHeaders)
      .send({ coordinates: [77.2, 28.7] });
    expect(foreignLocation.status).toBe(403);

    const active = await supertest(app).get("/api/v1/sos/active").set(ownerHeaders);
    expect(active.status).toBe(200);
    expect(active.body.data.sos._id).toBe(String(sos._id));

    const history = await supertest(app).get("/api/v1/sos/history").set(ownerHeaders);
    expect(history.status).toBe(200);
    expect(history.body.data).toHaveLength(1);

    const cancelled = await supertest(app)
      .patch(`/api/v1/sos/${sos._id}/cancel`)
      .set(ownerHeaders);
    expect(cancelled.status).toBe(200);

    const cancelledAgain = await supertest(app)
      .patch(`/api/v1/sos/${sos._id}/cancel`)
      .set(ownerHeaders);
    expect(cancelledAgain.status).toBe(400);

    const cancelledLocation = await supertest(app)
      .patch(`/api/v1/sos/${sos._id}/location`)
      .set(ownerHeaders)
      .send({ coordinates: [77.2, 28.7] });
    expect(cancelledLocation.status).toBe(400);
  });

  test("mark safe resolves SOS and blocks further location updates", async () => {
    const owner = await createUser({ email: "safe@example.com" });
    const sos = await Emergency.create({
      requester: owner._id,
      type: "other",
      severity: "critical",
      location: { type: "Point", coordinates: [77.1, 28.6] },
      locationUpdatedAt: new Date(Date.now() - 20000),
      status: "open",
      source: "sos",
    });
    const headers = { Authorization: bearer(owner) };

    const resolved = await supertest(app)
      .patch(`/api/v1/sos/${sos._id}/resolve`)
      .set(headers);
    expect(resolved.status).toBe(200);
    expect(resolved.body.data.status).toBe("resolved");

    const location = await supertest(app)
      .patch(`/api/v1/sos/${sos._id}/location`)
      .set(headers)
      .send({ coordinates: [77.2, 28.7] });
    expect(location.status).toBe(400);
  });

  test("SMS failure still activates SOS with a failed notification record", async () => {
    const owner = await createUser({ email: "sms-failure@example.com", name: "SMS Owner" });
    await EmergencyContact.create({
      owner: owner._id,
      fullName: "Verified Contact",
      phone: "+919876543219",
      relationship: "Friend",
      verified: true,
      verifiedAt: new Date(),
    });

    env.SMS_PROVIDER = "twilio";
    env.TWILIO_ACCOUNT_SID = undefined;
    env.TWILIO_AUTH_TOKEN = undefined;
    env.TWILIO_FROM_NUMBER = undefined;

    const activated = await supertest(app)
      .post("/api/v1/sos/activate")
      .set("Authorization", bearer(owner))
      .send({ coordinates: [77.1, 28.6], accuracy: 10 });

    expect(activated.status).toBe(201);
    expect(activated.body.data.notifications[0].status).toBe("failed");
    const record = await SmsNotification.findOne({ sos: activated.body.data.sos._id });
    expect(record.status).toBe("failed");

    env.SMS_PROVIDER = "console";
  });

  test("report emergency and nearby/accept behavior remain compatible", async () => {
    const requester = await createUser({ email: "reporter@example.com" });
    const responder = await createUser({ email: "nearby@example.com", name: "Nearby Responder" });
    responder.responderStatus = "approved";
    await responder.save();
    await EmergencyContact.create({
      owner: requester._id,
      fullName: "Private Contact",
      phone: "+919876543299",
      relationship: "Family",
      verified: true,
    });

    const report = await supertest(app)
      .post("/api/v1/emergency")
      .set("Authorization", bearer(requester))
      .send({
        type: "medical",
        severity: "high",
        description: "Existing report flow",
        coordinates: [77.1001, 28.6001],
      });
    expect(report.status).toBe(201);
    expect(report.body.data.source).toBe("report");

    const sos = await Emergency.create({
      requester: requester._id,
      type: "other",
      severity: "critical",
      location: { type: "Point", coordinates: [77.1002, 28.6002] },
      status: "open",
      source: "sos",
    });

    const nearby = await supertest(app)
      .get("/api/v1/emergency/nearby")
      .query({ lng: 77.1, lat: 28.6, maxDistance: 5000 })
      .set("Authorization", bearer(responder));
    expect(nearby.status).toBe(200);
    expect(nearby.body.data[0].source).toBe("sos");
    expect(nearby.body.data[0].location.coordinates).toEqual([77.1, 28.6]);
    expect(JSON.stringify(nearby.body)).not.toContain("+919876543299");

    const accepted = await supertest(app)
      .patch(`/api/v1/emergency/${sos._id}/accept`)
      .set("Authorization", bearer(responder));
    expect(accepted.status).toBe(200);
  });
});

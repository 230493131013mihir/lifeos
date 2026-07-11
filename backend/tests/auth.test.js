import request from "supertest";
import mongoose from "mongoose";
import { createApp } from "../app.js";

const app = createApp();

describe("Auth API", () => {
  afterAll(async () => {
    await mongoose.connection.close();
  });

  it("rejects registration with missing fields", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "a@b.com" });
    expect(res.statusCode).toBe(400);
  });

  it("rejects protected admin routes without a token", async () => {
    const res = await request(app).get("/api/admin/analytics");
    expect(res.statusCode).toBe(401);
  });

  it("health check responds ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

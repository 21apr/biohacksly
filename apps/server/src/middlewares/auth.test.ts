import { describe, it, expect, beforeEach } from "vitest";
import express from "express";
import request from "supertest";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import { protect, apiKeyAuth } from "./auth";

describe("protect middleware", () => {
  const createTestApp = () => {
    const app = express();
    app.use(cookieParser());
    app.get("/api/auth/me", protect, (req, res) => {
      res.json({ authenticated: true, user: (req as any).user });
    });
    return app;
  };

  it("returns 401 without token", async () => {
    const app = createTestApp();
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("returns 401 with invalid token", async () => {
    const app = createTestApp();
    const res = await request(app)
      .get("/api/auth/me")
      .set("Cookie", ["token=invalid"]);
    expect(res.status).toBe(401);
  });

  it("returns user data with valid token", async () => {
    const secret = process.env.JWT_SECRET || "supersecret";
    const token = jwt.sign({ userId: "123", role: "user" }, secret);

    const app = createTestApp();
    const res = await request(app)
      .get("/api/auth/me")
      .set("Cookie", [`token=${token}`]);

    expect(res.status).toBe(200);
    expect(res.body.authenticated).toBe(true);
    expect(res.body.user.userId).toBe("123");
  });
});

describe("apiKeyAuth middleware", () => {
  beforeEach(() => {
    process.env.API_KEY = "test-api-key";
  });

  const createTestApp = () => {
    const app = express();
    app.post("/test", apiKeyAuth, (req, res) => {
      res.json({ ok: true });
    });
    return app;
  };

  it("returns 401 without X-API-KEY header", async () => {
    const app = createTestApp();
    const res = await request(app).post("/test").send({});
    expect(res.status).toBe(401);
  });

  it("returns 401 with wrong key", async () => {
    const app = createTestApp();
    const res = await request(app)
      .post("/test")
      .set("X-API-KEY", "wrong-key")
      .send({});
    expect(res.status).toBe(401);
  });

  it("returns 200 with correct key", async () => {
    const app = createTestApp();
    const res = await request(app)
      .post("/test")
      .set("X-API-KEY", "test-api-key")
      .send({});
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });
});

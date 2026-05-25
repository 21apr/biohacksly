import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import request from "supertest";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import { errorHandler } from "../middlewares/errorHandler";
import googleRoutes from "./googleRoutes";

vi.mock("../models/User", () => ({
  User: {
    findById: vi.fn(),
  },
}));

vi.mock("../models/DailyLog", () => ({
  Log: {
    findOne: vi.fn(),
    findOneAndUpdate: vi.fn(),
  },
}));

vi.mock("../scripts/crypto", () => ({
  encryptToken: vi.fn((t: string) => ({ encryptedData: t, iv: "iv" })),
  decryptToken: vi.fn(() => "decrypted-refresh-token"),
}));

vi.mock("../services/googleServices/googleFitService", () => ({
  getSteps: vi.fn(),
  getActiveMinutes: vi.fn(),
  getAverageHeartRate: vi.fn(),
  getDailySessions: vi.fn(),
}));

vi.mock("../middlewares/auth", () => ({
  protect: vi.fn((req: any, _res: any, next: any) => {
    const token = req.cookies?.token;
    if (!token) {
      _res.status(401).json({ error: "Вы не авторизованы" });
      return;
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecret");
      req.user = decoded;
      next();
    } catch {
      _res.status(401).json({ error: "Невалидный токен" });
    }
  }),
}));

import { User } from "../models/User";
import { Log } from "../models/DailyLog";
import {
  getSteps,
  getActiveMinutes,
  getAverageHeartRate,
  getDailySessions,
} from "../services/googleServices/googleFitService";

const validToken = jwt.sign({ userId: "user123", role: "user" }, "supersecret");

const createApp = () => {
  const app = express();
  app.use(cookieParser());
  app.use(express.json());
  app.use("/api/auth", googleRoutes);
  app.use(errorHandler);
  return app;
};

describe("POST /api/auth/google-fit/sync", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 without token", async () => {
    const app = createApp();
    const res = await request(app)
      .post("/api/auth/google-fit/sync")
      .send({});

    expect(res.status).toBe(401);
  });

  it("returns 400 when Google Fit is not connected", async () => {
    vi.mocked(User.findById).mockResolvedValue({
      _id: "user123",
      healthPermissions: { ifFitnessConnected: false },
      googleRefreshToken: null,
    } as any);

    const app = createApp();
    const res = await request(app)
      .post("/api/auth/google-fit/sync")
      .set("Cookie", [`token=${validToken}`])
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Google Fit is not connected");
  });

  it("returns 404 when user not found", async () => {
    vi.mocked(User.findById).mockResolvedValue(null);

    const app = createApp();
    const res = await request(app)
      .post("/api/auth/google-fit/sync")
      .set("Cookie", [`token=${validToken}`])
      .send({});

    expect(res.status).toBe(404);
  });

  it("syncs successfully and returns metrics", async () => {
    vi.mocked(User.findById).mockResolvedValue({
      _id: "user123",
      healthPermissions: { ifFitnessConnected: true },
      googleRefreshToken: { encryptedData: "enc", iv: "iv" },
    } as any);

    vi.mocked(getSteps).mockResolvedValue(5000);
    vi.mocked(getActiveMinutes).mockResolvedValue(30);
    vi.mocked(getAverageHeartRate).mockResolvedValue(72.5);
    vi.mocked(getDailySessions).mockResolvedValue([
      { name: "Walk", activityType: 7, startTime: "10:00", endTime: "10:30", durationMin: 30 },
    ]);

    vi.mocked(Log.findOne).mockResolvedValue(null);
    vi.mocked(Log.findOneAndUpdate).mockResolvedValue({} as any);

    const app = createApp();
    const res = await request(app)
      .post("/api/auth/google-fit/sync")
      .set("Cookie", [`token=${validToken}`])
      .send({ date: "2026-05-24" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.metrics).toHaveLength(4);

    const stepsMetric = res.body.metrics.find((m: any) => m.slug === "googleFit.steps");
    expect(stepsMetric.value).toBe(5000);

    const sessionsMetric = res.body.metrics.find((m: any) => m.slug === "googleFit.sessions");
    expect(sessionsMetric.value).toBe(1);
    expect(sessionsMetric.note).toContain("Walk");
  });

  it("merges googleFit metrics with existing non-googleFit metrics", async () => {
    vi.mocked(User.findById).mockResolvedValue({
      _id: "user123",
      healthPermissions: { ifFitnessConnected: true },
      googleRefreshToken: { encryptedData: "enc", iv: "iv" },
    } as any);

    vi.mocked(getSteps).mockResolvedValue(5000);
    vi.mocked(getActiveMinutes).mockResolvedValue(30);
    vi.mocked(getAverageHeartRate).mockResolvedValue(72.5);
    vi.mocked(getDailySessions).mockResolvedValue([]);

    vi.mocked(Log.findOne).mockResolvedValue({
      metrics: [
        { slug: "sleep.duration", value: "8h", note: "" },
        { slug: "googleFit.steps", value: 0, note: "" },
      ],
    } as any);
    vi.mocked(Log.findOneAndUpdate).mockResolvedValue({} as any);

    const app = createApp();
    const res = await request(app)
      .post("/api/auth/google-fit/sync")
      .set("Cookie", [`token=${validToken}`])
      .send({ date: "2026-05-24" });

    expect(res.status).toBe(200);
    expect(Log.findOneAndUpdate).toHaveBeenCalledOnce();

    const updateCall = vi.mocked(Log.findOneAndUpdate).mock.calls[0];
    const updatedMetrics = updateCall[1].$set.metrics;

    expect(updatedMetrics).toHaveLength(5);
    expect(updatedMetrics.find((m: any) => m.slug === "sleep.duration")).toBeTruthy();
    expect(updatedMetrics.find((m: any) => m.slug === "googleFit.steps").value).toBe(5000);
  });
});

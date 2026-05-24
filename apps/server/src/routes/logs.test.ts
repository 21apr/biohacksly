import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import request from "supertest";
import { errorHandler } from "../middlewares/errorHandler";
import logsRouter from "./logs";

vi.mock("../models/DailyLog", () => ({
  Log: {
    findOneAndUpdate: vi.fn(),
  },
}));

vi.mock("../services/gemini.service", () => ({
  analyzeDailyLog: vi.fn(),
}));

vi.mock("../middlewares/auth", () => ({
  apiKeyAuth: vi.fn((_req, _res, next) => next()),
}));

vi.mock("../utils/flattenOldCategories", () => ({
  flattenOldCategories: vi.fn((c) => c),
}));

import { Log } from "../models/DailyLog";
import { analyzeDailyLog } from "../services/gemini.service";

describe("POST /api/logs", () => {
  const createApp = () => {
    const app = express();
    app.use(express.json());
    app.use("/api/logs", logsRouter);
    app.use(errorHandler);
    return app;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.ENABLE_AI = "false";
  });

  it("returns 400 when required fields missing", async () => {
    const app = createApp();
    const res = await request(app)
      .post("/api/logs")
      .send({ userId: "123" });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("Missing required fields");
  });

  it("returns 200 and saves log with AI insight when enabled", async () => {
    vi.mocked(Log.findOneAndUpdate).mockResolvedValue({
      _id: "mock-id-123",
    } as any);
    vi.mocked(analyzeDailyLog).mockResolvedValue("Great sleep pattern!");
    process.env.ENABLE_AI = "true";

    const app = createApp();
    const res = await request(app)
      .post("/api/logs")
      .send({
        userId: "user123",
        date: "2026-05-24",
        categories: { sleep: { duration: "8h" } }
      });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Data imported successfully");
    expect(res.body.id).toBe("mock-id-123");
    expect(res.body.insight).toBe("Great sleep pattern!");
    expect(Log.findOneAndUpdate).toHaveBeenCalledOnce();
  });

  it("skips AI when ENABLE_AI is not true", async () => {
    vi.mocked(Log.findOneAndUpdate).mockResolvedValue({
      _id: "mock-id",
    } as any);

    const app = createApp();
    const res = await request(app)
      .post("/api/logs")
      .send({
        userId: "user123",
        date: "2026-05-24",
        categories: { steps: 5000 }
      });

    expect(res.status).toBe(200);
    expect(res.body.insight).toBe("AI is disabled (ENABLE_AI != true).");
    expect(analyzeDailyLog).not.toHaveBeenCalled();
  });
});

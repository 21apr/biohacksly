import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import request from "supertest";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import { errorHandler } from "../middlewares/errorHandler";
import userRouter from "./user";

vi.mock("../models/DailyLog", () => ({
  Log: {
    findOne: vi.fn(),
    findOneAndUpdate: vi.fn(),
  },
}));

vi.mock("../models/ParamDefinition", () => ({
  ParamDefinition: {
    find: vi.fn(),
  },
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

import { Log } from "../models/DailyLog";
import { ParamDefinition } from "../models/ParamDefinition";

const validToken = jwt.sign({ userId: "user123", role: "user" }, "supersecret");

const mockParams = [
  {
    slug: "sleep.duration",
    name: "Sleep Duration",
    category: "Sleep",
    type: "parameter",
    dataType: "string",
    scaleLabels: null,
    _id: "p1",
  },
  {
    slug: "mood",
    name: "Mood",
    category: "Wellness",
    type: "parameter",
    dataType: "scale",
    scaleLabels: new Map([["1", "Bad"], ["10", "Great"]]),
    _id: "p2",
  },
  {
    slug: "exercise.type",
    name: "Exercise Type",
    category: "Fitness",
    type: "group",
    dataType: undefined,
    scaleLabels: null,
    _id: "p3",
  },
];

describe("GET /api/user/daily-schema", () => {
  const createApp = () => {
    const app = express();
    app.use(cookieParser());
    app.use("/api/user", userRouter);
    app.use(errorHandler);
    return app;
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 without token", async () => {
    const app = createApp();
    const res = await request(app).get("/api/user/daily-schema?date=2026-05-24");
    expect(res.status).toBe(401);
  });

  it("returns schema from active params", async () => {
    vi.mocked(Log.findOne).mockResolvedValue(null);
    vi.mocked(ParamDefinition.find).mockResolvedValue(mockParams as any);

    const app = createApp();
    const res = await request(app)
      .get("/api/user/daily-schema?date=2026-05-24")
      .set("Cookie", [`token=${validToken}`]);

    expect(res.status).toBe(200);
    expect(res.body.schema).toHaveLength(3);

    const sleepParam = res.body.schema.find((s: any) => s.slug === "sleep.duration");
    expect(sleepParam.value).toEqual({ value: "", note: "" });

    const moodParam = res.body.schema.find((s: any) => s.slug === "mood");
    expect(moodParam.value).toEqual({ value: 5, note: "" });
    expect(moodParam.scaleLabels).toEqual({ "1": "Bad", "10": "Great" });

    const groupParam = res.body.schema.find((s: any) => s.slug === "exercise.type");
    expect(groupParam.value).toBeNull();
  });

  it("returns saved values when daily log exists", async () => {
    vi.mocked(Log.findOne).mockResolvedValue({
      metrics: [
        { slug: "sleep.duration", value: "7h", note: "good" },
        { slug: "mood", value: 8, note: "" },
      ],
    } as any);
    vi.mocked(ParamDefinition.find).mockResolvedValue(mockParams as any);

    const app = createApp();
    const res = await request(app)
      .get("/api/user/daily-schema?date=2026-05-24")
      .set("Cookie", [`token=${validToken}`]);

    expect(res.status).toBe(200);
    const sleepParam = res.body.schema.find((s: any) => s.slug === "sleep.duration");
    expect(sleepParam.value).toEqual({ value: "7h", note: "good" });
  });
});

describe("POST /api/user/daily-save", () => {
  const createApp = () => {
    const app = express();
    app.use(cookieParser());
    app.use(express.json());
    app.use("/api/user", userRouter);
    app.use(errorHandler);
    return app;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(Log.findOneAndUpdate).mockResolvedValue({} as any);
  });

  it("returns 401 without token", async () => {
    const app = createApp();
    const res = await request(app)
      .post("/api/user/daily-save")
      .send({ date: "2026-05-24", schema: [] });
    expect(res.status).toBe(401);
  });

  it("returns 400 with invalid body", async () => {
    const app = createApp();
    const res = await request(app)
      .post("/api/user/daily-save")
      .set("Cookie", [`token=${validToken}`])
      .send({ date: "2026-05-24" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid request format");
  });

  it("saves metrics successfully", async () => {
    const app = createApp();
    const res = await request(app)
      .post("/api/user/daily-save")
      .set("Cookie", [`token=${validToken}`])
      .send({
        date: "2026-05-24",
        schema: [
          { slug: "sleep.duration", type: "parameter", value: { value: "8h", note: "solid" } },
          { slug: "exercise.type", type: "group", value: null },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Log.findOneAndUpdate).toHaveBeenCalledOnce();

    const updateCall = vi.mocked(Log.findOneAndUpdate).mock.calls[0];
    const savedMetrics = updateCall[1].metrics;
    expect(savedMetrics).toHaveLength(1);
    expect(savedMetrics[0].slug).toBe("sleep.duration");
    expect(savedMetrics[0].value).toBe("8h");
    expect(savedMetrics[0].note).toBe("solid");
  });

  it("filters out empty metrics without notes", async () => {
    const app = createApp();
    const res = await request(app)
      .post("/api/user/daily-save")
      .set("Cookie", [`token=${validToken}`])
      .send({
        date: "2026-05-24",
        schema: [
          { slug: "sleep.duration", type: "parameter", value: { value: "", note: "" } },
          { slug: "mood", type: "parameter", value: { value: null, note: "" } },
        ],
      });

    expect(res.status).toBe(200);
    const updateCall = vi.mocked(Log.findOneAndUpdate).mock.calls[0];
    expect(updateCall[1].metrics).toHaveLength(0);
  });
});

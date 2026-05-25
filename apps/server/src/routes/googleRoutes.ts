import express, { NextFunction } from "express";
import { google } from "googleapis";
import { authGoogle } from "../services/auth.service";
import { User } from "../models/User";
import { Log } from "../models/DailyLog";
import { protect } from "../middlewares/auth";
import { AppError } from "../middlewares/errorHandler";
import { encryptToken, decryptToken } from "../scripts/crypto";
import {
  getSteps,
  getActiveMinutes,
  getAverageHeartRate,
  getDailySessions,
} from "../services/googleServices/googleFitService";
import type { MetricValue } from "@biohacksly/shared";

const router = express.Router();

const createOAuthClient = () => {
  return new google.auth.OAuth2({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_FIT_REDIRECT_URI,
  });
};

const SCOPES = [
  "https://www.googleapis.com/auth/fitness.activity.read",
  "https://www.googleapis.com/auth/fitness.sleep.read",
  "https://www.googleapis.com/auth/fitness.heart_rate.read",
  "https://www.googleapis.com/auth/fitness.location.read",
];

router.get("/me", protect, async (req: any, res, next: NextFunction) => {
  try {
    const user = await User.findById(req.user.userId).lean();
    if (!user) {
      throw new AppError("User not found", 404);
    }
    res.json({
      authenticated: true,
      user: { ...user, userId: user._id },
    });
  } catch (error) {
    next(error);
  }
});

router.post("/google", async (req, res, next: NextFunction) => {
  try {
    const { token } = req.body;

    if (!token) {
      throw new AppError("No token provided", 400);
    }

    const { user, sessionToken } = await authGoogle(token);

    res.cookie("token", sessionToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.json({ user, message: "Authenticated successfully" });
  } catch (err) {
    next(err instanceof AppError ? err : new AppError("Authentication failed", 401));
  }
});

router.get("/google-fit/url", protect, (req: any, res) => {
  const oauth2Client = createOAuthClient();

  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
    prompt: "consent",
    state: req.user.userId,
  });

  res.json({ url });
});

router.post("/callback", protect, async (req: any, res, next: NextFunction) => {
  try {
    const { code } = req.body;
    const userId = req.user.userId;

    if (!code) {
      throw new AppError("Authorization code is missing", 400);
    }

    const oauth2Client = createOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (tokens.access_token) {
      user.googleAccessToken = encryptToken(tokens.access_token);
    }
    if (tokens.refresh_token) {
      user.googleRefreshToken = encryptToken(tokens.refresh_token);
    }

    if (user.healthPermissions) {
      user.healthPermissions.ifFitnessConnected = true;
    }

    await user.save();

    res.json({
      success: true,
      message: "Google Fit connected successfully!",
    });
  } catch (error) {
    next(error);
  }
});

router.post("/google-fit/disconnect", protect, async (req: any, res, next: NextFunction) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    user.googleAccessToken = undefined;
    user.googleRefreshToken = undefined;

    if (user.healthPermissions) user.healthPermissions = {
      ...user.healthPermissions,
      ifFitnessConnected: false
    };

    await user.save();

    res.json({ success: true, message: "Google Fit disconnected successfully" });
  } catch (error) {
    next(error);
  }
});

router.post("/google-fit/sync", protect, async (req: any, res, next: NextFunction) => {
  try {
    const userId = req.user.userId;
    const dateStr: string = req.body.date || new Date().toISOString().split('T')[0];

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (!user.healthPermissions?.ifFitnessConnected || !user.googleRefreshToken?.encryptedData || !user.googleRefreshToken?.iv) {
      throw new AppError("Google Fit is not connected", 400);
    }

    const refreshToken = decryptToken(
      user.googleRefreshToken.encryptedData,
      user.googleRefreshToken.iv
    );

    const [steps, activeMinutes, avgHeartRate, sessions] = await Promise.all([
      getSteps(refreshToken, dateStr),
      getActiveMinutes(refreshToken, dateStr),
      getAverageHeartRate(refreshToken, dateStr),
      getDailySessions(refreshToken, dateStr),
    ]);

    const metrics: MetricValue[] = [
      { slug: "activity.steps", value: steps, note: "" },
      { slug: "activity.activeMinutes", value: activeMinutes, note: "" },
      { slug: "activity.avgHeartRate", value: avgHeartRate, note: "" },
      { slug: "activity.sessions", value: sessions.length, note: sessions.map(s => `${s.name} ${s.durationMin}min`).join(", ") },
    ];

    const targetDate = new Date(dateStr);
    targetDate.setUTCHours(0, 0, 0, 0);

    const syncSlugs = new Set(metrics.map(m => m.slug));
    const existingLog = await Log.findOne({ userId, date: targetDate });
    const existingMetrics = existingLog?.metrics || [];
    const filteredMetrics = existingMetrics.filter(
      (m: any) => !syncSlugs.has(m.slug)
    );
    const mergedMetrics = [...filteredMetrics, ...metrics];

    await Log.findOneAndUpdate(
      { userId, date: targetDate },
      { $set: { metrics: mergedMetrics } },
      { upsert: true }
    );

    res.json({ success: true, metrics });
  } catch (error) {
    next(error);
  }
});

export default router;

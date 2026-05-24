import express, { NextFunction } from "express";
import { google } from "googleapis";
import { authGoogle } from "../services/auth.service";
import { User } from "../models/User";
import { protect } from "../middlewares/auth";
import { AppError } from "../middlewares/errorHandler";
import { encryptToken } from "../scripts/crypto";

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

router.get("/me", protect, (req: any, res) => {
  res.json({ authenticated: true, user: req.user });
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

export default router;

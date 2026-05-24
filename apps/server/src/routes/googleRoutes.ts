import express from "express";
import { google } from "googleapis";
import { authGoogle } from "../services/auth.service";
import { User } from "../models/User";
import { protect } from "../middlewares/auth";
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

router.post("/google", async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ error: "No token provided" });
  }

  try {
    const { user, sessionToken } = await authGoogle(token);

    res.cookie("token", sessionToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.json({ user, message: "Authenticated successfully" });
  } catch (err) {
    console.error("[AUTH] google auth error:", err);
    return res.status(401).json({ error: "Authentication failed" });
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

router.post("/callback", protect, async (req: any, res) => {
  try {
    const { code } = req.body;
    const userId = req.user.userId;

    if (!code) {
      return res.status(400).json({ error: "Authorization code is missing" });
    }

    const oauth2Client = createOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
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
  } catch (error: any) {
    console.error("[AUTH] Google Fit connection error:", error);
    res
      .status(500)
      .json({ error: "Internal Server Error", details: error.message });
  }
});

router.post("/google-fit/disconnect", protect, async (req: any, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.googleAccessToken = undefined;
    user.googleRefreshToken = undefined;

    if (user.healthPermissions) user.healthPermissions = {
      ...user.healthPermissions,
      ifFitnessConnected: false
    };

    await user.save();

    res.json({ success: true, message: "Google Fit disconnected successfully" });
  } catch (error: any) {
    console.error("[AUTH] Google Fit disconnect error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;

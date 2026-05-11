import express, { Request, Response } from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { analyzeDailyLog } from "./services/gemini.service";
import { apiKeyAuth, protect } from "./middlewares/auth";
import { authGoogle } from "./services/auth.service";
import { Log } from "./models/DailyLog";

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/biohacksly";

// Middlewares
app.use(helmet());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());

const uriForLog = MONGODB_URI.includes("@")
  ? MONGODB_URI.split("@")[1]
  : MONGODB_URI;

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("✅ Connected to MongoDB at:", uriForLog))
  .catch((err) => {
    console.error("❌ MongoDB connection error!");
    console.error("Tried to connect to:", uriForLog);
    console.error("Error detail:", err.message);
  });

app.get("/api/auth/me", protect, (req: any, res: Response) => {
  res.json({ authenticated: true, user: req.user });
});

app.post("/api/auth/google", async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ error: "No token provided" });
  }

  try {
    // Ждем выполнения функции авторизации
    const { user, sessionToken } = await authGoogle(token);

    // Устанавливаем куку
    res.cookie("token", sessionToken, {
      httpOnly: true, // JS не имеет доступа к куке (безопасно!)
      secure: process.env.NODE_ENV === "production", // Только через HTTPS в продакшене
      sameSite: "lax", // Защита от CSRF
      maxAge: 30 * 24 * 60 * 60 * 1000, // Срок жизни (например, 30 дней)
    });

    // Перенаправляем пользователя на фронтенд или отправляем успех
    res.json({ user, message: "Успешно авторизован, паспорт в куках!" });
  } catch (err) {
    console.error("Ошибка в authGoogle:", err);
    // Отправляем 401 (Unauthorized), если проблема с токеном Гугла
    return res.status(401).json({ error: "Authentication failed" });
  }
});

app.post("/api/logs", apiKeyAuth, async (req: Request, res: Response) => {
  try {
    // console.log('📥 Received data from Google Sheets:', JSON.stringify(req.body, null, 2));

    const { userId, date } = req.body;

    const updatedLog = await Log.findOneAndUpdate(
      { "data.userId": userId, "data.date": date },
      { data: req.body, receivedAt: new Date() },
      { upsert: true, new: true },
    );

    let aiInsight = "Режим ИИ отключен для экономии квоты.";

    if (process.env.ENABLE_AI === "true") {
      aiInsight = await analyzeDailyLog(req.body);
      console.log("🤖 Gemini Insight:", aiInsight);
    } else {
      console.log("🤖 AI is in standby mode (ENABLE_AI=false)");
    }

    res.status(200).json({
      message: "Data processed",
      id: updatedLog._id,
      insight: aiInsight,
    });
  } catch (error) {
    console.error("❌ Error saving log:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server is flying on http://localhost:${PORT}`);
});

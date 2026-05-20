import express from "express";
import { google } from "googleapis";
import { authGoogle } from "../services/auth.service";
import { User } from "../models/User";
import { protect } from "../middlewares/auth";
import { encryptToken } from "../scripts/crypto";

const router = express.Router();

// Конфигурируем OAuth2 клиент Google
// Конфигурируем OAuth2 клиент Google на бэкенде
const createOAuthClient = () => {
  return new google.auth.OAuth2({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_FIT_REDIRECT_URI,
  });
};

// Скоупы (разрешения), которые нам нужны для чтения шагов
const SCOPES = [
  // 1. Шаги, тренировки и общая активность
  "https://www.googleapis.com/auth/fitness.activity.read",

  // 2. Сон (время засыпания, фазы, пробуждения)
  "https://www.googleapis.com/auth/fitness.sleep.read",

  // 3. Пульс и показатели сердца (очень круто для отслеживания стресса!)
  "https://www.googleapis.com/auth/fitness.heart_rate.read",

  // 4. Локация / Дистанция (нужна Google Fit для точного просчета шагов на улице)
  "https://www.googleapis.com/auth/fitness.location.read",
];

router.post("/google", async (req, res) => {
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
      secure: true,
      sameSite: "none",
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

/**
 * 1. GET /api/auth/google-fit/url
 * Генерирует ссылку для кнопки "Подключить Google Fit"
 */
router.get("/google-fit/url", protect, (req: any, res) => {
  const oauth2Client = createOAuthClient();

  // Генерируем URL авторизации, передавая userId в state, чтобы не потерять контекст
  const url = oauth2Client.generateAuthUrl({
    access_type: "offline", // ОБЯЗАТЕЛЬНО, чтобы получить refresh_token для фонового обновления
    scope: SCOPES,
    prompt: "consent", // Принудительно запрашиваем согласие, чтобы точно пришел refresh_token
    state: req.user.userId, // передаем ID текущего пользователя
  });

  res.json({ url });
});

/**
 * 2. POST /api/auth/google-fit/callback
 * Принимает код авторизации с фронтенда после того, как юзер согласился в Google
 */
router.post("/callback", protect, async (req: any, res) => {
  try {
    const { code } = req.body;
    const userId = req.user.userId;

    if (!code) {
      return res.status(400).json({ error: "Код авторизации отсутствует" });
    }

    const oauth2Client = createOAuthClient();

    // Обмениваем временный код на токены (access_token и refresh_token)
    const { tokens } = await oauth2Client.getToken(code);

    // Ищем пользователя и сохраняем токены
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "Пользователь не найден" });
    }

    // Сохраняем токены в зашифрованном виде или в отдельные поля в схеме User
    // Нам критически важно сохранить именно user.googleRefreshToken для фонового чтения!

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
      message: "Google Fit успешно привязан к Хаксли! 🦖",
    });
  } catch (error: any) {
    console.error("Ошибка привязки Google Fit:", error);
    res
      .status(500)
      .json({ error: "Internal Server Error", details: error.message });
  }
});

/**
 * 3. POST /api/auth/google-fit/disconnect
 * Отключает Google Fit, зануляет токены в базе
 */
router.post("/google-fit/disconnect", protect, async (req: any, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "Пользователь не найден" });
    }

    // Стираем приватные токены доступа
    user.googleAccessToken = undefined;
    user.googleRefreshToken = undefined;

    // Сбрасываем флаг активности
    if (user.healthPermissions) user.healthPermissions = {
      ...user.healthPermissions,
      ifFitnessConnected: false
    };

    await user.save();

    res.json({ success: true, message: "Google Fit успешно отключен" });
  } catch (error: any) {
    console.error("Ошибка отключения Google Fit:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;

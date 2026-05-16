import express, { Request, Response } from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { analyzeDailyLog } from "./services/gemini.service";
import { apiKeyAuth, protect } from "./middlewares/auth";
import { authGoogle } from "./services/auth.service";
import { Log } from "./models/DailyLog";
import { ParamDefinition } from "./models/ParamDefinition";
import { seedParamDefinitions } from "./services/seedParams";

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/biohacksly";

// Функция принимает объект (data) и путь "categories.sleep.rating"
// и возвращает значение, либо undefined, если пути нет
// const getValueBySlug = (obj: any, slug: string) => {
//   // На всякий случай проверяем, начинается ли путь с categories
//   const path = slug.startsWith('categories.') ? slug : `categories.${slug}`;
//   return path.split('.').reduce((acc, part) => acc?.[part], obj);
// };
const getValueBySlug = (obj: any, slug: string) => {
  if (!obj || !obj.categories) return undefined;

  // Убираем префикс 'categories.', если он случайно дублируется в slug
  const cleanSlug = slug.startsWith("categories.")
    ? slug.replace("categories.", "")
    : slug;

  return cleanSlug
    .split(".")
    .reduce((acc, part) => acc?.[part], obj.categories);
};

// Хелпер для сборки плоского массива слагав обратно в дерево объектов
const buildTreeFromSchema = (schema: any[], userId: string, targetDateStr: string) => {
  const result: any = {
    userId,
    date: targetDateStr,
    categories: {}
  };

  schema.forEach(item => {
    // Убираем префикс categories., если он есть в слуге
    const cleanSlug = item.slug.startsWith('categories.')
      ? item.slug.replace('categories.', '')
      : item.slug;

    const parts = cleanSlug.split('.'); // ['sleep', 'fell_asleep']
    let current = result.categories;

    parts.forEach((part: string, index: number) => {
      if (index === parts.length - 1) {
        // Если это последний элемент (само поле), сохраняем значение
        // На фронте мы упаковывали данные в {value, note} для полей с заметками
        current[part] = item.value;
      } else {
        // Если это промежуточная категория/подкатегория, создаем объект, если его нет
        if (!current[part]) {
          current[part] = {};
        }
        current = current[part];
      }
    });
  });

  return result;
};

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
  // .then(() => console.log("✅ Connected to MongoDB at:", uriForLog))
  .then(async () => {
    console.log("Connected to MongoDB shared_mongodb", uriForLog);
    // Запускаем сидирование параметров
    await seedParamDefinitions();
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error!");
    console.error("Tried to connect to:", uriForLog);
    console.error("Error detail:", err.message);
  });

app.get("/api/auth/me", protect, (req: any, res: Response) => {
  res.json({ authenticated: true, user: req.user });
});

app.post("/api/auth/google", async (req, res) => {
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({ error: "No code provided" });
  }

  try {
    // Ждем выполнения функции авторизации
    const { user, sessionToken } = await authGoogle(code);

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

app.get("/api/user/daily-schema", protect, async (req: any, res) => {
  try {
    const { date } = req.query; // Получаем, например, '2026-05-15'
    const userId = (req as any).user?.userId; // ID пользователя из авторизации

    // 1. Получаем из базы лог за этот день
    const targetDateStr = new Date(date as string).toISOString().split("T")[0] + "T00:00:00Z";

    const dailyLog = await Log.findOne({
      "data.userId": userId, // Поиск вложенного поля userId
      "data.date": targetDateStr, // Поиск вложенной строки даты
    });

    // 2. Получаем ВСЕ активные параметры-определения из справочника
    // Нам нужны только 'parameter', группы мы можем собирать на фронте при желании
    const activeParams = await ParamDefinition.find({
      isActive: true,
      type: "parameter",
    });

    // 3. Динамически формируем схему для фронтенда
    // 3. Динамически формируем схему для фронтенда
    const schema = activeParams.map((param) => {
      const savedValue = dailyLog?.data
        ? getValueBySlug(dailyLog.data, param.slug)
        : undefined;

      // Задаем корректные дефолтные значения под типы данных
      let defaultValue: any = "";
      if (param.dataType === "boolean") defaultValue = false;
      if (param.dataType === "number") defaultValue = 0;
      if (param.dataType === "scale") defaultValue = 5; // Середина шкалы 1-10 вместо нуля
      if (param.dataType === "time") defaultValue = "00:00";

      // Специфический хак для сложных комбинированных объектов из твоего JSON (типа other_personal_projects)
      // Если у нас в базе еще нет записи, инициализируем пустую структуру объекта, чтобы фронтенд не упал
      if (
        param.slug.includes("other_personal_projects") &&
        savedValue === undefined
      ) {
        defaultValue = { value: 0, note: "" };
      }

      return {
        slug: param.slug,
        label: param.name,
        category: param.category,
        uiType: param.dataType,
        value: savedValue !== undefined ? savedValue : defaultValue,
        scaleLabels: param.scaleLabels
          ? Object.fromEntries(param.scaleLabels)
          : undefined,
      };
    });

    // Возвращаем готовую схему
    res.json({ schema });
  } catch (error) {
    console.error("Ошибка генерации динамической схемы:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.post("/api/user/daily-save", protect, async (req: any, res: Response) => {
  try {
    const { date, schema } = req.body;
    const userId = req.user?.userId; // Берем ID пользователя из токена авторизации

    if (!date || !schema || !Array.isArray(schema)) {
      return res.status(400).json({ error: "Неверный формат данных: требуется date и массив schema" });
    }

    // 1. Приводим дату к строковому формату начала дня (как в твоем GET роуте)
    const targetDateStr = new Date(date).toISOString().split("T")[0] + "T00:00:00Z";

    // 2. Превращаем плоский массив инпутов фронтенда во вложенную структуру для MongoDB/Gemini
    const structuredData = buildTreeFromSchema(schema, userId, targetDateStr);

    // 3. Ищем существующий лог по тем же критериям, что и в GET запросе
    const dailyLog = await Log.findOne({
      "data.userId": userId,
      "data.date": targetDateStr,
    });

    if (!dailyLog) {
      // 4. Если лога нет — создаем новый документ
      const newLog = new Log({
        userId: new mongoose.Types.ObjectId(userId), // Полезно для реляционных связей в корне
        date: new Date(targetDateStr),               // Чистая дата в корне
        data: structuredData,                        // Наш красивый вложенный объект с categories
        receivedAt: new Date()
      });
      await newLog.save();
      console.log(`📝 Создан новый лог BioHacksly за дату: ${targetDateStr}`);
    } else {
      // 5. Если лог уже был — просто обновляем поле data
      dailyLog.data = structuredData;
      dailyLog.receivedAt = new Date(); // Обновляем время изменения
      await dailyLog.save();
      console.log(`🔄 Обновлен существующий лог BioHacksly за дату: ${targetDateStr}`);
    }

    res.json({ success: true, message: "Хаксли успешно все залогировал! 🦖" });
  } catch (error: any) {
    console.error("ОШИБКА СОХРАНЕНИЯ ЛОГА:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server is flying on http://localhost:${PORT}`);
});

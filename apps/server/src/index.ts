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
import googleRoutes from "./routes/googleRoutes";

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/biohacksly";

// Вспомогательная функция, которая превращает вложенный старый data.categories в плоский массив для новой базы
const flattenOldCategories = (obj: any, prefix = "") => {
  let results: any[] = [];

  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const currentSlug = prefix ? `${prefix}.${key}` : key;

      // Если внутри лежит объект, но это НЕ объект заметки { value, note }, идем глубже рекурсивно
      if (typeof obj[key] === "object" && obj[key] !== null && !("value" in obj[key])) {
        results = results.concat(flattenOldCategories(obj[key], currentSlug));
      } else {
        // Если это конечная точка или объект старой заметки
        const hasNote = obj[key] && typeof obj[key] === "object" && "value" in obj[key];

        results.push({
          slug: currentSlug,
          value: hasNote ? obj[key].value : obj[key],
          note: hasNote ? obj[key].note || "" : "",
        });
      }
    }
  }
  return results;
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

app.use("/api/auth", googleRoutes);

app.post("/api/logs", apiKeyAuth, async (req: Request, res: Response) => {
  try {
    const { userId, date, categories } = req.body;

    if (!userId || !date || !categories) {
      return res.status(400).json({ error: "В логе из таблиц отсутствуют ключевые поля" });
    }

    const targetDate = new Date(date);
    targetDate.setUTCHours(0, 0, 0, 0);

    // 1. Прогоняем вложенные категории из Google Sheets через «скалку» рекурсии
    const flatMetrics = flattenOldCategories(categories);

    // 2. Сохраняем в новую чистую коллекцию логов
    const updatedLog = await Log.findOneAndUpdate(
      { userId, date: targetDate },
      { metrics: flatMetrics },
      { upsert: true, new: true }
    );

    // ИИ-инсайт (оставляем старую логику работы с Gemini, передавая плоский массив или адаптированный текст)
    let aiInsight = "Режим ИИ отключен для экономии квоты.";
    if (process.env.ENABLE_AI === "true") {
      aiInsight = await analyzeDailyLog(flatMetrics); // Не забудь адаптировать промпт внутри сервиса под массив!
    }

    res.status(200).json({
      message: "Старые данные успешно мигрированы в новую структуру!",
      id: updatedLog._id,
      insight: aiInsight,
    });
  } catch (error) {
    console.error("❌ Ошибка адаптера старых логов:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
// app.post("/api/logs", apiKeyAuth, async (req: Request, res: Response) => {
//   try {
//     // console.log('📥 Received data from Google Sheets:', JSON.stringify(req.body, null, 2));

//     const { userId, date } = req.body;

//     const updatedLog = await Log.findOneAndUpdate(
//       { "data.userId": userId, "data.date": date },
//       { data: req.body, receivedAt: new Date() },
//       { upsert: true, new: true },
//     );

//     let aiInsight = "Режим ИИ отключен для экономии квоты.";

//     if (process.env.ENABLE_AI === "true") {
//       aiInsight = await analyzeDailyLog(req.body);
//       console.log("🤖 Gemini Insight:", aiInsight);
//     } else {
//       console.log("🤖 AI is in standby mode (ENABLE_AI=false)");
//     }

//     res.status(200).json({
//       message: "Data processed",
//       id: updatedLog._id,
//       insight: aiInsight,
//     });
//   } catch (error) {
//     console.error("❌ Error saving log:", error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// });

app.get("/api/user/daily-schema", protect, async (req: any, res) => {
  try {
    const { date } = req.query;
    const userId = req.user?.userId;

    const targetDate = new Date(date as string);
    targetDate.setUTCHours(0, 0, 0, 0);

    const dailyLog = await Log.findOne({ userId, date: targetDate });

    // 1. УБИРАЕМ type: "parameter", чтобы забрать и группы тоже!
    const activeDefinitions = await ParamDefinition.find({
      isActive: true
    });

    // 2. Формируем схему для фронтенда
    const schema = activeDefinitions.map((param) => {
      // Ищем, сохранены ли данные для этого слага
      const savedMetric = dailyLog?.metrics?.find((m: any) => m.slug === param.slug);

      // Определяем дефолтные значения для типов данных
      let defaultValue: any = "";
      if (param.dataType === "boolean") defaultValue = false;
      if (param.dataType === "number") defaultValue = 0;
      if (param.dataType === "scale") defaultValue = 5;
      if (param.dataType === "time") defaultValue = "00:00";

      return {
        slug: param.slug,
        label: param.name,
        category: param.category,
        type: param.type, // <-- ОБЯЗАТЕЛЬНО прокидываем тип ('group' или 'parameter')
        uiType: param.dataType,
        // Для групп значение не нужно, для параметров — объект { value, note }
        value: param.type === 'group'
          ? null
          : (savedMetric
              ? { value: savedMetric.value, note: savedMetric.note || "" }
              : { value: defaultValue, note: "" }),
        scaleLabels: param.scaleLabels
          ? Object.fromEntries(param.scaleLabels)
          : undefined,
      };
    });

    res.json({ schema });
  } catch (error) {
    console.error("Ошибка генерации схемы:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.post("/api/user/daily-save", protect, async (req: any, res: Response) => {
  try {
    const { date, schema } = req.body;
    const userId = req.user?.userId;

    if (!date || !schema || !Array.isArray(schema)) {
      return res.status(400).json({ error: "Неверный формат данных" });
    }

    const targetDate = new Date(date);
    targetDate.setUTCHours(0, 0, 0, 0);

    // 1. Фильтруем и трансформируем только ЗАПОЛНЕННЫЕ метрики
    const metricsToSave = schema
      .filter((item: any) => item.type !== 'group')
      .map((item: any) => {
        // Достаем чистое значение и заметку
        const value = item.value && typeof item.value === 'object' && 'value' in item.value ? item.value.value : item.value;
        const note = item.value && typeof item.value === 'object' && 'note' in item.value ? item.value.note : "";

        return {
          slug: item.slug,
          value,
          note: note.trim() // Убираем случайные пробелы
        };
      })
      .filter((metric: any) => {
        // Условие фильтрации: что мы считаем "пустым" и НЕ хотим сохранять?

        // 1. Если есть текстовая заметка — сохраняем ВСЕГДА, даже если значение по дефолту
        if (metric.note !== "") return true;

        // 2. Если значение — пустая строка или null/undefined — это пустой инпут, выкидываем
        if (metric.value === "" || metric.value === null || metric.value === undefined) return false;

        // 3. Специфика для шкал (scale): если дефолт 5 и заметки нет, нужно ли сохранять?
        // Тут на твое усмотрение. Но лучше сохранять, только если пользователь осознанно потрогал инпут.
        // Для простоты: строки, числа и булевы значения, которые не пусты, оставляем.
        return true;
      });

    // 2. Сохраняем в базу только то, что прошли фильтр
    await Log.findOneAndUpdate(
      { userId, date: targetDate },
      { metrics: metricsToSave },
      { upsert: true, new: true }
    );

    res.json({ success: true, message: "Сохранили только важные метрики! 🦖" });
  } catch (error: any) {
    console.error("Ошибка сохранения лога:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server is flying on http://localhost:${PORT}`);
});

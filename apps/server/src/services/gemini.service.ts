import { GoogleGenerativeAI } from "@google/generative-ai";
import type { MetricValue } from "@biohacksly/shared";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// const wait = (ms: number) => new Promise(res => setTimeout(res, ms));

// export const analyzeDailyLog = async (logData: any, retries = 2) => {
//   const prompt = `
//     Ты — Biohacksly AI, персональный ассистент по биохакингу.
//     Твоя задача: проанализировать данные пользователя за день и дать ОДИН короткий, но ценный инсайт или совет.

//     Данные за сегодня:
//     ${JSON.stringify(logData, null, 2)}

//     Будь лаконичен, дружелюбен и объективен. Если видишь явную связь (например, мало сна -> низкая энергия), укажи на неё.
//   `;

//   for (let i = 0; i < retries; i++) {
//     try {
//       const result = await model.generateContent(prompt);
//       const response = await result.response;
//       return response.text();
//     } catch (error: any) {
//       // Проверяем, является ли ошибка временной (например, 503 или 429)
//       const isTransientError = error.status === 503 || error.status === 429;

//       if (isTransientError && i < retries - 1) {
//         const delay = Math.pow(2, i) * 3000; // 1с, 2с, 4с...
//         console.warn(`⚠️ Gemini busy (503). Retrying in ${delay}ms... (Attempt ${i + 1}/${retries})`);
//         await wait(delay);
//         continue;
//       }

//       console.error("❌ Gemini Error:", error);
//       return "ИИ временно недоступен, но данные сохранены.";
//     }
//   }
// };

export const analyzeDailyLog = async (logData: MetricValue[]) => {
  const prompt = `
    Ты — Biohacksly AI, персональный ассистент по биохакингу.
    Твоя задача: проанализировать данные пользователя за день и дать ОДИН короткий, но ценный инсайт или совет.

    Данные за сегодня:
    ${JSON.stringify(logData, null, 2)}

    Будь лаконичен, дружелюбен и объективен. Если видишь явную связь (например, мало сна -> низкая энергия), укажи на неё.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Не удалось получить анализ от ИИ.";
  }
};
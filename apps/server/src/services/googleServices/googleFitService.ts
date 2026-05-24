import { google } from "googleapis";

const createOAuthClient = () => {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_FIT_REDIRECT_URI
  );
};

// ==========================================
// 1. УНИВЕРСАЛЬНЫЙ АГРЕГАТОР ЧИСЛОВЫХ МЕТРИК
// ==========================================
async function fetchDailyNumericMetric(
  refreshToken: string,
  dateStr: string,
  dataTypeName: string,
  valueType: 'intVal' | 'fpVal' // целое число или дробное (для веса/пульса)
): Promise<number> {
  const oauth2Client = createOAuthClient();
  oauth2Client.setCredentials({ refresh_token: refreshToken });
  const fitness = google.fitness({ version: "v1", auth: oauth2Client });

  const startOfDay = new Date(`${dateStr}T00:00:00Z`).getTime();
  const endOfDay = new Date(`${dateStr}T23:59:59Z`).getTime();

  try {
    const response = await fitness.users.dataset.aggregate({
      userId: "me",
      requestBody: {
        aggregateBy: [{ dataTypeName }],
        bucketByTime: { durationMillis: (endOfDay - startOfDay).toString() },
        startTimeMillis: startOfDay.toString(),
        endTimeMillis: endOfDay.toString(),
      },
    });

    const point = response.data.bucket?.[0]?.dataset?.[0]?.point?.[0];
    const valueObj = point?.value?.[0];

    if (!valueObj) return 0;

    // Возвращаем либо целое, либо дробное число (округляя до 1 знака)
    return valueType === 'intVal' ? (valueObj.intVal || 0) : Math.round((valueObj.fpVal || 0) * 10) / 10;
  } catch (error: any) {
    console.error(`[FitService] Ошибка чтения ${dataTypeName}:`, error.message);
    return 0; // Возвращаем 0, чтобы из-за одного упавшего запроса не ломался весь лог
  }
}

// ==========================================
// 2. ЭКСПОРТИРУЕМЫЕ МЕТОДЫ (Просто вызываем комбайн одной строкой!)
// ==========================================

// Всего шагов
export const getSteps = (token: string, date: string) =>
  fetchDailyNumericMetric(token, date, "com.google.step_count.delta", "intVal");

// Минуты активности (Move Minutes)
export const getActiveMinutes = (token: string, date: string) =>
  fetchDailyNumericMetric(token, date, "com.google.active_minutes", "intVal");

// Средний пульс за день
export const getAverageHeartRate = (token: string, date: string) =>
  fetchDailyNumericMetric(token, date, "com.google.heart_rate.summary", "fpVal");


// ==========================================
// 3. СПЕЦИФИЧЕСКИЕ ДАННЫЕ (Сессии и прогулки)
// ==========================================

export interface IFitSession {
  name: string;
  activityType: number; // Google кодирует типы (7 - ходьба, 8 - бег и т.д.)
  startTime: string;
  endTime: string;
  durationMin: number;
}

// Получение списка отдельных прогулок / тренировок
export const getDailySessions = async (refreshToken: string, dateStr: string): Promise<IFitSession[]> => {
  const oauth2Client = createOAuthClient();
  oauth2Client.setCredentials({ refresh_token: refreshToken });
  const fitness = google.fitness({ version: "v1", auth: oauth2Client });

  // Берем временной промежуток в формате ISO String, как требует эндпоинт sessions
  const startTime = new Date(`${dateStr}T00:00:00Z`).toISOString();
  const endTime = new Date(`${dateStr}T23:59:59Z`).toISOString();

  try {
    const response = await fitness.users.sessions.list({
      userId: "me",
      startTime,
      endTime,
    });

    const sessions = response.data.session || [];

    return sessions.map(s => {
      const startMs = parseInt(s.startTimeMillis || "0");
      const endMs = parseInt(s.endTimeMillis || "0");
      const durationMin = Math.round((endMs - startMs) / 1000 / 60);

      return {
        name: s.name || "Активность",
        activityType: s.activityType || 7, // 7 — стандартный код Walking в Google
        startTime: new Date(startMs).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        endTime: new Date(endMs).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        durationMin
      };
    });
  } catch (error: any) {
    console.error("[FitService] Ошибка чтения сессий:", error.message);
    return [];
  }
};
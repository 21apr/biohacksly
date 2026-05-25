import { google } from "googleapis";

const createOAuthClient = () => {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_FIT_REDIRECT_URI
  );
};

async function fetchDailyNumericMetric(
  refreshToken: string,
  dateStr: string,
  dataTypeName: string,
  valueType: 'intVal' | 'fpVal'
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

    return valueType === 'intVal' ? (valueObj.intVal || 0) : Math.round((valueObj.fpVal || 0) * 10) / 10;
  } catch (error: any) {
    console.error(`[FitService] Error reading ${dataTypeName}:`, error.message);
    return 0;
  }
}

export const getSteps = (token: string, date: string) =>
  fetchDailyNumericMetric(token, date, "com.google.step_count.delta", "intVal");

export const getActiveMinutes = (token: string, date: string) =>
  fetchDailyNumericMetric(token, date, "com.google.active_minutes", "intVal");

export const getAverageHeartRate = (token: string, date: string) =>
  fetchDailyNumericMetric(token, date, "com.google.heart_rate.summary", "fpVal");

export interface IFitSession {
  name: string;
  activityType: number;
  startTime: string;
  endTime: string;
  durationMin: number;
}

function formatTime(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

export const getDailySessions = async (refreshToken: string, dateStr: string): Promise<IFitSession[]> => {
  const oauth2Client = createOAuthClient();
  oauth2Client.setCredentials({ refresh_token: refreshToken });
  const fitness = google.fitness({ version: "v1", auth: oauth2Client });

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
        name: s.name || "Activity",
        activityType: s.activityType || 7,
        startTime: formatTime(startMs),
        endTime: formatTime(endMs),
        durationMin
      };
    });
  } catch (error: any) {
    console.error("[FitService] Error reading sessions:", error.message);
    return [];
  }
};

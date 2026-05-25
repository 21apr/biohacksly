import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("googleapis", () => {
  const mockAggregate = vi.fn();
  const mockSessionsList = vi.fn();

  const mockFitness = vi.fn(() => ({
    users: {
      dataset: { aggregate: mockAggregate },
      sessions: { list: mockSessionsList },
    },
  }));

  class MockOAuth2 {
    setCredentials = vi.fn();
  }

  return {
    google: {
      fitness: mockFitness,
      auth: {
        OAuth2: MockOAuth2,
      },
    },
  };
});

import { getSteps, getActiveMinutes, getAverageHeartRate, getDailySessions } from "./googleFitService";
import { google } from "googleapis";

describe("googleFitService", () => {
  const mockAggregate = () =>
    (google.fitness as any)().users.dataset.aggregate;
  const mockSessionsList = () =>
    (google.fitness as any)().users.sessions.list;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getSteps", () => {
    it("returns intVal from aggregate response", async () => {
      mockAggregate().mockResolvedValue({
        data: {
          bucket: [{ dataset: [{ point: [{ value: [{ intVal: 5234 }] }] }] }],
        },
      });

      const result = await getSteps("token", "2026-05-24");
      expect(result).toBe(5234);
    });

    it("returns 0 when no data", async () => {
      mockAggregate().mockResolvedValue({
        data: { bucket: [{ dataset: [{ point: [] }] }] },
      });

      const result = await getSteps("token", "2026-05-24");
      expect(result).toBe(0);
    });

    it("returns 0 on API error", async () => {
      mockAggregate().mockRejectedValue(new Error("API error"));

      const result = await getSteps("token", "2026-05-24");
      expect(result).toBe(0);
    });
  });

  describe("getAverageHeartRate", () => {
    it("returns fpVal rounded to 1 decimal", async () => {
      mockAggregate().mockResolvedValue({
        data: {
          bucket: [{ dataset: [{ point: [{ value: [{ fpVal: 72.34 }] }] }] }],
        },
      });

      const result = await getAverageHeartRate("token", "2026-05-24");
      expect(result).toBe(72.3);
    });
  });

  describe("getActiveMinutes", () => {
    it("returns intVal", async () => {
      mockAggregate().mockResolvedValue({
        data: {
          bucket: [{ dataset: [{ point: [{ value: [{ intVal: 45 }] }] }] }],
        },
      });

      const result = await getActiveMinutes("token", "2026-05-24");
      expect(result).toBe(45);
    });
  });

  describe("getDailySessions", () => {
    it("maps sessions correctly", async () => {
      mockSessionsList().mockResolvedValue({
        data: {
          session: [
            {
              name: "Morning Run",
              activityType: 8,
              startTimeMillis: "1716516000000", // 2024-05-24T02:00:00Z
              endTimeMillis: "1716523200000",   // 2024-05-24T04:00:00Z
            },
          ],
        },
      });

      const sessions = await getDailySessions("token", "2024-05-24");
      expect(sessions).toHaveLength(1);
      expect(sessions[0].name).toBe("Morning Run");
      expect(sessions[0].durationMin).toBe(120);
      expect(sessions[0].startTime).toBe("02:00");
      expect(sessions[0].endTime).toBe("04:00");
    });

    it("returns empty array on API error", async () => {
      mockSessionsList().mockRejectedValue(new Error("API error"));

      const sessions = await getDailySessions("token", "2026-05-24");
      expect(sessions).toEqual([]);
    });

    it("uses default name when missing", async () => {
      mockSessionsList().mockResolvedValue({
        data: {
          session: [
            {
              startTimeMillis: "1716516000000",
              endTimeMillis: "1716519600000",
            },
          ],
        },
      });

      const sessions = await getDailySessions("token", "2024-05-24");
      expect(sessions[0].name).toBe("Activity");
    });
  });
});

import { Router, Request, Response } from "express";
import { analyzeDailyLog } from "../services/gemini.service";
import { apiKeyAuth } from "../middlewares/auth";
import { Log } from "../models/DailyLog";
import { flattenOldCategories } from "../utils/flattenOldCategories";

const router = Router();

router.post("/", apiKeyAuth, async (req: Request, res: Response) => {
  try {
    const { userId, date, categories } = req.body;

    if (!userId || !date || !categories) {
      return res.status(400).json({ error: "Missing required fields: userId, date, categories" });
    }

    const targetDate = new Date(date);
    targetDate.setUTCHours(0, 0, 0, 0);

    const flatMetrics = flattenOldCategories(categories);

    const updatedLog = await Log.findOneAndUpdate(
      { userId, date: targetDate },
      { metrics: flatMetrics },
      { upsert: true, new: true }
    );

    let aiInsight = "AI is disabled (ENABLE_AI != true).";
    if (process.env.ENABLE_AI === "true") {
      aiInsight = await analyzeDailyLog(flatMetrics);
    }

    res.status(200).json({
      message: "Data imported successfully",
      id: updatedLog._id,
      insight: aiInsight,
    });
  } catch (error) {
    console.error("[LOGS] Error saving log:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

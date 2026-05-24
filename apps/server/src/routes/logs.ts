import { Router, Request, Response, NextFunction } from "express";
import { analyzeDailyLog } from "../services/gemini.service";
import { apiKeyAuth } from "../middlewares/auth";
import { AppError } from "../middlewares/errorHandler";
import { Log } from "../models/DailyLog";
import { flattenOldCategories } from "../utils/flattenOldCategories";

const router = Router();

router.post("/", apiKeyAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, date, categories } = req.body;

    if (!userId || !date || !categories) {
      throw new AppError("Missing required fields: userId, date, categories", 400);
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
    next(error);
  }
});

export default router;

import { Router, Response } from "express";
import { protect } from "../middlewares/auth";
import { Log } from "../models/DailyLog";
import { ParamDefinition } from "../models/ParamDefinition";
import type { SchemaItem, MetricValue } from "@biohacksly/shared";

const router = Router();

router.get("/daily-schema", protect, async (req: any, res: Response) => {
  try {
    const { date } = req.query;
    const userId = req.user?.userId;

    const targetDate = new Date(date as string);
    targetDate.setUTCHours(0, 0, 0, 0);

    const dailyLog = await Log.findOne({ userId, date: targetDate });

    const activeDefinitions = await ParamDefinition.find({
      isActive: true
    });

    const schema: SchemaItem[] = activeDefinitions.map((param) => {
      const savedMetric = dailyLog?.metrics?.find((m: any) => m.slug === param.slug);

      let defaultValue: any = "";
      if (param.dataType === "boolean") defaultValue = false;
      if (param.dataType === "number") defaultValue = 0;
      if (param.dataType === "scale") defaultValue = 5;
      if (param.dataType === "time") defaultValue = "00:00";

      return {
        slug: param.slug,
        label: param.name,
        category: param.category,
        type: param.type,
        uiType: param.dataType,
        value: param.type === 'group'
          ? null
          : (savedMetric
              ? { value: savedMetric.value, note: savedMetric.note || "" }
              : { value: defaultValue, note: "" }),
        scaleLabels: param.scaleLabels
          ? Object.fromEntries(param.scaleLabels) as Record<string, string>
          : undefined,
      };
    });

    res.json({ schema });
  } catch (error) {
    console.error("[USER] Error generating schema:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/daily-save", protect, async (req: any, res: Response) => {
  try {
    const { date, schema } = req.body;
    const userId = req.user?.userId;

    if (!date || !schema || !Array.isArray(schema)) {
      return res.status(400).json({ error: "Invalid request format" });
    }

    const targetDate = new Date(date);
    targetDate.setUTCHours(0, 0, 0, 0);

    const metricsToSave: MetricValue[] = (schema as SchemaItem[])
      .filter((item) => item.type !== 'group')
      .map((item) => {
        const val = item.value as { value?: unknown; note?: string } | null;
        const value = val && typeof val === 'object' && 'value' in val ? val.value : item.value;
        const note = val && typeof val === 'object' && 'note' in val ? (val.note ?? "") : "";

        return {
          slug: item.slug,
          value,
          note: note.trim()
        };
      })
      .filter((metric: MetricValue) => {
        if (metric.note !== "") return true;
        if (metric.value === "" || metric.value === null || metric.value === undefined) return false;
        return true;
      });

    await Log.findOneAndUpdate(
      { userId, date: targetDate },
      { metrics: metricsToSave },
      { upsert: true, new: true }
    );

    res.json({ success: true, message: "Saved important metrics only!" });
  } catch (error: any) {
    console.error("[USER] Error saving log:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;

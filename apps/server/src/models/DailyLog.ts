import mongoose from "mongoose";

const MetricValueSchema = new mongoose.Schema({
  slug: { type: String, required: true }, // Например, "sleep.rating"
  value: { type: mongoose.Schema.Types.Mixed, required: true }, // Число, строка или булево
  note: { type: String, default: "" } // Твои бесценные заметки на полях!
});

const DailyLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true }, // Чистая дата (начало дня, 00:00:00Z)
    metrics: [MetricValueSchema], // ПЛОСКИЙ массив всех ответов за день
    summary: { type: String, default: "" }, // Сюда можно сохранять итоговый вывод от Gemini за этот день
  },
  { timestamps: true }
);

// Защита от дублей: один юзер = один лог в день
DailyLogSchema.index({ userId: 1, date: 1 }, { unique: true });

export const Log = mongoose.model("DailyLog", DailyLogSchema);
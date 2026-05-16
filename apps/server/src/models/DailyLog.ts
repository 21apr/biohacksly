import mongoose from "mongoose";

const LogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true }, // Чистая дата дня, например 2026-04-18T00:00:00.000Z
    data: Object, // Сюда складываем весь наш JSON категорий
    receivedAt: { type: Date, default: Date.now },
  },
  { strict: false },
);

// Индекс, чтобы поиск за конкретный день у конкретного юзера летал мгновенно
LogSchema.index({ userId: 1, date: 1 }, { unique: true });

export const Log = mongoose.model("Log", LogSchema);
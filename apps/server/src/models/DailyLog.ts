import mongoose from "mongoose";

const LogSchema = new mongoose.Schema(
  {
	data: Object,
	receivedAt: { type: Date, default: Date.now },
  },
  { strict: false },
);

export const Log = mongoose.model("Log", LogSchema);
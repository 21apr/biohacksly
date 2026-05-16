import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  googleId: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  name: String,
  picture: String,
  role: { type: String, default: "user" },
  createdAt: { type: Date, default: Date.now },
  googleRefreshToken: {
    encryptedData: String,
    iv: String,
  },
  healthPermissions: {
    ifFitnessConnected: { type: Boolean, default: false },
    ifSleepConnected: { type: Boolean, default: false },
    ifNutritionConnected: { type: Boolean, default: false },
    ifHeartRateConnected: { type: Boolean, default: false },
    ifLocationConnected: { type: Boolean, default: false },
  },
  // Сюда потом добавим связь с его данными биохакинга
});

export const User = mongoose.model("User", userSchema);

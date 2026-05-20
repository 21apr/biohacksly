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
  googleAccessToken: {
    encryptedData: String,
    iv: String,
  },
  healthPermissions: {
    ifFitnessConnected: { type: Boolean, default: false },
    grantedScopes: [String], // Сюда можно сохранить то, что реально одобрил юзер в tokens.scope
  },
  // Сюда потом добавим связь с его данными биохакинга
});

export const User = mongoose.model("User", userSchema);

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  googleId: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  name: String,
  picture: String,
  role: { type: String, default: 'user' },
  createdAt: { type: Date, default: Date.now },
  // Сюда потом добавим связь с его данными биохакинга
});

export const User = mongoose.model('User', userSchema);
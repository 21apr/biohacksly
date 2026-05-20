import mongoose from "mongoose";
import { seedParamDefinitions } from "../services/seedParams";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/biohacksly";

const run = async () => {
  try {
    console.log('🔌 Подключение к MongoDB для миграции...');
    await mongoose.connect(MONGODB_URI);

    // Вызываем сидер с флагом force = true
    await seedParamDefinitions(true);
  } catch (err) {
    console.error("🛑 Ошибка выполнения скрипта:", err);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Соединение с MongoDB закрыто.");
    process.exit(0);
  }
};

run();

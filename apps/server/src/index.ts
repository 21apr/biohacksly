import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
// import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { analyzeDailyLog } from './services/gemini.service';

// dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/biohacksly';

// Middlewares
app.use(helmet()); // Базовая защита заголовков
app.use(cors());
app.use(express.json()); // Для парсинга JSON-тел запросов

// Подключение к MongoDB
const uriForLog = MONGODB_URI.includes('@')
  ? MONGODB_URI.split('@')[1]
  : MONGODB_URI;

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB at:', uriForLog))
  .catch((err) => {
    console.error('❌ MongoDB connection error!');
    console.error('Tried to connect to:', uriForLog);
    console.error('Error detail:', err.message);
  });

// Простейшая модель для логов (пока без строгой схемы, чтобы не ограничивать MVP)
const LogSchema = new mongoose.Schema({
  data: Object,
  receivedAt: { type: Date, default: Date.now }
}, { strict: false });

const Log = mongoose.model('Log', LogSchema);

// Тестовый эндпоинт для проверки работы
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Biohacksly server is running' });
});

// Эндпоинт для приема данных из Google Sheets
app.post('/api/logs', async (req: Request, res: Response) => {
  try {
    // console.log('📥 Received data from Google Sheets:', JSON.stringify(req.body, null, 2));

    const { userId, date } = req.body;

    // Ищем существующий лог за эту дату или создаем новый (upsert)
    const updatedLog = await Log.findOneAndUpdate(
      { "data.userId": userId, "data.date": date },
      { data: req.body, receivedAt: new Date() },
      { upsert: true, new: true }
    );

    let aiInsight = "Режим ИИ отключен для экономии квоты.";

    // Делаем запрос только если флаг включен
    if (process.env.ENABLE_AI === 'true') {
      aiInsight = await analyzeDailyLog(req.body);
      console.log('🤖 Gemini Insight:', aiInsight);
    } else {
      console.log('🤖 AI is in standby mode (ENABLE_AI=false)');
    }

    res.status(200).json({
      message: 'Data processed',
      id: updatedLog._id,
      insight: aiInsight
    });
  } catch (error) {
    console.error('❌ Error saving log:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server is flying on http://localhost:${PORT}`);
});
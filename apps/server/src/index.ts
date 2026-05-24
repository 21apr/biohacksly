import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { seedParamDefinitions } from "./services/seedParams";
import { errorHandler } from "./middlewares/errorHandler";
import authRoutes from "./routes/googleRoutes";
import logsRoutes from "./routes/logs";
import userRoutes from "./routes/user";

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/biohacksly";

app.use(helmet());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());

const uriForLog = MONGODB_URI.includes("@")
  ? MONGODB_URI.split("@")[1]
  : MONGODB_URI;

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("Connected to MongoDB shared_mongodb", uriForLog);
    await seedParamDefinitions();
  })
  .catch((err) => {
    console.error("MongoDB connection error!");
    console.error("Tried to connect to:", uriForLog);
    console.error("Error detail:", err.message);
  });

app.use("/api/auth", authRoutes);
app.use("/api/logs", logsRoutes);
app.use("/api/user", userRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});

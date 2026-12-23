import cors from "cors";
import dns from "dns";
import express, { NextFunction, Request, Response } from "express";
import http from "http";
import mongoose from "mongoose";
import { config } from "./configs/config";
import { ApiError } from "./errors/api.error";
import { apiRouter } from "./routers/api.router";
import { ensureAdminAccount, seedInitialDataIfEmpty } from "./seed";
import { emailService } from "./services/email.service";
import { initSocketServer } from "./socket/chat.socket";

if (config.MONGO_URI.startsWith("mongodb+srv://")) {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

const app = express();
const httpServer = http.createServer(app);

app.use(
  cors({
    origin: config.CORS_ORIGINS,
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Головний API роутер
app.use("/api", apiRouter);

// Health-check ендпоінт
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "OK", service: "BookEmpire Backend API" });
});

// Глобальний обробник помилок
app.use((err: ApiError | Error, req: Request, res: Response, next: NextFunction) => {
  const status = err instanceof ApiError ? err.status : 500;
  const message = err.message || "Внутрішня помилка сервера";
  console.error(`❌ [${req.method} ${req.url}] Error ${status}:`, message);
  res.status(status).json({
    status,
    message,
  });
});

// Ініціалізуємо Socket.io для чату в реальному часі
initSocketServer(httpServer);

const start = async () => {
  try {
    await mongoose.connect(config.MONGO_URI);
    console.log("✅ Підключено до бази даних MongoDB:", config.MONGO_URI);

    await seedInitialDataIfEmpty();
    await ensureAdminAccount();
    await emailService.verifyConnection();

    httpServer.listen(config.PORT, () => {
      console.log(`🚀 BookEmpire Backend запущено на http://localhost:${config.PORT}`);
      console.log(`📚 API доступне за адресою: http://localhost:${config.PORT}/api`);
    });
  } catch (error) {
    console.error("❌ Помилка запуску сервера або підключення до MongoDB:", error);
    process.exit(1);
  }
};

start();

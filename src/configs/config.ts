import dotenv from "dotenv";

dotenv.config();

const rawOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

export const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/book-empire",

  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "access_secret",
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "refresh_secret",
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",

  SMTP_HOST: process.env.SMTP_HOST || "smtp.gmail.com",
  SMTP_PORT: Number(process.env.SMTP_PORT) || 465,
  SMTP_EMAIL: (process.env.SMTP_EMAIL || "").trim(),
  // Google видає App Password із пробілами (напр. "abcd efgh ijkl mnop") — автоматично прибираємо пробіли
  SMTP_PASSWORD: (process.env.SMTP_PASSWORD || "").replace(/\s+/g, ""),
  // HTTPS-вебхук (напр. Google Apps Script) для миттєвої відправки пошти на Render Free Tier, де SMTP порти 465/587 заблоковані
  EMAIL_WEBHOOK_URL: (process.env.EMAIL_WEBHOOK_URL || "").trim(),

  GOOGLE_BOOKS_API_URL:
    process.env.GOOGLE_BOOKS_API_URL || "https://www.googleapis.com/books/v1/volumes",
  FRONTEND_URL: rawOrigins[0] || "http://localhost:3000",
  CORS_ORIGINS: Array.from(
    new Set([...rawOrigins, "http://localhost:3000", "http://localhost:5173"])
  ),
};

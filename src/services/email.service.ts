import axios from "axios";
import nodemailer, { Transporter } from "nodemailer";
import { config } from "../configs/config";
import { ApiError } from "../errors/api.error";

class EmailService {
  private transporter: Transporter | null = null;

  constructor() {
    if (config.SMTP_EMAIL && config.SMTP_PASSWORD) {
      this.transporter = nodemailer.createTransport({
        host: config.SMTP_HOST,
        port: config.SMTP_PORT,
        secure: config.SMTP_PORT === 465,
        connectionTimeout: 6000,
        greetingTimeout: 6000,
        socketTimeout: 8000,
        auth: {
          user: config.SMTP_EMAIL,
          pass: config.SMTP_PASSWORD,
        },
      });
    }
  }

  public isConfigured(): boolean {
    return Boolean(config.EMAIL_WEBHOOK_URL) || this.transporter !== null;
  }

  public async verifyConnection(): Promise<void> {
    if (config.EMAIL_WEBHOOK_URL) {
      console.log("✅ HTTPS Email Webhook налаштовано (швидка доставка без блокування SMTP)");
      return;
    }

    if (!this.transporter) {
      console.log(
        "ℹ️ Пошта не налаштована (додайте EMAIL_WEBHOOK_URL або SMTP_EMAIL/SMTP_PASSWORD)."
      );
      return;
    }

    try {
      await this.transporter.verify();
      console.log(`✅ SMTP пошта підключена успішно (${config.SMTP_EMAIL})`);
    } catch (error: any) {
      console.error(
        `⚠️ Не вдалося підключитися до SMTP (${error?.code || error?.message}). Якщо ви на Render Free Tier — використайте EMAIL_WEBHOOK_URL (порт 443).`
      );
    }
  }

  private buildVerificationHtml(name: string, code: string): string {
    return `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 540px; margin: 0 auto; border: 1px solid #e6dfd5; border-radius: 14px; overflow: hidden; background: #fffef9;">
        <div style="background: #724108; color: #ffffff; padding: 22px 28px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px; letter-spacing: 0.4px;">BookEmpire 📚</h1>
        </div>
        <div style="padding: 28px;">
          <h2 style="color: #1b1814; margin-top: 0; font-size: 20px;">Вітаємо, ${name}!</h2>
          <p style="color: #4a453e; font-size: 15px; line-height: 1.6;">
            Дякуємо за реєстрацію на платформі обміну та продажу книг <strong>BookEmpire</strong>.
            Введіть цей 4-значний код на сайті, щоб підтвердити вашу електронну пошту:
          </p>
          <div style="text-align: center; margin: 28px 0;">
            <span style="display: inline-block; font-size: 38px; font-weight: 800; letter-spacing: 12px; color: #724108; background: #fff8db; padding: 14px 26px 14px 34px; border-radius: 12px; border: 2px dashed #c58a04;">
              ${code}
            </span>
          </div>
          <p style="color: #6e6a64; font-size: 13px; margin-bottom: 0;">
            Код дійсний протягом <strong>15 хвилин</strong>. Якщо ви не реєструвалися на BookEmpire, просто проігноруйте цей лист.
          </p>
        </div>
      </div>
    `;
  }

  public async sendVerificationCode(
    email: string,
    name: string,
    code: string
  ): Promise<void> {
    if (config.NODE_ENV !== "production") {
      console.log("==================================================");
      console.log(`📧 [BookEmpire Email Service] Лист для: ${email}`);
      console.log(`👤 Користувач: ${name}`);
      console.log(`🔑 4-ЗНАЧНИЙ КОД ПІДТВЕРДЖЕННЯ: [ ${code} ]`);
      console.log("==================================================");
    }

    const subject = "BookEmpire — Ваш 4-значний код підтвердження / Verification Code";
    const html = this.buildVerificationHtml(name, code);

    // 1. Пріоритетний спосіб для Render Free Tier: HTTPS Webhook (Google Apps Script, порт 443)
    if (config.EMAIL_WEBHOOK_URL) {
      try {
        await axios.post(
          config.EMAIL_WEBHOOK_URL,
          { to: email, subject, html, code, name },
          { timeout: 10000 }
        );
        console.log(`✅ Лист із 4-значним кодом успішно відправлено через HTTPS Webhook на ${email}`);
        return;
      } catch (error) {
        console.error("❌ Помилка відправки через EMAIL_WEBHOOK_URL:", error);
        throw ApiError.badRequest(
          "Не вдалося надіслати лист підтвердження. Перевірте правильність email."
        );
      }
    }

    // 2. Звичайний Gmail SMTP (працює локально та на платних серверах із відкритим портом 465)
    if (!this.transporter) {
      if (config.NODE_ENV === "production") {
        throw ApiError.badRequest(
          "Поштовий сервіс сервера ще не налаштований. Додайте EMAIL_WEBHOOK_URL."
        );
      }
      return;
    }

    try {
      await this.transporter.sendMail({
        from: `"BookEmpire 📚" <${config.SMTP_EMAIL}>`,
        to: email,
        subject,
        html,
      });
      console.log(`✅ Лист із 4-значним кодом успішно відправлено на ${email}`);
    } catch (error: any) {
      console.error("❌ Помилка відправки email через SMTP:", error?.message || error);
      throw ApiError.badRequest(
        "Поштовий сервер не відповідає (хостинг блокує SMTP порт). Налаштуйте EMAIL_WEBHOOK_URL."
      );
    }
  }
}

export const emailService = new EmailService();

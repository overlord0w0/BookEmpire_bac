import { ApiError } from "../errors/api.error";
import { tokenRepository } from "../repositories/token.repository";
import { userRepository } from "../repositories/user.repository";
import { ITokenPair } from "../types/token.type";
import { IUser, IUserLoginDTO, IUserRegisterDTO } from "../types/user.type";
import { emailService } from "./email.service";
import { passwordService } from "./password.service";
import { tokenService } from "./token.service";

class AuthService {
  private generate4DigitCode(): string {
    return Math.floor(1000 + Math.random() * 9000).toString();
  }

  public async register(dto: IUserRegisterDTO): Promise<{
    message: string;
    email: string;
    devVerificationCode?: string;
  }> {
    const existingUser = await userRepository.getByEmail(dto.email, true);
    if (existingUser) {
      throw ApiError.conflict("Користувач з таким email вже зареєстрований");
    }

    const hashedPassword = await passwordService.hashPassword(dto.password);
    const verificationCode = this.generate4DigitCode();
    const verificationCodeExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 хвилин

    const cleanAge =
      dto.age !== undefined && dto.age !== null && String(dto.age).trim() !== ""
        ? Number(dto.age)
        : undefined;

    const user = await userRepository.create({
      ...dto,
      age: cleanAge,
      password: hashedPassword,
      verificationCode,
      verificationCodeExpires,
    });

    await emailService.sendVerificationCode(user.email, user.name, verificationCode);

    const response: {
      message: string;
      email: string;
      devVerificationCode?: string;
    } = {
      message: "Реєстрація успішна! На вашу пошту надіслано 4-значний код підтвердження.",
      email: user.email,
    };

    // Якщо реальний SMTP ще не налаштований (локальне тестування) — повертаємо підказку
    if (!emailService.isConfigured()) {
      response.devVerificationCode = verificationCode;
    }

    return response;
  }

  public async verifyEmail(
    email: string,
    code: string
  ): Promise<{ user: IUser; tokens: ITokenPair }> {
    const user = await userRepository.getByEmail(email, true);
    if (!user) {
      throw ApiError.notFound("Користувача з таким email не знайдено");
    }

    if (user.isVerified) {
      throw ApiError.badRequest("Цей акаунт вже підтверджено");
    }

    if (!user.verificationCode || user.verificationCode !== code.trim()) {
      throw ApiError.badRequest("Невірний 4-значний код підтвердження");
    }

    if (user.verificationCodeExpires && user.verificationCodeExpires < new Date()) {
      throw ApiError.badRequest("Термін дії коду минув. Запросіть новий код.");
    }

    const updatedUser = await userRepository.updateById(user._id.toString(), {
      isVerified: true,
      verificationCode: null,
      verificationCodeExpires: null,
    });

    const tokens = tokenService.generateTokens({
      userId: user._id.toString(),
      role: user.role,
    });

    await tokenRepository.create({
      ...tokens,
      _userId: user._id,
    });

    return { user: updatedUser!, tokens };
  }

  public async resendVerificationCode(email: string): Promise<{
    message: string;
    devVerificationCode?: string;
  }> {
    const user = await userRepository.getByEmail(email, true);
    if (!user) {
      throw ApiError.notFound("Користувача не знайдено");
    }
    if (user.isVerified) {
      throw ApiError.badRequest("Пошта вже підтверджена");
    }

    const verificationCode = this.generate4DigitCode();
    const verificationCodeExpires = new Date(Date.now() + 15 * 60 * 1000);

    await userRepository.updateById(user._id.toString(), {
      verificationCode,
      verificationCodeExpires,
    });

    await emailService.sendVerificationCode(user.email, user.name, verificationCode);

    const response: { message: string; devVerificationCode?: string } = {
      message: "Новий 4-значний код відправлено на вашу пошту",
    };
    if (!emailService.isConfigured()) {
      response.devVerificationCode = verificationCode;
    }
    return response;
  }

  public async login(dto: IUserLoginDTO): Promise<{ user: IUser; tokens: ITokenPair }> {
    const user = await userRepository.getByEmail(dto.email, true);
    if (!user) {
      throw ApiError.unauthorized("Невірний email або пароль");
    }

    const isPasswordCorrect = await passwordService.comparePassword(
      dto.password,
      user.password
    );
    if (!isPasswordCorrect) {
      throw ApiError.unauthorized("Невірний email або пароль");
    }

    if (!user.isVerified) {
      throw ApiError.forbidden(
        "Будь ласка, підтвердіть вашу електронну пошту (введіть 4-значний код)"
      );
    }

    const tokens = tokenService.generateTokens({
      userId: user._id.toString(),
      role: user.role,
    });

    await tokenRepository.create({
      ...tokens,
      _userId: user._id,
    });

    const cleanUser = await userRepository.getById(user._id.toString());
    return { user: cleanUser!, tokens };
  }

  public async refresh(refreshToken: string): Promise<ITokenPair> {
    if (!refreshToken) {
      throw ApiError.unauthorized("Refresh токен не надано");
    }

    const payload = tokenService.verifyToken(refreshToken, "refresh");
    const tokenInDb = await tokenRepository.findByParams({ refreshToken });

    if (!tokenInDb) {
      throw ApiError.unauthorized("Токен не знайдено в базі даних");
    }

    await tokenRepository.deleteOneByParams({ refreshToken });

    const newTokens = tokenService.generateTokens({
      userId: payload.userId,
      role: payload.role,
    });

    await tokenRepository.create({
      ...newTokens,
      _userId: payload.userId,
    });

    return newTokens;
  }

  public async logout(accessToken: string): Promise<void> {
    await tokenRepository.deleteOneByParams({ accessToken });
  }
}

export const authService = new AuthService();

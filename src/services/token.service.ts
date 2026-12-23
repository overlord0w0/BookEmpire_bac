import jwt from "jsonwebtoken";
import { config } from "../configs/config";
import { ApiError } from "../errors/api.error";
import { ITokenPair, ITokenPayload } from "../types/token.type";

class TokenService {
  public generateTokens(payload: ITokenPayload): ITokenPair {
    const accessToken = jwt.sign(payload, config.JWT_ACCESS_SECRET, {
      expiresIn: config.JWT_ACCESS_EXPIRES_IN as any,
    });
    const refreshToken = jwt.sign(payload, config.JWT_REFRESH_SECRET, {
      expiresIn: config.JWT_REFRESH_EXPIRES_IN as any,
    });

    return { accessToken, refreshToken };
  }

  public verifyToken(token: string, type: "access" | "refresh"): ITokenPayload {
    try {
      const secret =
        type === "access" ? config.JWT_ACCESS_SECRET : config.JWT_REFRESH_SECRET;
      return jwt.verify(token, secret) as ITokenPayload;
    } catch (e) {
      throw ApiError.unauthorized("Недійсний або прострочений токен");
    }
  }
}

export const tokenService = new TokenService();

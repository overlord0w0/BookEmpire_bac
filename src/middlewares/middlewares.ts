import { NextFunction, Request, Response } from "express";
import { ObjectSchema } from "joi";
import { isObjectIdOrHexString } from "mongoose";
import { RoleEnum } from "../constants/enums";
import { ApiError } from "../errors/api.error";
import { tokenRepository } from "../repositories/token.repository";
import { tokenService } from "../services/token.service";

class AuthMiddleware {
  public async checkAccessToken(req: Request, res: Response, next: NextFunction) {
    try {
      const header = req.headers.authorization;
      if (!header) {
        throw ApiError.unauthorized("Токен авторизації не передано");
      }

      const accessToken = header.split("Bearer ")[1];
      if (!accessToken) {
        throw ApiError.unauthorized("Невірний формат токена");
      }

      const payload = tokenService.verifyToken(accessToken, "access");
      const tokenInDb = await tokenRepository.findByParams({ accessToken });

      if (!tokenInDb) {
        throw ApiError.unauthorized("Сесія недійсна або завершена");
      }

      res.locals.jwtPayload = payload;
      res.locals.accessToken = accessToken;
      next();
    } catch (e) {
      next(e);
    }
  }

  public checkAdminRole(req: Request, res: Response, next: NextFunction) {
    try {
      const role = res.locals.jwtPayload?.role;
      if (role !== RoleEnum.ADMIN) {
        throw ApiError.forbidden("Доступ дозволено лише адміністратору");
      }
      next();
    } catch (e) {
      next(e);
    }
  }
}

class CommonMiddleware {
  public isIdValid(paramName: string) {
    return (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = req.params[paramName];
        if (!isObjectIdOrHexString(id)) {
          throw ApiError.badRequest(`Некоректний ID у параметрі ${paramName}`);
        }
        next();
      } catch (e) {
        next(e);
      }
    };
  }

  public isBodyValid(validator: ObjectSchema) {
    return async (req: Request, res: Response, next: NextFunction) => {
      try {
        req.body = await validator.validateAsync(req.body, { abortEarly: false });
        next();
      } catch (e: any) {
        next(ApiError.badRequest(e.details?.[0]?.message || e.message));
      }
    };
  }
}

export const authMiddleware = new AuthMiddleware();
export const commonMiddleware = new CommonMiddleware();

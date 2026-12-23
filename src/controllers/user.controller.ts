import { NextFunction, Request, Response } from "express";
import { userService } from "../services/user.service";

class UserController {
  public async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = res.locals.jwtPayload;
      const user = await userService.getMe(userId);
      res.status(200).json(user);
    } catch (e) {
      next(e);
    }
  }

  public async getPublicProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const profile = await userService.getPublicProfile(id);
      res.status(200).json(profile);
    } catch (e) {
      next(e);
    }
  }

  public async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = res.locals.jwtPayload;
      const updated = await userService.updateProfile(userId, req.body);
      res.status(200).json(updated);
    } catch (e) {
      next(e);
    }
  }

  public async toggleFavorite(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = res.locals.jwtPayload;
      const { bookId } = req.params;
      const updated = await userService.toggleFavoriteBook(userId, bookId);
      res.status(200).json(updated);
    } catch (e) {
      next(e);
    }
  }
}

export const userController = new UserController();

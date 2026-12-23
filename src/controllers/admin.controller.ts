import { NextFunction, Request, Response } from "express";
import { adminService } from "../services/admin.service";

class AdminController {
  public async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await adminService.getStats();
      res.status(200).json(stats);
    } catch (e) {
      next(e);
    }
  }

  public async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const search = req.query.search ? String(req.query.search) : undefined;
      const users = await adminService.getAllUsers(search);
      res.status(200).json(users);
    } catch (e) {
      next(e);
    }
  }

  public async updateUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId: adminId } = res.locals.jwtPayload;
      const updated = await adminService.updateUser(
        req.params.id,
        adminId,
        req.body
      );
      res.status(200).json(updated);
    } catch (e) {
      next(e);
    }
  }

  public async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId: adminId } = res.locals.jwtPayload;
      await adminService.deleteUser(req.params.id, adminId);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  }

  public async getBooks(req: Request, res: Response, next: NextFunction) {
    try {
      const search = req.query.search ? String(req.query.search) : undefined;
      const books = await adminService.getAllBooks(search);
      res.status(200).json(books);
    } catch (e) {
      next(e);
    }
  }

  public async updateBookStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await adminService.updateBookStatus(
        req.params.id,
        req.body.status
      );
      res.status(200).json(updated);
    } catch (e) {
      next(e);
    }
  }

  public async deleteBook(req: Request, res: Response, next: NextFunction) {
    try {
      await adminService.deleteBook(req.params.id);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  }

  public async getReviews(req: Request, res: Response, next: NextFunction) {
    try {
      const reviews = await adminService.getAllReviews();
      res.status(200).json(reviews);
    } catch (e) {
      next(e);
    }
  }

  public async deleteReview(req: Request, res: Response, next: NextFunction) {
    try {
      await adminService.deleteReview(req.params.id);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  }
}

export const adminController = new AdminController();

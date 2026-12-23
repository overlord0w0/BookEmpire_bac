import { NextFunction, Request, Response } from "express";
import { chatService } from "../services/chat.service";
import { reviewService } from "../services/review.service";

class ReviewController {
  public async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = res.locals.jwtPayload;
      const review = await reviewService.createReview(userId, req.body);
      res.status(201).json(review);
    } catch (e) {
      next(e);
    }
  }

  public async getByUser(req: Request, res: Response, next: NextFunction) {
    try {
      const reviews = await reviewService.getUserReviews(req.params.userId);
      res.status(200).json(reviews);
    } catch (e) {
      next(e);
    }
  }
}

class ChatController {
  public async startOrGetChat(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = res.locals.jwtPayload;
      const { recipientId, bookId } = req.body;
      const chat = await chatService.startOrGetChat(userId, recipientId, bookId);
      res.status(200).json(chat);
    } catch (e) {
      next(e);
    }
  }

  public async getMyChats(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = res.locals.jwtPayload;
      const chats = await chatService.getMyChats(userId);
      res.status(200).json(chats);
    } catch (e) {
      next(e);
    }
  }

  public async getMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = res.locals.jwtPayload;
      const messages = await chatService.getChatMessages(req.params.chatId, userId);
      res.status(200).json(messages);
    } catch (e) {
      next(e);
    }
  }

  public async sendMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = res.locals.jwtPayload;
      const { text, offeredBook } = req.body;
      const message = await chatService.sendMessage(
        req.params.chatId,
        userId,
        text,
        offeredBook
      );
      res.status(201).json(message);
    } catch (e) {
      next(e);
    }
  }
}

export const reviewController = new ReviewController();
export const chatController = new ChatController();

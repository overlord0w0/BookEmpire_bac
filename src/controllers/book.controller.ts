import { NextFunction, Request, Response } from "express";
import {
  BookConditionEnum,
  BookGenreEnum,
  ListingTypeEnum,
} from "../constants/enums";
import { bookService } from "../services/book.service";
import { googleBooksService } from "../services/google-books.service";

class BookController {
  public async getConstants(req: Request, res: Response, next: NextFunction) {
    try {
      res.status(200).json({
        genres: Object.values(BookGenreEnum),
        conditions: Object.values(BookConditionEnum),
        listingTypes: Object.values(ListingTypeEnum),
      });
    } catch (e) {
      next(e);
    }
  }

  public async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await bookService.getAllBooks(req.query as any);
      res.status(200).json(result);
    } catch (e) {
      next(e);
    }
  }

  /**
   * Живий пошук ("Можливо, ви шукаєте це..."):
   * Повертає до 5 книг з нашої БД та до 5 книг із зовнішнього Google Books API
   */
  public async getSuggestions(req: Request, res: Response, next: NextFunction) {
    try {
      const q = String(req.query.q || "");
      const suggestions = await bookService.getAutocompleteSuggestions(q);
      res.status(200).json(suggestions);
    } catch (e) {
      next(e);
    }
  }

  /**
   * Окремий ендпоінт для автозаповнення форми при виставленні нової книги
   * Підтримує mode=title (за назвою), mode=author (пошук книг за автором) або mode=all
   */
  public async searchExternalBooks(req: Request, res: Response, next: NextFunction) {
    try {
      const q = String(req.query.q || "");
      const rawMode = String(req.query.mode || "all");
      const mode =
        rawMode === "author" || rawMode === "title" ? rawMode : "all";
      const books = await googleBooksService.searchExternalBooks(q, mode);
      res.status(200).json(books);
    } catch (e) {
      next(e);
    }
  }

  public async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const book = await bookService.getBookById(req.params.id);
      res.status(200).json(book);
    } catch (e) {
      next(e);
    }
  }

  public async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = res.locals.jwtPayload;
      const book = await bookService.createBook(userId, req.body);
      res.status(201).json(book);
    } catch (e) {
      next(e);
    }
  }

  public async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, role } = res.locals.jwtPayload;
      const updated = await bookService.updateBook(
        req.params.id,
        userId,
        role,
        req.body
      );
      res.status(200).json(updated);
    } catch (e) {
      next(e);
    }
  }

  public async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, role } = res.locals.jwtPayload;
      await bookService.deleteBook(req.params.id, userId, role);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  }
}

export const bookController = new BookController();

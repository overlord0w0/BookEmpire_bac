import { RoleEnum } from "../constants/enums";
import { ApiError } from "../errors/api.error";
import { bookRepository } from "../repositories/book.repository";
import { IBook, IBookQuery, IExternalBookSuggestion } from "../types/book.type";
import { googleBooksService } from "./google-books.service";

class BookService {
  public async createBook(userId: string, dto: Partial<IBook>): Promise<IBook> {
    // Якщо користувач не передав обкладинку або короткий опис, пробуємо автоматично підтягнути з Google Books API
    if ((!dto.description || !dto.coverImage) && dto.title) {
      const suggestions = await googleBooksService.searchExternalBooks(
        `${dto.title} ${dto.author || ""}`
      );
      if (suggestions.length > 0) {
        const bestMatch = suggestions[0];
        if (!dto.description) dto.description = bestMatch.description;
        if (!dto.coverImage) dto.coverImage = bestMatch.coverImage;
        if (!dto.publishedYear) dto.publishedYear = bestMatch.publishedYear;
        if (!dto.pageCount) dto.pageCount = bestMatch.pageCount;
      }
    }

    return await bookRepository.create({
      ...dto,
      owner: userId as any,
    });
  }

  public async getAllBooks(query: IBookQuery) {
    return await bookRepository.getAll(query);
  }

  public async getBookById(bookId: string): Promise<IBook> {
    const book = await bookRepository.getById(bookId, true);
    if (!book) {
      throw ApiError.notFound("Книгу не знайдено");
    }
    return book;
  }

  public async updateBook(
    bookId: string,
    userId: string,
    userRole: RoleEnum,
    dto: Partial<IBook>
  ): Promise<IBook> {
    const book = await bookRepository.getById(bookId);
    if (!book) {
      throw ApiError.notFound("Книгу не знайдено");
    }

    const ownerId = (book.owner as any)._id
      ? (book.owner as any)._id.toString()
      : book.owner.toString();

    if (ownerId !== userId && userRole !== RoleEnum.ADMIN) {
      throw ApiError.forbidden("Ви можете редагувати лише власні оголошення");
    }

    const updated = await bookRepository.updateById(bookId, dto);
    return updated!;
  }

  public async deleteBook(
    bookId: string,
    userId: string,
    userRole: RoleEnum
  ): Promise<void> {
    const book = await bookRepository.getById(bookId);
    if (!book) {
      throw ApiError.notFound("Книгу не знайдено");
    }

    const ownerId = (book.owner as any)._id
      ? (book.owner as any)._id.toString()
      : book.owner.toString();

    if (ownerId !== userId && userRole !== RoleEnum.ADMIN) {
      throw ApiError.forbidden("Ви можете видаляти лише власні оголошення");
    }

    await bookRepository.deleteById(bookId);
  }

  /**
   * Повертає список до 5 книг з нашої бази даних ("Можливо ви шукаєте це...")
   * та до 5 книг із зовнішнього Google Books API (з описом, обкладинкою та автором)
   */
  public async getAutocompleteSuggestions(query: string): Promise<{
    localBooks: IBook[];
    externalBooks: IExternalBookSuggestion[];
  }> {
    const [localBooks, externalBooks] = await Promise.all([
      bookRepository.getSearchSuggestions(query),
      googleBooksService.searchExternalBooks(query),
    ]);

    return { localBooks, externalBooks };
  }
}

export const bookService = new BookService();

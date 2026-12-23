import { ApiError } from "../errors/api.error";
import { bookRepository } from "../repositories/book.repository";
import { reviewRepository } from "../repositories/review.repository";
import { userRepository } from "../repositories/user.repository";
import { IUser, IUserUpdateDTO } from "../types/user.type";

class UserService {
  public async getMe(userId: string): Promise<IUser> {
    const user = await userRepository.getById(userId);
    if (!user) {
      throw ApiError.notFound("Користувача не знайдено");
    }
    return user;
  }

  public async getPublicProfile(userId: string) {
    const user = await userRepository.getById(userId);
    if (!user) {
      throw ApiError.notFound("Користувача не знайдено");
    }

    const [booksResult, reviews] = await Promise.all([
      bookRepository.getAll({ ownerId: userId, limit: 50 }),
      reviewRepository.getByTargetUser(userId),
    ]);

    return {
      user,
      books: booksResult.data,
      reviews,
    };
  }

  public async updateProfile(userId: string, dto: IUserUpdateDTO): Promise<IUser> {
    const updated = await userRepository.updateById(userId, dto);
    if (!updated) {
      throw ApiError.notFound("Користувача не знайдено");
    }
    return updated;
  }

  public async toggleFavoriteBook(userId: string, bookId: string): Promise<IUser> {
    const book = await bookRepository.getById(bookId);
    if (!book) {
      throw ApiError.notFound("Книгу не знайдено");
    }

    const updated = await userRepository.toggleFavorite(userId, bookId);
    if (!updated) {
      throw ApiError.notFound("Користувача не знайдено");
    }
    return updated;
  }
}

export const userService = new UserService();

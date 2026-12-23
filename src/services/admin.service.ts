import { BookStatusEnum, RoleEnum } from "../constants/enums";
import { ApiError } from "../errors/api.error";
import { adminRepository } from "../repositories/admin.repository";

class AdminService {
  public async getStats() {
    return await adminRepository.getStats();
  }

  public async getAllUsers(search?: string) {
    return await adminRepository.getAllUsers(search);
  }

  public async updateUser(
    targetUserId: string,
    currentAdminId: string,
    dto: { role?: RoleEnum; isVerified?: boolean }
  ) {
    if (targetUserId === currentAdminId && dto.role === RoleEnum.USER) {
      throw ApiError.badRequest("Ви не можете зняти роль адміністратора з самого себе");
    }

    const updated = await adminRepository.updateUserAdmin(targetUserId, dto);
    if (!updated) {
      throw ApiError.notFound("Користувача не знайдено");
    }
    return updated;
  }

  public async deleteUser(targetUserId: string, currentAdminId: string) {
    if (targetUserId === currentAdminId) {
      throw ApiError.badRequest("Ви не можете видалити власний акаунт адміністратора");
    }
    await adminRepository.deleteUserCascade(targetUserId);
  }

  public async getAllBooks(search?: string) {
    return await adminRepository.getAllBooksAdmin(search);
  }

  public async updateBookStatus(bookId: string, status: BookStatusEnum) {
    if (!Object.values(BookStatusEnum).includes(status)) {
      throw ApiError.badRequest("Некоректний статус книги");
    }
    const updated = await adminRepository.updateBookStatus(bookId, status);
    if (!updated) {
      throw ApiError.notFound("Книгу не знайдено");
    }
    return updated;
  }

  public async deleteBook(bookId: string) {
    await adminRepository.deleteBook(bookId);
  }

  public async getAllReviews() {
    return await adminRepository.getAllReviews();
  }

  public async deleteReview(reviewId: string) {
    const deleted = await adminRepository.deleteReview(reviewId);
    if (!deleted) {
      throw ApiError.notFound("Відгук не знайдено");
    }
  }
}

export const adminService = new AdminService();

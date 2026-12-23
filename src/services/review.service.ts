import { ApiError } from "../errors/api.error";
import { reviewRepository } from "../repositories/review.repository";
import { userRepository } from "../repositories/user.repository";
import { IReview } from "../types/chat-review.type";

class ReviewService {
  public async createReview(
    authorId: string,
    dto: { targetUserId: string; rating: number; comment: string; bookId?: string }
  ): Promise<IReview> {
    if (authorId === dto.targetUserId) {
      throw ApiError.badRequest("Ви не можете залишити відгук самому собі");
    }

    const targetUser = await userRepository.getById(dto.targetUserId);
    if (!targetUser) {
      throw ApiError.notFound("Користувача, якому ви залишаєте відгук, не знайдено");
    }

    return await reviewRepository.create({
      author: authorId as any,
      targetUser: dto.targetUserId as any,
      book: dto.bookId ? (dto.bookId as any) : undefined,
      rating: dto.rating,
      comment: dto.comment,
    });
  }

  public async getUserReviews(targetUserId: string): Promise<IReview[]> {
    return await reviewRepository.getByTargetUser(targetUserId);
  }
}

export const reviewService = new ReviewService();

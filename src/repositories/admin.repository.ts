import { BookStatusEnum, RoleEnum } from "../constants/enums";
import { Book } from "../models/book.model";
import { Chat } from "../models/chat.model";
import { Review } from "../models/review.model";
import { Token } from "../models/token.model";
import { User } from "../models/user.model";
import { reviewRepository } from "./review.repository";

class AdminRepository {
  public async getStats() {
    const [
      totalUsers,
      verifiedUsers,
      totalBooks,
      activeBooks,
      totalReviews,
      totalChats,
      booksByCity,
      booksByGenre,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isVerified: true }),
      Book.countDocuments(),
      Book.countDocuments({ status: BookStatusEnum.ACTIVE }),
      Review.countDocuments(),
      Chat.countDocuments(),
      Book.aggregate([
        { $group: { _id: "$city", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      Book.aggregate([
        { $group: { _id: "$genre", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
    ]);

    return {
      totalUsers,
      verifiedUsers,
      totalBooks,
      activeBooks,
      totalReviews,
      totalChats,
      booksByCity,
      booksByGenre,
    };
  }

  public async getAllUsers(search?: string) {
    const filter: any = {};
    if (search && search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
        { city: { $regex: search.trim(), $options: "i" } },
      ];
    }
    return await User.find(filter).sort({ createdAt: -1 });
  }

  public async updateUserAdmin(
    userId: string,
    data: { role?: RoleEnum; isVerified?: boolean }
  ) {
    return await User.findByIdAndUpdate(userId, data, { new: true });
  }

  public async deleteUserCascade(userId: string) {
    await Promise.all([
      Book.deleteMany({ owner: userId }),
      Token.deleteMany({ _userId: userId }),
      Review.deleteMany({ $or: [{ author: userId }, { targetUser: userId }] }),
      User.findByIdAndDelete(userId),
    ]);
  }

  public async getAllBooksAdmin(search?: string) {
    const filter: any = {};
    if (search && search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: "i" } },
        { author: { $regex: search.trim(), $options: "i" } },
        { city: { $regex: search.trim(), $options: "i" } },
      ];
    }
    return await Book.find(filter)
      .populate("owner", "name email city rating")
      .sort({ createdAt: -1 });
  }

  public async updateBookStatus(bookId: string, status: BookStatusEnum) {
    return await Book.findByIdAndUpdate(bookId, { status }, { new: true }).populate(
      "owner",
      "name email city rating"
    );
  }

  public async deleteBook(bookId: string) {
    await Book.findByIdAndDelete(bookId);
  }

  public async getAllReviews() {
    return await Review.find()
      .populate("author", "name email")
      .populate("targetUser", "name email")
      .sort({ createdAt: -1 });
  }

  public async deleteReview(reviewId: string) {
    const review = await Review.findById(reviewId);
    if (!review) return null;
    const targetUserId = review.targetUser.toString();
    await Review.findByIdAndDelete(reviewId);
    await reviewRepository.recalculateUserRating(targetUserId);
    return review;
  }
}

export const adminRepository = new AdminRepository();

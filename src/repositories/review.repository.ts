import { Types } from "mongoose";
import { Review } from "../models/review.model";
import { User } from "../models/user.model";
import { IReview } from "../types/chat-review.type";

class ReviewRepository {
  public async create(data: Partial<IReview>): Promise<IReview> {
    const review = await Review.create(data);
    await this.recalculateUserRating(data.targetUser!.toString());
    return await review.populate("author", "name avatar city rating");
  }

  public async getByTargetUser(targetUserId: string): Promise<IReview[]> {
    return await Review.find({ targetUser: targetUserId })
      .populate("author", "name avatar city rating")
      .populate("book", "title coverImage")
      .sort({ createdAt: -1 });
  }

  public async findExisting(authorId: string, targetUserId: string): Promise<IReview | null> {
    return await Review.findOne({ author: authorId, targetUser: targetUserId });
  }

  public async recalculateUserRating(userId: string): Promise<void> {
    const stats = await Review.aggregate([
      { $match: { targetUser: new Types.ObjectId(userId) } },
      {
        $group: {
          _id: "$targetUser",
          avgRating: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await User.findByIdAndUpdate(userId, {
        rating: Math.round(stats[0].avgRating * 10) / 10,
        reviewsCount: stats[0].count,
      });
    } else {
      await User.findByIdAndUpdate(userId, {
        rating: 0,
        reviewsCount: 0,
      });
    }
  }
}

export const reviewRepository = new ReviewRepository();

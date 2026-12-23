import { User } from "../models/user.model";
import { IUser, IUserRegisterDTO, IUserUpdateDTO } from "../types/user.type";

class UserRepository {
  public async create(dto: IUserRegisterDTO & { verificationCode: string; verificationCodeExpires: Date }): Promise<IUser> {
    return await User.create(dto);
  }

  public async getByEmail(email: string, includeSecrets = false): Promise<IUser | null> {
    const query = User.findOne({ email: email.toLowerCase() });
    if (includeSecrets) {
      query.select("+password +verificationCode +verificationCodeExpires");
    }
    return await query.exec();
  }

  public async getById(id: string, includeSecrets = false): Promise<IUser | null> {
    const query = User.findById(id).populate("favoriteBooks");
    if (includeSecrets) {
      query.select("+password +verificationCode +verificationCodeExpires");
    }
    return await query.exec();
  }

  public async updateById(id: string, data: Partial<IUser> | IUserUpdateDTO): Promise<IUser | null> {
    return await User.findByIdAndUpdate(id, data, { new: true }).populate("favoriteBooks");
  }

  public async toggleFavorite(userId: string, bookId: string): Promise<IUser | null> {
    const user = await User.findById(userId);
    if (!user) return null;

    const index = user.favoriteBooks.findIndex((id) => id.toString() === bookId);
    if (index === -1) {
      user.favoriteBooks.push(bookId as any);
    } else {
      user.favoriteBooks.splice(index, 1);
    }
    await user.save();
    return await User.findById(userId).populate("favoriteBooks");
  }
}

export const userRepository = new UserRepository();

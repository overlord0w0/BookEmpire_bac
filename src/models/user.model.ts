import { model, Schema } from "mongoose";
import { RoleEnum } from "../constants/enums";
import { IUser } from "../types/user.type";

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    city: { type: String, required: true, trim: true },
    age: { type: Number, min: 10, max: 120, default: null },
    phone: { type: String, default: "" },
    avatar: { type: String, default: "" },
    bio: { type: String, default: "" },
    role: { type: String, enum: Object.values(RoleEnum), default: RoleEnum.USER },
    isVerified: { type: Boolean, default: false },
    verificationCode: { type: String, default: null, select: false },
    verificationCodeExpires: { type: Date, default: null, select: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    favoriteBooks: [{ type: Schema.Types.ObjectId, ref: "Book" }],
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const User = model<IUser>("User", userSchema);

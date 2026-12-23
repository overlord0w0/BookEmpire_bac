import { Types } from "mongoose";
import { RoleEnum } from "../constants/enums";

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  city: string;
  age?: number;
  phone?: string;
  avatar?: string;
  bio?: string;
  role: RoleEnum;
  isVerified: boolean;
  verificationCode?: string | null;
  verificationCodeExpires?: Date | null;
  rating: number;
  reviewsCount: number;
  favoriteBooks: Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}

export type IUserRegisterDTO = Pick<IUser, "name" | "email" | "password" | "city" | "phone" | "age">;
export type IUserLoginDTO = Pick<IUser, "email" | "password">;
export type IUserUpdateDTO = Partial<Pick<IUser, "name" | "city" | "age" | "phone" | "bio" | "avatar">>;

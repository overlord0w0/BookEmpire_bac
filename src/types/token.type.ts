import { Types } from "mongoose";
import { RoleEnum } from "../constants/enums";

export interface ITokenPayload {
  userId: string;
  role: RoleEnum;
}

export interface ITokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface IToken extends ITokenPair {
  _id: Types.ObjectId;
  _userId: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

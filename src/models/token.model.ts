import { model, Schema } from "mongoose";
import { IToken } from "../types/token.type";

const tokenSchema = new Schema<IToken>(
  {
    accessToken: { type: String, required: true },
    refreshToken: { type: String, required: true },
    _userId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Token = model<IToken>("Token", tokenSchema);

import { model, Schema } from "mongoose";
import {
  BookConditionEnum,
  BookGenreEnum,
  BookStatusEnum,
  ListingTypeEnum,
} from "../constants/enums";
import { IBook } from "../types/book.type";

const bookSchema = new Schema<IBook>(
  {
    title: { type: String, required: true, trim: true, index: true },
    author: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true },
    genre: {
      type: String,
      enum: Object.values(BookGenreEnum),
      default: BookGenreEnum.OTHER,
      index: true,
    },
    condition: {
      type: String,
      enum: Object.values(BookConditionEnum),
      required: true,
      index: true,
    },
    listingType: {
      type: String,
      enum: Object.values(ListingTypeEnum),
      required: true,
      index: true,
    },
    price: { type: Number, default: 0, min: 0, index: true },
    exchangePreferences: { type: String, default: "" },
    city: { type: String, required: true, trim: true, index: true },
    coverImage: { type: String, default: "" },
    isbn: { type: String, default: "" },
    pageCount: { type: Number, default: 0 },
    publishedYear: { type: String, default: "" },
    language: { type: String, default: "Українська" },
    format: { type: String, default: "Paper" },
    status: {
      type: String,
      enum: Object.values(BookStatusEnum),
      default: BookStatusEnum.ACTIVE,
    },
    viewsCount: { type: Number, default: 0 },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Book = model<IBook>("Book", bookSchema);

import { Types } from "mongoose";
import {
  BookConditionEnum,
  BookGenreEnum,
  BookStatusEnum,
  ListingTypeEnum,
} from "../constants/enums";

export interface IBook {
  _id: Types.ObjectId;
  title: string;
  author: string;
  description: string;
  genre: BookGenreEnum;
  condition: BookConditionEnum;
  listingType: ListingTypeEnum;
  price: number; // 0 якщо тільки на обмін
  exchangePreferences?: string; // На що саме юзер хоче обміняти книгу
  city: string;
  coverImage: string;
  isbn?: string;
  pageCount?: number;
  publishedYear?: string;
  language: string;
  format?: string;
  status: BookStatusEnum;
  viewsCount: number;
  owner: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IBookQuery {
  search?: string;
  genre?: BookGenreEnum | string;
  city?: string;
  author?: string;
  condition?: BookConditionEnum | string;
  listingType?: ListingTypeEnum | string;
  language?: string;
  format?: string;
  minPrice?: number;
  maxPrice?: number;
  status?: BookStatusEnum;
  ownerId?: string;
  sortBy?: "newest" | "price_asc" | "price_desc" | "popular";
  page?: number;
  limit?: number;
}

export interface IExternalBookSuggestion {
  googleBookId: string;
  title: string;
  author: string;
  description: string;
  coverImage: string;
  publishedYear: string;
  pageCount?: number;
  isbn?: string;
  categories?: string[];
  suggestedGenre?: string;
}

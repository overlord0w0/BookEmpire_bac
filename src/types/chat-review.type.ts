import { Types } from "mongoose";

export interface IReview {
  _id: Types.ObjectId;
  author: Types.ObjectId;      // Хто залишив відгук
  targetUser: Types.ObjectId;  // Кому залишили відгук
  book?: Types.ObjectId;       // Що за книга (опціонально)
  rating: number;              // 1 - 5
  comment: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IChat {
  _id: Types.ObjectId;
  participants: Types.ObjectId[]; // 2 користувачі
  book?: Types.ObjectId;          // Книга, щодо якої почали діалог
  lastMessage?: string;
  lastMessageAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IMessage {
  _id: Types.ObjectId;
  chatId: Types.ObjectId;
  sender: Types.ObjectId;
  text: string;
  offeredBook?: Types.ObjectId; // Якщо користувач пропонує конкретну свою книгу на обмін прямо в чаті!
  isRead: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

import { model, Schema } from "mongoose";
import { IChat, IMessage } from "../types/chat-review.type";

const chatSchema = new Schema<IChat>(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    book: { type: Schema.Types.ObjectId, ref: "Book" },
    lastMessage: { type: String, default: "" },
    lastMessageAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const messageSchema = new Schema<IMessage>(
  {
    chatId: { type: Schema.Types.ObjectId, ref: "Chat", required: true, index: true },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true },
    offeredBook: { type: Schema.Types.ObjectId, ref: "Book" },
    isRead: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Chat = model<IChat>("Chat", chatSchema);
export const Message = model<IMessage>("Message", messageSchema);

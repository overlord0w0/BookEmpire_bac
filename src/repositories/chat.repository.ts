import { Chat, Message } from "../models/chat.model";
import { IChat, IMessage } from "../types/chat-review.type";

class ChatRepository {
  public async findOrCreateChat(
    user1Id: string,
    user2Id: string,
    bookId?: string
  ): Promise<IChat> {
    const filter: any = {
      participants: { $all: [user1Id, user2Id] },
    };
    if (bookId) {
      filter.book = bookId;
    }

    let chat = await Chat.findOne(filter)
      .populate("participants", "name avatar city rating")
      .populate("book", "title author coverImage price listingType");

    if (!chat) {
      chat = await Chat.create({
        participants: [user1Id, user2Id],
        book: bookId || undefined,
      });
      chat = await chat.populate("participants", "name avatar city rating");
      if (bookId) {
        chat = await chat.populate("book", "title author coverImage price listingType");
      }
    }

    return chat;
  }

  public async getUserChats(userId: string): Promise<IChat[]> {
    return await Chat.find({ participants: userId })
      .populate("participants", "name avatar city rating")
      .populate("book", "title author coverImage price listingType")
      .sort({ lastMessageAt: -1 });
  }

  public async getChatById(chatId: string): Promise<IChat | null> {
    return await Chat.findById(chatId)
      .populate("participants", "name avatar city rating")
      .populate("book", "title author coverImage price listingType");
  }

  public async createMessage(data: {
    chatId: string;
    sender: string;
    text: string;
    offeredBook?: string;
  }): Promise<IMessage> {
    const message = await Message.create(data);

    await Chat.findByIdAndUpdate(data.chatId, {
      lastMessage: data.text,
      lastMessageAt: new Date(),
    });

    return await (
      await message.populate("sender", "name avatar")
    ).populate("offeredBook", "title author coverImage price condition");
  }

  public async getChatMessages(chatId: string): Promise<IMessage[]> {
    return await Message.find({ chatId })
      .populate("sender", "name avatar")
      .populate("offeredBook", "title author coverImage price condition")
      .sort({ createdAt: 1 });
  }
}

export const chatRepository = new ChatRepository();

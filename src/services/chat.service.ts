import { ApiError } from "../errors/api.error";
import { chatRepository } from "../repositories/chat.repository";
import { IChat, IMessage } from "../types/chat-review.type";

class ChatService {
  public async startOrGetChat(
    currentUserId: string,
    recipientId: string,
    bookId?: string
  ): Promise<IChat> {
    if (currentUserId === recipientId) {
      throw ApiError.badRequest("Не можна створити чат із самим собою");
    }
    return await chatRepository.findOrCreateChat(currentUserId, recipientId, bookId);
  }

  public async getMyChats(userId: string): Promise<IChat[]> {
    return await chatRepository.getUserChats(userId);
  }

  public async getChatMessages(chatId: string, userId: string): Promise<IMessage[]> {
    const chat = await chatRepository.getChatById(chatId);
    if (!chat) {
      throw ApiError.notFound("Чат не знайдено");
    }

    const isParticipant = chat.participants.some(
      (p: any) => (p._id ? p._id.toString() : p.toString()) === userId
    );
    if (!isParticipant) {
      throw ApiError.forbidden("Ви не є учасником цього чату");
    }

    return await chatRepository.getChatMessages(chatId);
  }

  public async sendMessage(
    chatId: string,
    senderId: string,
    text: string,
    offeredBook?: string
  ): Promise<IMessage> {
    const chat = await chatRepository.getChatById(chatId);
    if (!chat) {
      throw ApiError.notFound("Чат не знайдено");
    }

    const isParticipant = chat.participants.some(
      (p: any) => (p._id ? p._id.toString() : p.toString()) === senderId
    );
    if (!isParticipant) {
      throw ApiError.forbidden("Ви не є учасником цього чату");
    }

    return await chatRepository.createMessage({
      chatId,
      sender: senderId,
      text,
      offeredBook,
    });
  }
}

export const chatService = new ChatService();

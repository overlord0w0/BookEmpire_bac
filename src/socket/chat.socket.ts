import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import { config } from "../configs/config";
import { chatService } from "../services/chat.service";
import { tokenService } from "../services/token.service";

export const initSocketServer = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: config.CORS_ORIGINS,
      credentials: true,
    },
  });

  io.use((socket: Socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split("Bearer ")[1];

      if (!token) {
        return next(new Error("Токен не надано для Socket-з'єднання"));
      }

      const payload = tokenService.verifyToken(token, "access");
      (socket as any).userId = payload.userId;
      next();
    } catch (e) {
      next(new Error("Недійсний токен для Socket-з'єднання"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const userId = (socket as any).userId;
    socket.join(`user:${userId}`);

    socket.on("join_chat", (chatId: string) => {
      socket.join(`chat:${chatId}`);
    });

    socket.on(
      "send_message",
      async (payload: { chatId: string; text: string; offeredBook?: string }) => {
        try {
          const message = await chatService.sendMessage(
            payload.chatId,
            userId,
            payload.text,
            payload.offeredBook
          );
          io.to(`chat:${payload.chatId}`).emit("new_message", message);
        } catch (error: any) {
          socket.emit("chat_error", { message: error.message });
        }
      }
    );

    socket.on("disconnect", () => {});
  });

  return io;
};

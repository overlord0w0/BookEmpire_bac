import { Router } from "express";
import { adminController } from "../controllers/admin.controller";
import { authController } from "../controllers/auth.controller";
import { bookController } from "../controllers/book.controller";
import { chatController, reviewController } from "../controllers/chat-review.controller";
import { userController } from "../controllers/user.controller";
import { authMiddleware, commonMiddleware } from "../middlewares/middlewares";
import { AuthValidator, BookValidator, ReviewValidator } from "../validators/validators";

const authRouter = Router();
authRouter.post(
  "/register",
  commonMiddleware.isBodyValid(AuthValidator.register),
  authController.register
);
authRouter.post(
  "/verify-email",
  commonMiddleware.isBodyValid(AuthValidator.verifyEmail),
  authController.verifyEmail
);
authRouter.post("/resend-code", authController.resendCode);
authRouter.post(
  "/login",
  commonMiddleware.isBodyValid(AuthValidator.login),
  authController.login
);
authRouter.post("/refresh", authController.refresh);
authRouter.post("/logout", authMiddleware.checkAccessToken, authController.logout);

const userRouter = Router();
userRouter.get("/me", authMiddleware.checkAccessToken, userController.getMe);
userRouter.patch("/me", authMiddleware.checkAccessToken, userController.updateProfile);
userRouter.post(
  "/favorites/:bookId",
  authMiddleware.checkAccessToken,
  commonMiddleware.isIdValid("bookId"),
  userController.toggleFavorite
);
userRouter.get(
  "/:id/profile",
  commonMiddleware.isIdValid("id"),
  userController.getPublicProfile
);

const bookRouter = Router();
bookRouter.get("/constants", bookController.getConstants);
bookRouter.get("/suggestions", bookController.getSuggestions);
bookRouter.get("/external-search", bookController.searchExternalBooks);
bookRouter.get("/", bookController.getAll);
bookRouter.get("/:id", commonMiddleware.isIdValid("id"), bookController.getById);
bookRouter.post(
  "/",
  authMiddleware.checkAccessToken,
  commonMiddleware.isBodyValid(BookValidator.create),
  bookController.create
);
bookRouter.patch(
  "/:id",
  authMiddleware.checkAccessToken,
  commonMiddleware.isIdValid("id"),
  commonMiddleware.isBodyValid(BookValidator.update),
  bookController.update
);
bookRouter.delete(
  "/:id",
  authMiddleware.checkAccessToken,
  commonMiddleware.isIdValid("id"),
  bookController.delete
);

const reviewRouter = Router();
reviewRouter.get(
  "/user/:userId",
  commonMiddleware.isIdValid("userId"),
  reviewController.getByUser
);
reviewRouter.post(
  "/",
  authMiddleware.checkAccessToken,
  commonMiddleware.isBodyValid(ReviewValidator.create),
  reviewController.create
);

const chatRouter = Router();
chatRouter.get("/", authMiddleware.checkAccessToken, chatController.getMyChats);
chatRouter.post("/", authMiddleware.checkAccessToken, chatController.startOrGetChat);
chatRouter.get(
  "/:chatId/messages",
  authMiddleware.checkAccessToken,
  commonMiddleware.isIdValid("chatId"),
  chatController.getMessages
);
chatRouter.post(
  "/:chatId/messages",
  authMiddleware.checkAccessToken,
  commonMiddleware.isIdValid("chatId"),
  chatController.sendMessage
);

const adminRouter = Router();
adminRouter.use(authMiddleware.checkAccessToken, authMiddleware.checkAdminRole);
adminRouter.get("/stats", adminController.getStats);
adminRouter.get("/users", adminController.getUsers);
adminRouter.patch(
  "/users/:id",
  commonMiddleware.isIdValid("id"),
  adminController.updateUser
);
adminRouter.delete(
  "/users/:id",
  commonMiddleware.isIdValid("id"),
  adminController.deleteUser
);
adminRouter.get("/books", adminController.getBooks);
adminRouter.patch(
  "/books/:id/status",
  commonMiddleware.isIdValid("id"),
  adminController.updateBookStatus
);
adminRouter.delete(
  "/books/:id",
  commonMiddleware.isIdValid("id"),
  adminController.deleteBook
);
adminRouter.get("/reviews", adminController.getReviews);
adminRouter.delete(
  "/reviews/:id",
  commonMiddleware.isIdValid("id"),
  adminController.deleteReview
);

export const apiRouter = Router();
apiRouter.use("/auth", authRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/books", bookRouter);
apiRouter.use("/reviews", reviewRouter);
apiRouter.use("/chats", chatRouter);
apiRouter.use("/admin", adminRouter);

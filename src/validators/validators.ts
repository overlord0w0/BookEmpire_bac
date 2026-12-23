import Joi from "joi";
import {
  BookConditionEnum,
  BookGenreEnum,
  BookStatusEnum,
  ListingTypeEnum,
} from "../constants/enums";

export class AuthValidator {
  public static register = Joi.object({
    name: Joi.string().min(2).max(50).trim().required().messages({
      "string.empty": "Ім'я є обов'язковим",
      "string.min": "Ім'я має містити щонайменше 2 символи",
    }),
    email: Joi.string().email().lowercase().trim().required().messages({
      "string.email": "Введіть коректний email",
      "string.empty": "Email є обов'язковим",
    }),
    password: Joi.string().min(6).max(32).required().messages({
      "string.min": "Пароль має містити щонайменше 6 символів",
    }),
    city: Joi.string().min(2).max(50).trim().required().messages({
      "string.empty": "Вкажіть ваше місто для обміну книгами",
    }),
    age: Joi.number().integer().min(10).max(120).optional().allow(null, ""),
    phone: Joi.string().allow("").optional(),
  });

  public static verifyEmail = Joi.object({
    email: Joi.string().email().required(),
    code: Joi.string()
      .length(4)
      .pattern(/^[0-9]{4}$/)
      .required()
      .messages({
        "string.length": "Код має складатися рівно з 4 цифр",
        "string.pattern.base": "Код має містити лише цифри",
      }),
  });

  public static login = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  });
}

export class BookValidator {
  public static create = Joi.object({
    title: Joi.string().min(1).max(150).trim().required(),
    author: Joi.string().min(2).max(100).trim().required(),
    description: Joi.string().min(5).max(3000).required(),
    genre: Joi.string()
      .valid(...Object.values(BookGenreEnum))
      .required(),
    condition: Joi.string()
      .valid(...Object.values(BookConditionEnum))
      .required(),
    listingType: Joi.string()
      .valid(...Object.values(ListingTypeEnum))
      .required(),
    price: Joi.number().min(0).default(0),
    exchangePreferences: Joi.string().allow("").max(500).optional(),
    city: Joi.string().min(2).max(60).trim().required(),
    coverImage: Joi.string().allow("").optional(),
    isbn: Joi.string().allow("").optional(),
    pageCount: Joi.number().min(0).optional(),
    publishedYear: Joi.string().allow("").optional(),
    language: Joi.string().default("Українська").optional(),
    format: Joi.string().allow("").default("Paper").optional(),
  });

  public static update = Joi.object({
    title: Joi.string().min(1).max(150).trim().optional(),
    author: Joi.string().min(2).max(100).trim().optional(),
    description: Joi.string().min(5).max(3000).optional(),
    genre: Joi.string()
      .valid(...Object.values(BookGenreEnum))
      .optional(),
    condition: Joi.string()
      .valid(...Object.values(BookConditionEnum))
      .optional(),
    listingType: Joi.string()
      .valid(...Object.values(ListingTypeEnum))
      .optional(),
    price: Joi.number().min(0).optional(),
    exchangePreferences: Joi.string().allow("").max(500).optional(),
    city: Joi.string().min(2).max(60).trim().optional(),
    coverImage: Joi.string().allow("").optional(),
    language: Joi.string().allow("").optional(),
    format: Joi.string().allow("").optional(),
    status: Joi.string()
      .valid(...Object.values(BookStatusEnum))
      .optional(),
  });
}

export class ReviewValidator {
  public static create = Joi.object({
    targetUserId: Joi.string().required(),
    bookId: Joi.string().allow("").optional(),
    rating: Joi.number().min(1).max(5).required(),
    comment: Joi.string().min(3).max(1000).trim().required(),
  });
}

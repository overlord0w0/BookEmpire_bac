import { FilterQuery } from "mongoose";
import { BookStatusEnum } from "../constants/enums";
import { Book } from "../models/book.model";
import { IBook, IBookQuery } from "../types/book.type";

class BookRepository {
  public async create(data: Partial<IBook>): Promise<IBook> {
    const book = await Book.create(data);
    return await book.populate("owner", "name email city avatar rating reviewsCount phone");
  }

  public async getAll(query: IBookQuery): Promise<{
    data: IBook[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const {
      search,
      genre,
      city,
      author,
      condition,
      listingType,
      language,
      format,
      minPrice,
      maxPrice,
      status = BookStatusEnum.ACTIVE,
      ownerId,
      sortBy = "newest",
      page = 1,
      limit = 12,
    } = query;

    const filter: FilterQuery<IBook> = {};

    if (status) {
      filter.status = status;
    }

    if (ownerId) {
      filter.owner = ownerId;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (genre) {
      filter.genre = genre;
    }

    if (city) {
      filter.city = { $regex: city, $options: "i" };
    }

    if (author) {
      filter.author = { $regex: author, $options: "i" };
    }

    if (condition) {
      filter.condition = condition;
    }

    if (listingType) {
      filter.listingType = listingType;
    }

    if (language) {
      filter.language = { $regex: language, $options: "i" };
    }

    if (format) {
      filter.format = { $regex: format, $options: "i" };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
    }

    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    if (sortBy === "price_asc") sortOption = { price: 1 };
    if (sortBy === "price_desc") sortOption = { price: -1 };
    if (sortBy === "popular") sortOption = { viewsCount: -1 };

    const skip = (Number(page) - 1) * Number(limit);

    const [data, total] = await Promise.all([
      Book.find(filter)
        .populate("owner", "name email city avatar rating reviewsCount phone")
        .sort(sortOption)
        .skip(skip)
        .limit(Number(limit)),
      Book.countDocuments(filter),
    ]);

    return {
      data,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)) || 1,
    };
  }

  // Повертає до 5 книг з НАШОЇ бази даних для живого автодоповнення в пошуку ("Можливо, ви шукаєте це...")
  public async getSearchSuggestions(searchQuery: string): Promise<IBook[]> {
    if (!searchQuery || searchQuery.trim().length < 2) return [];
    return await Book.find({
      status: BookStatusEnum.ACTIVE,
      $or: [
        { title: { $regex: searchQuery.trim(), $options: "i" } },
        { author: { $regex: searchQuery.trim(), $options: "i" } },
      ],
    })
      .select("title author coverImage price city listingType genre condition")
      .limit(5);
  }

  public async getById(id: string, incrementView = false): Promise<IBook | null> {
    if (incrementView) {
      return await Book.findByIdAndUpdate(
        id,
        { $inc: { viewsCount: 1 } },
        { new: true }
      ).populate("owner", "name email city avatar rating reviewsCount phone createdAt");
    }
    return await Book.findById(id).populate(
      "owner",
      "name email city avatar rating reviewsCount phone createdAt"
    );
  }

  public async updateById(id: string, data: Partial<IBook>): Promise<IBook | null> {
    return await Book.findByIdAndUpdate(id, data, { new: true }).populate(
      "owner",
      "name email city avatar rating reviewsCount phone"
    );
  }

  public async deleteById(id: string): Promise<void> {
    await Book.findByIdAndDelete(id);
  }
}

export const bookRepository = new BookRepository();

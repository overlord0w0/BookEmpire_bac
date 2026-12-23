import {
  BookConditionEnum,
  BookGenreEnum,
  ListingTypeEnum,
  RoleEnum,
} from "./constants/enums";
import { Book } from "./models/book.model";
import { Review } from "./models/review.model";
import { User } from "./models/user.model";
import { passwordService } from "./services/password.service";

export const ensureAdminAccount = async () => {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@bookempire.ua").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "AdminBookEmpire2026!";

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await passwordService.hashPassword(adminPassword);
    await User.create({
      name: "Адміністратор BookEmpire",
      email: adminEmail,
      password: hashedPassword,
      city: "Київ",
      phone: "+3808764322",
      bio: "Головний адміністратор платформи обміну та продажу книг BookEmpire.",
      role: RoleEnum.ADMIN,
      isVerified: true,
      rating: 5.0,
      reviewsCount: 0,
    });
    console.log(`🛡️ Акаунт адміністратора створено (${adminEmail})`);
  } else if (existingAdmin.role !== RoleEnum.ADMIN || !existingAdmin.isVerified) {
    existingAdmin.role = RoleEnum.ADMIN;
    existingAdmin.isVerified = true;
    await existingAdmin.save();
  }
};

export const seedInitialDataIfEmpty = async () => {
  const booksCount = await Book.countDocuments();
  if (booksCount > 0) return;

  console.log("🌱 База даних порожня. Заповнюємо демонстраційними книгами та користувачами...");

  const defaultPassword = await passwordService.hashPassword("password123");

  const [oleksandr, anna, maksym] = await User.create([
    {
      name: "Олександр Коваль",
      email: "alex@bookempire.ua",
      password: defaultPassword,
      city: "Київ",
      phone: "+380671112233",
      bio: "Обожнюю наукову фантастику, фентезі та історичні романи. Завжди радий обміну в Києві або Новою Поштою!",
      role: RoleEnum.USER,
      isVerified: true,
      rating: 4.9,
      reviewsCount: 2,
    },
    {
      name: "Анна Мельник",
      email: "anna@bookempire.ua",
      password: defaultPassword,
      city: "Львів",
      phone: "+380934445566",
      bio: "Колекціоную сучасну українську літературу, психологію та детективи.",
      role: RoleEnum.USER,
      isVerified: true,
      rating: 5.0,
      reviewsCount: 1,
    },
    {
      name: "Максим Бондаренко",
      email: "maksym@bookempire.ua",
      password: defaultPassword,
      city: "Одеса",
      phone: "+380507778899",
      bio: "IT-спеціаліст, читаю нон-фікшн, бізнес-літературу та класику.",
      role: RoleEnum.USER,
      isVerified: true,
      rating: 4.8,
      reviewsCount: 1,
    },
  ]);

  await Book.create([
    {
      title: "Дюна",
      author: "Френк Герберт",
      description:
        "Культовий науково-фантастичний роман про піщану планету Арракіс, боротьбу великих Домів за прянощі та становлення Пола Атріда.",
      genre: BookGenreEnum.FANTASY,
      condition: BookConditionEnum.LIKE_NEW,
      listingType: ListingTypeEnum.BOTH,
      price: 380,
      exchangePreferences: "Обміняю на книги Стівена Кінга або Айзека Азімова",
      city: "Київ",
      coverImage: "https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg",
      publishedYear: "2021",
      pageCount: 656,
      language: "Українська",
      owner: oleksandr._id,
    },
    {
      title: "Тигролови",
      author: "Іван Багряний",
      description:
        "Пригодницький роман про незламність духу Григорія Многогрішного у тайзі Далекого Сходу. Сміливі завжди мають щастя!",
      genre: BookGenreEnum.FICTION,
      condition: BookConditionEnum.NEW,
      listingType: ListingTypeEnum.EXCHANGE,
      price: 0,
      exchangePreferences: "Будь-яка українська класика (Підмогильний, Хвильовий, Домонтович)",
      city: "Львів",
      coverImage: "https://covers.openlibrary.org/b/id/10521270-L.jpg",
      publishedYear: "2023",
      pageCount: 304,
      language: "Українська",
      owner: anna._id,
    },
    {
      title: "Атомні звички",
      author: "Джеймс Клір",
      description:
        "Легкий і перевірений спосіб набути корисних звичок і позбутися шкідливих. Бестселер із саморозвитку та продуктивності.",
      genre: BookGenreEnum.PSYCHOLOGY,
      condition: BookConditionEnum.GOOD,
      listingType: ListingTypeEnum.SALE,
      price: 250,
      exchangePreferences: "",
      city: "Одеса",
      coverImage: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
      publishedYear: "2022",
      pageCount: 320,
      language: "Українська",
      owner: maksym._id,
    },
    {
      title: "Чистий код (Clean Code)",
      author: "Роберт Мартін",
      description:
        "Настільна книга кожного розробника ПЗ про те, як писати підтримуваний, зрозумілий і масштабований код.",
      genre: BookGenreEnum.SCIENCE,
      condition: BookConditionEnum.LIKE_NEW,
      listingType: ListingTypeEnum.BOTH,
      price: 520,
      exchangePreferences: "Обміняю на книги з архітектури ПЗ, TypeScript або Node.js",
      city: "Київ",
      coverImage: "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
      publishedYear: "2020",
      pageCount: 464,
      language: "Українська",
      owner: oleksandr._id,
    },
    {
      title: "Я бачу, вас цікавить пітьма",
      author: "Ілларіон Павлюк",
      description:
        "Атмосферний психологічний трилер і містичний детектив про кримінального психолога Андрія Гайстера у селищі Буськів Сад.",
      genre: BookGenreEnum.DETECTIVE,
      condition: BookConditionEnum.NEW,
      listingType: ListingTypeEnum.BOTH,
      price: 420,
      exchangePreferences: "Танці з кістками або Білий попіл",
      city: "Львів",
      coverImage: "https://covers.openlibrary.org/b/id/12648655-L.jpg",
      publishedYear: "2023",
      pageCount: 664,
      language: "Українська",
      owner: anna._id,
    },
    {
      title: "1984",
      author: "Джордж Орвелл",
      description:
        "Класична антиутопія про тоталітарний світ Старшого Брата, де навіть думка є злочином.",
      genre: BookGenreEnum.FICTION,
      condition: BookConditionEnum.GOOD,
      listingType: ListingTypeEnum.EXCHANGE,
      price: 0,
      exchangePreferences: "Обміняю на 'Прекрасний новий світ' Гакслі або '451° за Фаренгейтом'",
      city: "Харків",
      coverImage: "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
      publishedYear: "2021",
      pageCount: 328,
      language: "Українська",
      owner: maksym._id,
    },
  ]);

  await Review.create([
    {
      author: anna._id,
      targetUser: oleksandr._id,
      rating: 5,
      comment: "Обмінялися книгами у Києві, книга в ідеальному стані, дуже приємний продавець!",
    },
    {
      author: maksym._id,
      targetUser: oleksandr._id,
      rating: 5,
      comment: "Швидко домовилися в чаті, рекомендую до співпраці!",
    },
    {
      author: oleksandr._id,
      targetUser: anna._id,
      rating: 5,
      comment: "Анна надійно запакувала книгу, все чудово!",
    },
  ]);

  console.log("✅ Демонстраційні дані успішно додано! (Логін для тесту: alex@bookempire.ua / password123)");
};

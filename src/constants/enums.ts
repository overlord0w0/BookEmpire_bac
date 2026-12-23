export enum RoleEnum {
  USER = "user",
  ADMIN = "admin",
}

export enum BookGenreEnum {
  FICTION = "Художня література",
  FANTASY = "Фентезі та фантастика",
  DETECTIVE = "Детектив та трилер",
  ROMANCE = "Романтика",
  PSYCHOLOGY = "Психологія та саморозвиток",
  BUSINESS = "Бізнес та економіка",
  SCIENCE = "Наука та IT",
  HISTORY = "Історія та біографії",
  CHILDREN = "Дитяча література",
  COMICS = "Комікси та манга",
  OTHER = "Інше",
}

export enum BookConditionEnum {
  NEW = "Нова",
  LIKE_NEW = "Як нова",
  GOOD = "Хороший стан",
  FAIR = "Задовільний (є потертості)",
}

export enum ListingTypeEnum {
  SALE = "sale",         // Тільки продаж
  EXCHANGE = "exchange", // Тільки обмін
  BOTH = "both",         // І продаж, і обмін
}

export enum BookStatusEnum {
  ACTIVE = "active",
  RESERVED = "reserved",
  COMPLETED = "completed", // Продано або обміняно
}

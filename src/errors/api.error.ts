export class ApiError extends Error {
  public status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }

  public static badRequest(message: string): ApiError {
    return new ApiError(message, 400);
  }

  public static unauthorized(message: string = "Не авторизовано"): ApiError {
    return new ApiError(message, 401);
  }

  public static forbidden(message: string = "Доступ заборонено"): ApiError {
    return new ApiError(message, 403);
  }

  public static notFound(message: string = "Ресурс не знайдено"): ApiError {
    return new ApiError(message, 404);
  }

  public static conflict(message: string): ApiError {
    return new ApiError(message, 409);
  }
}

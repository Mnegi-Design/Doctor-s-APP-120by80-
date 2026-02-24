// Base class for all request-related errors
export class RequestError extends Error {
  constructor(message: string, public errorCode?: string, public data?: any) {
    super(message);
    this.name = "RequestError";
    this.errorCode = errorCode;
    this.data = data;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

// For HTTP response errors
export class ApiError extends RequestError {
  constructor(
    message: string,
    public statusCode: number,
    errorCode?: string,
    data?: any
  ) {
    super(message, errorCode, data);
    this.name = "ApiError";
    this.statusCode = statusCode;
  }
}

// For network/connectivity errors
export class NetworkError extends RequestError {
  constructor(message = "Network Error", errorCode?: string, data?: any) {
    super(message, errorCode, data);
    this.name = "NetworkError";
  }
}

// Specific HTTP error classes
class BadRequestError extends ApiError {
  constructor(message = "Bad Request", errorCode?: string, data?: any) {
    super(message, 400, errorCode, data);
    this.name = "BadRequestError";
  }
}

class UnauthorizedError extends ApiError {
  constructor(message = "Unauthorized", errorCode?: string, data?: any) {
    super(message, 401, errorCode, data);
    this.name = "UnauthorizedError";
  }
}

class ForbiddenError extends ApiError {
  constructor(message = "Forbidden", errorCode?: string, data?: any) {
    super(message, 403, errorCode, data);
    this.name = "ForbiddenError";
  }
}

class NotFoundError extends ApiError {
  constructor(message = "Not Found", errorCode?: string, data?: any) {
    super(message, 404, errorCode, data);
    this.name = "NotFoundError";
  }
}

class ConflictError extends ApiError {
  constructor(message = "Conflict", errorCode?: string, data?: any) {
    super(message, 409, errorCode, data);
    this.name = "ConflictError";
  }
}

class ServerError extends ApiError {
  constructor(
    message = "Internal Server Error",
    errorCode?: string,
    data?: any
  ) {
    super(message, 500, errorCode, data);
    this.name = "ServerError";
  }
}

class TimeoutError extends ApiError {
  constructor(message = "Request Timeout", errorCode?: string, data?: any) {
    super(message, 408, errorCode, data);
    this.name = "TimeoutError";
  }
}

// Custom error for handling validation errors
class ValidationError extends ApiError {
  errors: Record<string, string[]>;

  constructor(
    message = "Validation Error",
    errors: Record<string, string[]> = {},
    errorCode?: string
  ) {
    super(message, 422, errorCode, { errors });
    this.name = "ValidationError";
    this.errors = errors;
  }
}

// Create appropriate error based on status code
function createErrorFromStatus(
  statusCode: number,
  errorMessage: string,
  errorCode?: string,
  errorData?: any
): ApiError {
  switch (statusCode) {
    case 400:
      return new BadRequestError(errorMessage, errorCode, errorData);
    case 401:
      return new UnauthorizedError(errorMessage, errorCode, errorData);
    case 403:
      return new ForbiddenError(errorMessage, errorCode, errorData);
    case 404:
      return new NotFoundError(errorMessage, errorCode, errorData);
    case 409:
      return new ConflictError(errorMessage, errorCode, errorData);
    case 422:
      if (errorData && typeof errorData === "object") {
        return new ValidationError(errorMessage, errorData, errorCode);
      }
      return new ApiError(errorMessage, 422, errorCode, errorData);
    case 408:
      return new TimeoutError(errorMessage, errorCode, errorData);
    case 500:
    case 502:
    case 503:
    case 504:
      return new ServerError(errorMessage, errorCode, errorData);
    default:
      return new ApiError(errorMessage, statusCode, errorCode, errorData);
  }
}

export const errors = {
  RequestError,
  ApiError,
  NetworkError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ServerError,
  TimeoutError,
  ValidationError,
  createErrorFromStatus,
};

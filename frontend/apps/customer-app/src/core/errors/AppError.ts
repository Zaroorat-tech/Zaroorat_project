export class AppError extends Error {
  public code: string;
  public details?: any;

  constructor(message: string, code = 'APP_ERROR', details?: any) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

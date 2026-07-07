import { AppError } from './AppError';

export class NetworkError extends AppError {
  public statusCode?: number;

  constructor(message: string, statusCode?: number, details?: any) {
    super(message, 'NETWORK_ERROR', details);
    this.name = 'NetworkError';
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

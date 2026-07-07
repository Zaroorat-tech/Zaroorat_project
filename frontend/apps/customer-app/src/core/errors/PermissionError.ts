import { AppError } from './AppError';

export class PermissionError extends AppError {
  public permissionType: string;

  constructor(message: string, permissionType: string) {
    super(message, 'PERMISSION_ERROR', { permissionType });
    this.name = 'PermissionError';
    this.permissionType = permissionType;
    Object.setPrototypeOf(this, PermissionError.prototype);
  }
}

import { User } from './user';

export type AuthSession = {
  token: string;
  user?: User;
  isFirstLogin?: boolean;
};

export type AuthState = {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
};

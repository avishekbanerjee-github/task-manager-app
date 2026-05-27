export type AuthUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
};

export type AuthState = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  isLoading: boolean;
  error: string | null;
};

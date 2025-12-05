export interface IBlacklistedToken {
  _id: string;
  token: string;
  userId: string;
  blacklistedAt: Date;
  expiresAt: Date;
}

export interface TokenPayload {
  userId: string;
  email: string;
  authProvider: 'email' | 'google' | 'facebook' | 'admin';
  role?: string;
  permissions?: string[];
  iat?: number;
  exp?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

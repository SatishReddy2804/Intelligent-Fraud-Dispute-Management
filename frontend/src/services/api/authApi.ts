import { apiRequest } from './client';
import { SessionUser } from '@/types/api';

export const authApi = {
  login: (username: string, password: string) =>
    apiRequest<{ token: string; expiresAt: number; user: SessionUser }>('/api/auth/login', {
      method: 'POST',
      body: { username, password },
      skipAuthRedirect: true,
    }),

  session: () =>
    apiRequest<{ user: SessionUser; expiresAt: number }>('/api/auth/session', {
      skipAuthRedirect: true,
    }),

  logout: () =>
    apiRequest<{ loggedOut: boolean }>('/api/auth/logout', {
      method: 'POST',
      skipAuthRedirect: true,
    }),
};

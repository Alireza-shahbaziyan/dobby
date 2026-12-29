import { apiClient, type ApiClient } from '../../lib/api/client';
import { API_ENDPOINTS } from '../../lib/api/endpoints';
import { adminSchema, type Admin, type LoginCredentials } from './auth.types';

export interface AuthService {
  login(credentials: LoginCredentials): Promise<Admin>;
  me(): Promise<Admin>;
  logout(): Promise<void>;
}

export function createAuthService(client: ApiClient = apiClient): AuthService {
  return {
    login(credentials) {
      return client.request<Admin>(API_ENDPOINTS.auth.login, {
        method: 'POST',
        body: { username: credentials.username, password: credentials.password },
        schema: adminSchema,
        notifyUnauthorized: false,
      });
    },
    me() {
      return client.request<Admin>(API_ENDPOINTS.auth.me, {
        schema: adminSchema,
        notifyUnauthorized: false,
      });
    },
    logout() {
      return client.request<void>(API_ENDPOINTS.auth.logout, {
        method: 'POST',
        notifyUnauthorized: false,
      });
    },
  };
}

export const authService = createAuthService();

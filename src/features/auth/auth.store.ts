import { createSignal } from 'solid-js';
import { ApiError, getErrorMessage } from '../../lib/api/api-error';
import { authService, type AuthService } from './auth.service';
import type { Admin, AuthState, LoginCredentials } from './auth.types';

export interface AuthStore {
  state: () => AuthState;
  restore(): Promise<void>;
  login(credentials: LoginCredentials): Promise<Admin>;
  logout(): Promise<void>;
  handleUnauthorized(): void;
}

export function createAuthStore(service: AuthService = authService): AuthStore {
  const [state, setState] = createSignal<AuthState>({ status: 'loading' });
  let restorePromise: Promise<void> | null = null;

  async function restore(): Promise<void> {
    if (restorePromise) return restorePromise;

    restorePromise = (async () => {
      try {
        const admin = await service.me();
        setState({ status: 'authenticated', admin });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          setState({ status: 'unauthenticated', reason: 'initial' });
        } else {
          setState({
            status: 'unauthenticated',
            reason: 'restore-error',
            notice: getErrorMessage(error),
          });
        }
      }
    })();

    return restorePromise;
  }

  async function login(credentials: LoginCredentials): Promise<Admin> {
    const admin = await service.login(credentials);
    setState({ status: 'authenticated', admin });
    return admin;
  }

  async function logout(): Promise<void> {
    await service.logout();
    setState({ status: 'unauthenticated', reason: 'logout' });
  }

  function handleUnauthorized(): void {
    if (state().status === 'authenticated') {
      setState({
        status: 'unauthenticated',
        reason: 'expired',
        notice: 'نشست شما منقضی شده است. لطفاً دوباره وارد شوید.',
      });
    }
  }

  return { state, restore, login, logout, handleUnauthorized };
}

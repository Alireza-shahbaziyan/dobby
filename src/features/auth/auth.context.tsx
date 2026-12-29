import { createContext, onSettled, useContext, type ParentProps } from 'solid-js';
import { apiClient } from '../../lib/api/client';
import { authService } from './auth.service';
import { createAuthStore, type AuthStore } from './auth.store';

const AuthContext = createContext<AuthStore>();

export function AuthProvider(props: ParentProps) {
  const store = createAuthStore(authService);

  onSettled(() => {
    apiClient.setUnauthorizedHandler(() => store.handleUnauthorized());
    void store.restore();
    return () => {
      apiClient.setUnauthorizedHandler(undefined);
    };
  });

  return <AuthContext value={store}>{props.children}</AuthContext>;
}

export function useAuth(): AuthStore {
  return useContext(AuthContext);
}

export { AuthContext };

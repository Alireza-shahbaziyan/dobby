import { describe, expect, test, vi } from 'vitest';
import { createRoot, flush } from 'solid-js';
import { ApiError } from '../../lib/api/api-error';
import type { AuthService } from './auth.service';
import { createAuthStore, type AuthStore } from './auth.store';

function createTestStore(service: AuthService) {
  let store!: AuthStore;
  const dispose = createRoot((disposeRoot) => {
    store = createAuthStore(service);
    return disposeRoot;
  });
  return { store, dispose };
}

function makeService(overrides: Partial<AuthService> = {}): AuthService {
  return {
    login: vi.fn(async () => ({ id: 1, username: 'admin' })),
    me: vi.fn(async () => ({ id: 1, username: 'admin' })),
    logout: vi.fn(async () => undefined),
    ...overrides,
  };
}

describe('auth store', () => {
  test('restores an authenticated session from /me exactly once', async () => {
    const service = makeService();
    const { store, dispose } = createTestStore(service);
    expect(store.state()).toEqual({ status: 'loading' });

    await Promise.all([store.restore(), store.restore()]);
    flush();

    expect(service.me).toHaveBeenCalledTimes(1);
    expect(store.state()).toEqual({
      status: 'authenticated',
      admin: { id: 1, username: 'admin' },
    });
    dispose();
  });

  test('treats a 401 from /me as an ordinary unauthenticated session', async () => {
    const service = makeService({
      me: vi.fn(async () => {
        throw new ApiError('Not authenticated.', { status: 401 });
      }),
    });
    const { store, dispose } = createTestStore(service);

    await store.restore();
    flush();

    expect(store.state()).toEqual({ status: 'unauthenticated', reason: 'initial' });
    dispose();
  });

  test('reports a restore failure with a notice when the API is unreachable', async () => {
    const service = makeService({
      me: vi.fn(async () => {
        throw new ApiError('Unable to reach the VeriDoc API.', { kind: 'network' });
      }),
    });
    const { store, dispose } = createTestStore(service);

    await store.restore();
    flush();

    const state = store.state();
    expect(state.status).toBe('unauthenticated');
    if (state.status === 'unauthenticated') {
      expect(state.reason).toBe('restore-error');
      expect(state.notice).toContain('امکان ارتباط با سرویس وری‌داک');
    }
    dispose();
  });

  test('login authenticates and propagates failures without changing state', async () => {
    const failingLogin = vi
      .fn<AuthService['login']>()
      .mockRejectedValueOnce(new ApiError('Invalid username or password.', { status: 401 }))
      .mockResolvedValueOnce({ id: 3, username: 'admin' });
    const service = makeService({
      me: vi.fn(async () => {
        throw new ApiError('Not authenticated.', { status: 401 });
      }),
      login: failingLogin,
    });
    const { store, dispose } = createTestStore(service);

    await store.restore();
    flush();

    await expect(store.login({ username: 'admin', password: 'wrong' })).rejects.toMatchObject({
      status: 401,
    });
    flush();
    expect(store.state().status).toBe('unauthenticated');

    const admin = await store.login({ username: 'admin', password: 'right' });
    flush();
    expect(admin).toEqual({ id: 3, username: 'admin' });
    expect(store.state()).toEqual({ status: 'authenticated', admin });
    dispose();
  });

  test('logout calls the backend and clears the session; failures keep the session', async () => {
    const logout = vi
      .fn<AuthService['logout']>()
      .mockRejectedValueOnce(new ApiError('Server unavailable.', { status: 500 }))
      .mockResolvedValueOnce(undefined);
    const service = makeService({ logout });
    const { store, dispose } = createTestStore(service);

    await store.restore();
    flush();
    expect(store.state().status).toBe('authenticated');

    await expect(store.logout()).rejects.toMatchObject({ status: 500 });
    flush();
    expect(store.state().status).toBe('authenticated');

    await store.logout();
    flush();
    expect(logout).toHaveBeenCalledTimes(2);
    expect(store.state()).toEqual({ status: 'unauthenticated', reason: 'logout' });
    dispose();
  });

  test('a handled 401 marks an authenticated session as expired', async () => {
    const service = makeService();
    const { store, dispose } = createTestStore(service);

    await store.restore();
    flush();
    store.handleUnauthorized();
    flush();

    const state = store.state();
    expect(state.status).toBe('unauthenticated');
    if (state.status === 'unauthenticated') {
      expect(state.reason).toBe('expired');
      expect(state.notice).toContain('نشست شما منقضی شده است');
    }
    dispose();
  });
});

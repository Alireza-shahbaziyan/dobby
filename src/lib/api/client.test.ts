import { describe, expect, test, vi } from 'vitest';
import { z } from 'zod';
import { ApiError } from './api-error';
import { createApiClient, type FetchLike } from './client';

function mockResponse(
  body: unknown,
  init: { status?: number; statusText?: string } = {},
): Response {
  const status = init.status ?? 200;
  const text =
    body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: init.statusText ?? '',
    text: async () => text,
  } as Response;
}

describe('api client', () => {
  test('sends credentialed JSON requests and parses validated responses', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () =>
      mockResponse({ id: 7, name: 'Ada' }),
    );
    const client = createApiClient({ baseUrl: 'https://api.example.test/', fetchImpl });

    const response = await client.request<{ id: number; name: string }>('/v1/items', {
      method: 'POST',
      body: { name: 'Ada' },
      query: { verbose: true, skipped: undefined },
      schema: z.object({ id: z.number(), name: z.string() }),
    });

    expect(response).toEqual({ id: 7, name: 'Ada' });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.example.test/v1/items?verbose=true');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
    expect(init.body).toBe(JSON.stringify({ name: 'Ada' }));
    const headers = init.headers as Headers;
    expect(headers.get('Accept')).toBe('application/json');
    expect(headers.get('Content-Type')).toBe('application/json');
  });

  test('sends FormData without overriding Content-Type and keeps credentials', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () => mockResponse({ ok: true }));
    const client = createApiClient({ baseUrl: 'https://api.example.test', fetchImpl });

    const form = new FormData();
    form.append('image', new File(['abc'], 'photo.png', { type: 'image/png' }));
    form.append('reference', JSON.stringify({ national_id: '0012345678' }));

    await client.request('/upload', { method: 'POST', body: form });

    const [, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(init.credentials).toBe('include');
    expect(init.body).toBe(form);
    const headers = init.headers as Headers;
    expect(headers.get('Content-Type')).toBeNull();
    expect(headers.get('Accept')).toBe('application/json');
  });

  test('returns undefined for 204 responses', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () => mockResponse(undefined, { status: 204 }));
    const client = createApiClient({ baseUrl: 'https://api.example.test', fetchImpl });

    await expect(client.request<void>('/logout', { method: 'POST' })).resolves.toBeUndefined();
  });

  test('throws an invalid-response error when a response fails schema validation', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () => mockResponse({ unexpected: true }));
    const client = createApiClient({ baseUrl: 'https://api.example.test', fetchImpl });

    await expect(
      client.request('/me', { schema: z.object({ id: z.number() }) }),
    ).rejects.toMatchObject({ name: 'ApiError', kind: 'invalid-response', status: 200 });
  });

  test('maps FastAPI string errors and invokes the unauthorized handler on 401', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () =>
      mockResponse({ detail: 'Not authenticated.' }, { status: 401 }),
    );
    const onUnauthorized = vi.fn();
    const client = createApiClient({
      baseUrl: 'https://api.example.test',
      fetchImpl,
      unauthorizedHandler: onUnauthorized,
    });

    const error = await client.request('/protected').catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 401,
      message: 'نشست شما معتبر نیست. لطفاً دوباره وارد شوید.',
      kind: 'http',
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  test('does not invoke the unauthorized handler when notifyUnauthorized is false', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () =>
      mockResponse({ detail: 'Invalid username or password.' }, { status: 401 }),
    );
    const onUnauthorized = vi.fn();
    const client = createApiClient({
      baseUrl: 'https://api.example.test',
      fetchImpl,
      unauthorizedHandler: onUnauthorized,
    });

    await expect(
      client.request('/v1/auth/login', { method: 'POST', notifyUnauthorized: false }),
    ).rejects.toMatchObject({ status: 401, message: 'نام کاربری یا رمز عبور نادرست است.' });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  test('maps 422 validation lists into readable field messages', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () =>
      mockResponse(
        {
          detail: [
            {
              type: 'less_than_equal',
              loc: ['body', 'settings', 'glasses_confidence_threshold'],
              msg: 'Input should be less than or equal to 1',
            },
          ],
        },
        { status: 422 },
      ),
    );
    const client = createApiClient({ baseUrl: 'https://api.example.test', fetchImpl });

    const error = (await client.request('/settings').catch((caught: unknown) => caught)) as ApiError;
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(422);
    expect(error.issues).toHaveLength(1);
    expect(error.message).toBe(
      'تنظیمات › آستانه اطمینان عینک: مقدار باید کمتر از یا مساوی ۱ باشد.',
    );
  });

  test('maps network failures to a network ApiError with a Persian message', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () => {
      throw new TypeError('Failed to fetch');
    });
    const client = createApiClient({ baseUrl: 'https://api.example.test', fetchImpl });

    await expect(client.request('/health')).rejects.toMatchObject({
      name: 'ApiError',
      kind: 'network',
      message: 'امکان ارتباط با سرویس وری‌داک وجود ندارد.',
    });
  });

  test('localizes version conflicts and image upload errors from the backend', async () => {
    const conflictFetch = vi.fn<FetchLike>(async () =>
      mockResponse(
        { detail: 'Settings version conflict: expected 2, got 1' },
        { status: 409 },
      ),
    );
    const conflictClient = createApiClient({
      baseUrl: 'https://api.example.test',
      fetchImpl: conflictFetch,
    });
    await expect(conflictClient.request('/settings')).rejects.toMatchObject({
      status: 409,
      message:
        'تنظیمات در جای دیگری تغییر کرده است (نسخه فعلی سرور: ۲، نسخه ارسال‌شده: ۱).',
    });

    const uploadFetch = vi.fn<FetchLike>(async () =>
      mockResponse({ detail: 'Image must be at most 10 MB.' }, { status: 413 }),
    );
    const uploadClient = createApiClient({
      baseUrl: 'https://api.example.test',
      fetchImpl: uploadFetch,
    });
    await expect(uploadClient.request('/portrait')).rejects.toMatchObject({
      status: 413,
      message: 'حجم تصویر باید حداکثر ۱۰ مگابایت باشد.',
    });
  });
});

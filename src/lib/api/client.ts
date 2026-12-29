import { getConfig } from '../config';
import { ApiError, apiErrorFromResponse } from './api-error';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ResponseParser<T> {
  parse(data: unknown): T;
}

export type QueryValue = string | number | boolean | null | undefined;

export interface ApiRequestOptions<T = unknown> {
  method?: HttpMethod;
  /** Plain objects/arrays are sent as JSON; FormData is sent as multipart without a manual Content-Type. */
  body?: FormData | Record<string, unknown> | unknown[];
  query?: Record<string, QueryValue>;
  schema?: ResponseParser<T>;
  signal?: AbortSignal;
  /** Set to false for auth endpoints so a 401 is handled locally instead of as an expired session. */
  notifyUnauthorized?: boolean;
  headers?: Record<string, string>;
}

export type UnauthorizedHandler = () => void;
export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface ApiClientOptions {
  baseUrl?: string;
  fetchImpl?: FetchLike;
  unauthorizedHandler?: UnauthorizedHandler;
}

export interface ApiClient {
  request<T = void>(path: string, options?: ApiRequestOptions<T>): Promise<T>;
  setUnauthorizedHandler(handler: UnauthorizedHandler | undefined): void;
}

function buildUrl(baseUrl: string, path: string, query?: Record<string, QueryValue>): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;
  if (!query) return url;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    params.append(key, String(value));
  }
  const search = params.toString();
  return search ? `${url}?${search}` : url;
}

function isFormData(body: unknown): body is FormData {
  return typeof FormData !== 'undefined' && body instanceof FormData;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (error instanceof Error && error.name === 'AbortError')
  );
}

function resolveBaseUrl(options: ApiClientOptions): string {
  if (options.baseUrl) return options.baseUrl.replace(/\/+$/, '');
  try {
    return getConfig().apiBaseUrl;
  } catch (error) {
    throw new ApiError(
      error instanceof Error ? error.message : 'آدرس پایه API تنظیم نشده است.',
      { kind: 'config', cause: error },
    );
  }
}

export function createApiClient(options: ApiClientOptions = {}): ApiClient {
  let unauthorizedHandler = options.unauthorizedHandler;

  async function request<T = void>(path: string, requestOptions: ApiRequestOptions<T> = {}): Promise<T> {
    const baseUrl = resolveBaseUrl(options);
    const url = buildUrl(baseUrl, path, requestOptions.query);
    const headers = new Headers(requestOptions.headers);
    headers.set('Accept', 'application/json');

    let body: BodyInit | undefined;
    if (requestOptions.body !== undefined) {
      if (isFormData(requestOptions.body)) {
        // Never set Content-Type manually: the browser adds the multipart boundary.
        body = requestOptions.body;
      } else {
        headers.set('Content-Type', 'application/json');
        body = JSON.stringify(requestOptions.body);
      }
    }

    const fetchImpl: FetchLike =
      options.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));

    let response: Response;
    try {
      response = await fetchImpl(url, {
        method: requestOptions.method ?? 'GET',
        credentials: 'include',
        headers,
        body,
        signal: requestOptions.signal,
      });
    } catch (error) {
      if (isAbortError(error)) throw error;
      throw new ApiError('امکان ارتباط با سرویس وری‌داک وجود ندارد.', {
        kind: 'network',
        cause: error,
      });
    }

    if (!response.ok) {
      const apiError = await apiErrorFromResponse(response);
      if (response.status === 401 && requestOptions.notifyUnauthorized !== false) {
        unauthorizedHandler?.();
      }
      throw apiError;
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const text = await response.text();
    let data: unknown;
    if (text.trim() !== '') {
      try {
        data = JSON.parse(text);
      } catch (error) {
        throw new ApiError('پاسخ سرور به‌درستی خوانده نشد.', {
          status: response.status,
          kind: 'invalid-response',
          cause: error,
        });
      }
    }

    if (requestOptions.schema) {
      try {
        return requestOptions.schema.parse(data);
      } catch (error) {
        throw new ApiError('ساختار پاسخ سرور نامعتبر بود.', {
          status: response.status,
          kind: 'invalid-response',
          cause: error,
        });
      }
    }

    return data as T;
  }

  return {
    request,
    setUnauthorizedHandler(handler) {
      unauthorizedHandler = handler;
    },
  };
}

/** Shared client bound to public application configuration. */
export const apiClient = createApiClient();

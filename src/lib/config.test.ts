import { describe, expect, test } from 'vitest';
import { ConfigurationError, parseConfig } from './config';

describe('config', () => {
  test('accepts a valid HTTP(S) base URL and removes trailing slashes', () => {
    expect(parseConfig({ VITE_API_BASE_URL: 'https://veridoc.ruff.ir/' })).toEqual({
      apiBaseUrl: 'https://veridoc.ruff.ir',
    });
    expect(parseConfig({ VITE_API_BASE_URL: ' http://localhost:8000/api/ ' })).toEqual({
      apiBaseUrl: 'http://localhost:8000/api',
    });
  });

  test('rejects missing, malformed, or unsupported URLs', () => {
    expect(() => parseConfig({})).toThrow(ConfigurationError);
    expect(() => parseConfig({ VITE_API_BASE_URL: '   ' })).toThrow(ConfigurationError);
    expect(() => parseConfig({ VITE_API_BASE_URL: 'not a url' })).toThrow(ConfigurationError);
    expect(() => parseConfig({ VITE_API_BASE_URL: 'ftp://example.test' })).toThrow(
      ConfigurationError,
    );
    expect(() => parseConfig({ VITE_API_BASE_URL: 'https://example.test/?x=1' })).toThrow(
      ConfigurationError,
    );
  });
});

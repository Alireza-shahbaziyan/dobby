import { describe, expect, test } from 'vitest';
import { validateLoginForm } from './auth.types';

describe('login form validation', () => {
  test('requires non-empty username and password', () => {
    const result = validateLoginForm({ username: '', password: '' });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.username).toBe('نام کاربری الزامی است.');
      expect(result.errors.password).toBe('رمز عبور الزامی است.');
    }
  });

  test('rejects a whitespace-only username', () => {
    const result = validateLoginForm({ username: '   ', password: 'secret' });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.username).toBe('نام کاربری الزامی است.');
      expect(result.errors.password).toBeUndefined();
    }
  });

  test('enforces the backend length limits', () => {
    const result = validateLoginForm({
      username: 'a'.repeat(101),
      password: 'p'.repeat(257),
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.username).toBe('نام کاربری حداکثر می‌تواند ۱۰۰ نویسه باشد.');
      expect(result.errors.password).toBe('رمز عبور حداکثر می‌تواند ۲۵۶ نویسه باشد.');
    }
  });

  test('trims the username and preserves the password exactly', () => {
    const result = validateLoginForm({
      username: '  admin  ',
      password: ' secret with spaces ',
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual({ username: 'admin', password: ' secret with spaces ' });
    }
  });
});

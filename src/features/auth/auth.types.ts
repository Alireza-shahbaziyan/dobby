import { z } from 'zod';

export const adminSchema = z.object({
  id: z.number().int(),
  username: z.string(),
});

export type Admin = z.infer<typeof adminSchema>;

export const loginCredentialsSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'نام کاربری الزامی است.')
    .max(100, 'نام کاربری حداکثر می‌تواند ۱۰۰ نویسه باشد.'),
  password: z
    .string()
    .min(1, 'رمز عبور الزامی است.')
    .max(256, 'رمز عبور حداکثر می‌تواند ۲۵۶ نویسه باشد.'),
});

export type LoginCredentials = z.infer<typeof loginCredentialsSchema>;

export interface LoginFormValues {
  username: string;
  password: string;
}

export type LoginFormErrors = Partial<Record<keyof LoginFormValues, string>>;

export type LoginValidationResult =
  | { ok: true; data: LoginCredentials }
  | { ok: false; errors: LoginFormErrors };

export function validateLoginForm(values: LoginFormValues): LoginValidationResult {
  const parsed = loginCredentialsSchema.safeParse(values);
  if (parsed.success) return { ok: true, data: parsed.data };

  const errors: LoginFormErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if (field === 'username' && !errors.username) errors.username = issue.message;
    if (field === 'password' && !errors.password) errors.password = issue.message;
  }
  return { ok: false, errors };
}

export type AuthState =
  | { status: 'loading' }
  | { status: 'authenticated'; admin: Admin }
  | {
      status: 'unauthenticated';
      reason: 'initial' | 'expired' | 'logout' | 'restore-error';
      notice?: string;
    };

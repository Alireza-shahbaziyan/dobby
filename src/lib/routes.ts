export const ROUTES = {
  login: '/login',
  overview: '/',
  portraitSettings: '/portrait/settings',
  portraitPreview: '/portrait/preview',
  portraitVerification: '/portrait/verification',
  documentVerification: '/documents/verification',
} as const;

export function isSafeInternalPath(value: string): boolean {
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return false;
  if (value === ROUTES.login || value.startsWith(`${ROUTES.login}?`)) return false;
  return true;
}

export function sanitizeRedirect(value: unknown): string {
  return typeof value === 'string' && isSafeInternalPath(value) ? value : ROUTES.overview;
}

export function loginHref(redirectPath?: string): string {
  const target = redirectPath && isSafeInternalPath(redirectPath) ? redirectPath : undefined;
  return target ? `${ROUTES.login}?redirect=${encodeURIComponent(target)}` : ROUTES.login;
}

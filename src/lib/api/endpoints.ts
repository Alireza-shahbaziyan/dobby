export const API_ENDPOINTS = {
  auth: {
    login: '/v1/auth/login',
    me: '/v1/auth/me',
    logout: '/v1/auth/logout',
  },
  portrait: {
    settings: '/v1/admin/portrait/settings',
    resetSettings: '/v1/admin/portrait/settings/reset',
    preview: '/v1/admin/portrait/preview',
    check: '/v1/portrait',
  },
  verification: {
    verify: '/v1/verify',
  },
  health: {
    live: '/health',
    database: '/health/db',
  },
} as const;

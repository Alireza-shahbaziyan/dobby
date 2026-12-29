import { createRouter, intentPreload } from '@solidjs/router';
import { lazy } from 'solid-js';
import ProtectedLayout from './components/layout/ProtectedLayout';

const LoginPage = lazy(() => import('./routes/Login'));
const OverviewPage = lazy(() => import('./routes/Overview'));
const PortraitSettingsPage = lazy(() => import('./routes/PortraitSettings'));
const PortraitPreviewPage = lazy(() => import('./routes/PortraitPreview'));
const PortraitVerificationPage = lazy(() => import('./routes/PortraitVerification'));
const DocumentVerificationPage = lazy(() => import('./routes/DocumentVerification'));
const NotFoundPage = lazy(() => import('./routes/NotFound'));

const routes = [
  {
    path: '/login',
    component: LoginPage,
  },
  {
    component: ProtectedLayout,
    children: [
      { path: '/', component: OverviewPage },
      { path: '/portrait/settings', component: PortraitSettingsPage },
      { path: '/portrait/preview', component: PortraitPreviewPage },
      { path: '/portrait/verification', component: PortraitVerificationPage },
      { path: '/documents/verification', component: DocumentVerificationPage },
    ],
  },
  {
    path: '/*',
    component: NotFoundPage,
  },
];

export const Router = createRouter({
  routes,
  preloadLinks: intentPreload(),
});

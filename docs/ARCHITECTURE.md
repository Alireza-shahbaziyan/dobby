# Architecture

## Overview

Dobby (دابی) is a client-side SolidJS 2.0 single-page application for
administering the VeriDoc (وری‌داک) API. It uses the Solid 2.0 runtime
(`solid-js`, `@solidjs/web`), the Solid 2.0 router, and a turnkey Vite build that
prerenders the HTML shell into a static `dist/client` bundle. The UI is
Persian-only and RTL. All application data is fetched from the VeriDoc API at
runtime; there is no server-side rendering of API data and no backend for the
frontend itself.

Key architectural choices:

- **Feature-based structure** with each feature owning its types, Zod schemas,
  service layer, state factory, and components.
- **API logic outside UI components**: services call a shared Fetch-based client
  and validate responses with Zod.
- **Cookie-based sessions**: authentication state is derived from the backend
  session via `/v1/auth/me`; no tokens or credentials are persisted client-side.
- **Scoped reactive state**: feature state is created by store factories with
  Solid signals and memos. App-wide state is provided through Solid contexts
  (theme, auth, toasts); there is no third-party state library.
- **Semantic design tokens** mapped into Tailwind CSS 4 utilities; components do
  not hardcode palette colors.

## Directory Structure

```text
src/
├── App.tsx                       # Startup config gate + providers + router
├── App.css                       # Tailwind import, theme tokens, base styles
├── Document.tsx                  # Static HTML shell + pre-paint theme script
├── router.ts                     # Explicit route table (lazy pages, protected layout)
├── router.test.tsx               # Routing/protection/settings integration tests
├── vite-env.d.ts                 # Vite + VITE_API_BASE_URL typing
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx          # Sidebar, header, mobile drawer, logout, user info
│   │   ├── ProtectedLayout.tsx   # RequireAuth + AppShell route layout
│   │   └── ThemeSelector.tsx     # Header theme picker
│   └── ui/
│       ├── Alert.tsx
│       ├── Badge.tsx
│       ├── BrandMark.tsx
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── ConfirmDialog.tsx
│       ├── FileDropzone.tsx
│       ├── FullPageLoader.tsx
│       ├── Modal.tsx
│       ├── PageHeader.tsx
│       ├── SelectedImages.tsx
│       ├── Spinner.tsx
│       ├── TextField.tsx
│       ├── ToastProvider.tsx
│       └── icons.tsx
├── features/
│   ├── auth/
│   │   ├── components/
│   │   │   ├── LoginForm.tsx
│   │   │   └── RequireAuth.tsx
│   │   ├── auth.context.tsx      # AuthContext + AuthProvider (session restore, 401 hook)
│   │   ├── auth.service.ts       # login / me / logout requests
│   │   ├── auth.store.ts         # Auth state machine factory
│   │   ├── auth.types.ts         # Zod schemas, admin/login types, validation
│   │   ├── auth.store.test.ts
│   │   └── auth.types.test.ts
│   ├── portrait/
│   │   ├── components/
│   │   │   ├── PortraitResult.tsx
│   │   │   └── ThresholdField.tsx
│   │   ├── portrait.schema.ts    # Threshold/response schemas, field metadata, payload helpers
│   │   ├── portrait.service.ts   # settings, reset, preview, portrait check requests
│   │   ├── portrait.store.ts     # Settings editor state, save/conflict/reset flows
│   │   ├── portrait.types.ts     # Types, reason metadata
│   │   ├── portrait.schema.test.ts
│   │   ├── portrait.store.test.ts
│   │   └── portrait.service.test.ts
│   └── verification/
│       ├── components/
│       │   └── VerificationResultCard.tsx
│       ├── verification.service.ts
│       ├── verification.types.ts # Reference schemas/builder, response schemas, metadata
│       ├── verification.types.test.ts
│       └── verification.service.test.ts
├── lib/
│   ├── api/
│   │   ├── api-error.ts          # ApiError, FastAPI error parsing, message helpers
│   │   ├── client.ts             # Fetch client factory + shared apiClient
│   │   ├── client.test.ts
│   │   └── endpoints.ts          # Endpoint path constants
│   ├── theme/
│   │   ├── theme.ts              # Theme store, storage key, DOM application
│   │   ├── ThemeProvider.tsx
│   │   └── theme.test.ts
│   ├── toast/
│   │   └── toast.ts              # Toast queue factory
│   ├── utils/
│   │   ├── files.ts              # Image validation + selection/object URL management
│   │   ├── files.test.ts
│   │   ├── format.ts             # Persian number/percent/date formatting, digit parsing, labels
│   │   └── format.test.ts
│   ├── config.ts                 # VITE_API_BASE_URL parsing/validation (Persian errors)
│   ├── config.test.ts
│   └── routes.ts                 # Route constants + redirect sanitization
├── routes/
│   ├── Login.tsx                 # Sign-in page
│   ├── Overview.tsx              # Overview cards + session/API summary
│   ├── PortraitSettings.tsx      # Settings editor, reset confirmation, leave guard
│   ├── PortraitPreview.tsx       # Preview upload + temporary overrides
│   ├── PortraitVerification.tsx  # Portrait check page
│   ├── DocumentVerification.tsx  # Document verification form/results
│   └── NotFound.tsx              # Catch-all 404
├── styles/
│   └── Pofak/                    # Local Persian font files (8 static TTF weights)
└── types/                        # (reserved; shared feature types live in features)
```

Global styles and `@font-face` declarations live in `src/App.css`; the Pofak font
files live in `src/styles/Pofak/` and are bundled by Vite. Domain types live
beside their features; `types/` is an empty placeholder.

## Feature Organization

Each feature keeps its concerns separated:

- **`*.types.ts` / `*.schema.ts`** — TypeScript types and Zod runtime schemas,
  validation helpers, and metadata. Zod schemas are also used to validate HTTP
  responses in services.
- **`*.service.ts`** — thin API wrappers that construct requests and validate
  responses. Services accept an `ApiClient` parameter (defaulting to the shared
  client) so tests can inject a mock fetch without touching the network.
- **`*.store.ts`** — reactive state factories (`createAuthStore`,
  `createPortraitSettingsStore`) that hold signals/memos and async actions. These
  are separate from components and independently testable.
- **`components/`** — presentation and feature-specific UI. Feature components
  stay focused; reusable primitives live in `src/components/ui`.

Auth, theme, and toasts are the only app-wide contexts. Everything else is local
to the page that uses it.

## State Management Strategy

Dobby uses Solid 2.0 signals, memos, and effects directly:

- **Signals** hold local UI state (form fields, selected files, loading/error
  states, dialogs).
- **Memos** derive computed state: dirty tracking, validation errors, enabled
  override count, current route label, and `canSave`.
- **Async actions** are plain functions on store factories. State writes happen
  from event handlers, `onSettled`, or async action continuations, never inside
  component bodies or memo computations.
- **Sequential signal updates** in stores use the functional updater form
  (`setDraft(current => ...)`) so multiple edits in the same turn compose
  correctly with Solid 2.0's post-flush read semantics.
- **Lifecycle** uses `onSettled` (the Solid 2.0 replacement for `onMount`) for
  initial loads, global listeners, and cleanup callbacks.
- **Props are values** passed at the JSX boundary; components read `props.x` in
  JSX instead of destructuring. Conditional classes use the array/object syntax
  (`class={[...]}`, `class={{ ... }}`).

### App-wide contexts

| Context         | Provider         | State                                                        |
| --------------- | ---------------- | ------------------------------------------------------------ |
| `ThemeContext`  | `ThemeProvider`  | Current theme (`light`/`dark`/`chocolate`), persisted to `localStorage` (`dobby.theme`) and applied as `data-theme` on `<html>`. |
| `ToastContext`  | `ToastProvider`  | Toast queue with auto-dismiss timers, rendered in a portal.   |
| `AuthContext`   | `AuthProvider`   | Auth state (`loading` / `authenticated` / `unauthenticated`), session restore, login/logout, 401 handling. |

Portrait Settings uses a page-scoped store created with
`createPortraitSettingsStore()`; it owns the baseline server response, editable
draft, validation, conflict state, and busy flags. The store is disposed with
the page.

## API Client Architecture

`src/lib/api/client.ts` implements a small Fetch-based client:

- `createApiClient(options)` accepts optional `baseUrl`, `fetchImpl` (for tests),
  and an `unauthorizedHandler`. `apiClient` is the shared instance used by
  services; it resolves its base URL from `getConfig()` at request time.
- Every request sends `credentials: 'include'` so the browser includes the
  HttpOnly VeriDoc session cookie, including cross-origin requests.
- JSON bodies are serialized and get `Content-Type: application/json`. `FormData`
  bodies are sent untouched so the browser generates the multipart boundary;
  the client never sets `Content-Type` for multipart requests.
- Response schemas (`schema: ZodType`) validate JSON payloads at runtime. Schema
  failures throw an `ApiError` with `kind: 'invalid-response'`.
- Non-2xx responses are decoded by `apiErrorFromResponse` using FastAPI's
  `{ "detail": string | ValidationIssue[] }` format. `ApiError` carries `status`,
  `kind`, `detail`, and normalized `issues`; `getErrorMessage` produces
  user-facing messages.
- Any 401 response except auth endpoints (`notifyUnauthorized: false`) invokes
  the registered unauthorized handler, which clears the auth state and redirects
  to sign-in.
- `API_ENDPOINTS` in `src/lib/api/endpoints.ts` centralizes all backend paths.

## Authentication Flow

1. **Startup restore**: `AuthProvider` registers the client's unauthorized
   handler and calls `store.restore()` once. `restore()` calls `GET /v1/auth/me`
   with credentials and deduplicates concurrent calls with a shared promise, so
   `/me` is not called unnecessarily.
2. **Loading state**: while restoring, protected routes and the login page show a
   full-page checking loader.
3. **Unauthenticated**: a 401 from `/me` yields
   `{ status: 'unauthenticated', reason: 'initial' }`. Other failures (network,
   5xx, config) also yield unauthenticated with a notice shown on the login page.
4. **Sign in**: `LoginForm` validates input locally (required fields, username
   trimmed, max lengths 100/256). `authService.login()` posts JSON credentials to
   `POST /v1/auth/login`; the backend sets the HttpOnly `veridoc_session` cookie
   and returns the admin. The store enters `authenticated` with the admin info.
5. **Protected navigation**: `RequireAuth` observes auth state. While loading it
   shows a loader; when unauthenticated it navigates to
   `/login?redirect=<encoded current path>` (replace) and shows a redirecting
   state; when authenticated it renders the protected layout.
6. **Login redirect**: if already authenticated, `/login` redirects immediately
   to the sanitized `redirect` target (only safe same-app paths are accepted) or
   `/`.
7. **Expired session / 401**: any feature API call returning 401 triggers the
   client's unauthorized handler. The auth store transitions an authenticated
   session to `{ status: 'unauthenticated', reason: 'expired' }` with a notice;
   `RequireAuth` redirects to login.
8. **Sign out**: the header calls `auth.logout()` → `POST /v1/auth/logout`
   (`204`, idempotent, clears the cookie), then transitions to unauthenticated
   and navigates to `/login`. If logout fails, the session remains active and an
   error toast is shown.

Security properties:

- Credentials and session tokens are never stored in `localStorage` or
  `sessionStorage`.
- The HttpOnly cookie is never read from JavaScript; the browser manages it.
- No client-side JWT parsing or storage exists.
- `VITE_` environment variables are public and contain only the API base URL.

## Routing and Route Protection

Routes are defined explicitly in `src/router.ts` with `createRouter` and
`intentPreload()`. Pages are code-split with `lazy(() => import('./routes/...'))`
and rendered under a `<Loading>` boundary in `App.tsx`.

| Path                      | Component                  | Protection               |
| ------------------------- | -------------------------- | ------------------------ |
| `/login`                  | `routes/Login.tsx`         | Public; redirects authenticated admins away |
| `/`                       | `routes/Overview.tsx`      | Protected layout         |
| `/portrait/settings`      | `routes/PortraitSettings.tsx` | Protected layout      |
| `/portrait/preview`       | `routes/PortraitPreview.tsx` | Protected layout       |
| `/portrait/verification`  | `routes/PortraitVerification.tsx` | Protected layout  |
| `/documents/verification` | `routes/DocumentVerification.tsx` | Protected layout  |
| `/*`                      | `routes/NotFound.tsx`      | Public 404 page          |

The protected routes share a pathless layout route whose component is
`ProtectedLayout`: it wraps `<RequireAuth>` around `<AppShell>`. This keeps the
sidebar, header, theme selector, user display, and logout mounted across
authenticated page navigations, while route components render as children.

Within Portrait Settings, `useBeforeLeave` blocks in-app navigation when the
draft differs from the loaded settings and opens a Persian confirmation dialog
(«ماندن در صفحه» / «خروج از صفحه»). A `beforeunload` listener covers tab close
and reload. The global route protection remains independent: a session expiry
transitions `RequireAuth` to its redirect state, which disposes the settings page
and its leave listener before navigating to login.

## Localization, RTL, and Formatting

- **Language and direction**: `src/Document.tsx` renders
  `<html lang="fa" dir="rtl" data-theme="light">`; the prerendered `index.html`
  preserves these attributes. Persian is the only UI language — there is no
  locale detection or language switcher.
- **Fonts**: `src/App.css` declares eight `@font-face` rules for the local
  **Pofak** family from `src/styles/Pofak/` (Tanin/Thin 100, UltraLight 200,
  Light 300, Regular 400, Medium 500, DemiBold 600, ExtraBold 700, Black 900).
  `--font-sans-stack` starts with `'Pofak'` so all Tailwind `font-sans` usage and
  the document body use Pofak. Vite emits the TTF files into `dist/client/assets`
  with hashed names.
- **Layout**: components use logical Tailwind utilities (`ms-*`, `me-*`, `ps-*`,
  `pe-*`, `start-*`, `end-*`, `border-s`/`border-e`, `text-start`/`text-end`)
  rather than physical left/right classes. The desktop sidebar sits at the inline
  start (right in RTL); the mobile drawer is `start-0` with `border-e`; the header
  theme selector places icons at logical start/end; the text-field suffix sits at
  `end-0`. Directional icons (`IconLogout`, `IconRotateCcw`, `IconRefresh`) use
  the `icon-flip-rtl` utility to mirror in RTL, and the overview link uses a
  left-pointing arrow. Non-directional icons are not mirrored.
- **Mixed-direction text**: technical strings (endpoint paths, API base URL,
  request IDs, raw reason/document codes, environment variable snippets) are
  wrapped in `<bdi dir="ltr">` or given `dir="ltr"` so they cannot disrupt
  Persian sentences. Numeric threshold/override fields use `dir="ltr"` with
  centered text and accept Persian or Latin digits.
- **Numbers and dates**: `src/lib/utils/format.ts` centralizes Persian
  formatting: `Intl.NumberFormat('fa-IR', …)` for numbers and percentages,
  `Intl.DateTimeFormat('fa-IR', { calendar: 'persian', … })` for dates,
  Persian file-size units, `toPersianDigits`/`toLatinDigits`, and
  `parseLocalizedNumber` for localized decimal input. API payloads keep standard
  JavaScript numbers; reference identifiers entered with Persian digits are
  normalized to ASCII digits before validation and submission.
- **Translations**: UI strings live in the components/route files and feature
  metadata (`thresholdFields`, `referenceFieldDefinitions`, `PORTRAIT_REASON_INFO`,
  `DECISION_INFO`, `FIELD_STATUS_INFO`, theme labels). Zod schemas produce Persian
  validation messages. `src/lib/api/api-error.ts` maps FastAPI error shapes
  (string details and validation issue lists) to Persian messages and field
  labels, with Persian fallbacks for unknown details; raw API payloads and field
  names are unchanged. Toast, loading, empty, error, dialog, and ARIA labels are
  all Persian.
- **Tests**: Vitest queries assert the Persian UI labels/messages, plus
  `src/lib/utils/format.test.ts` covers Persian formatting/parsing, and
  `src/router.test.tsx` renders the real routes in jsdom with Persian queries.

## Build and Runtime Model

`vite.config.ts` uses `@solidjs/vite-plugin` in turnkey client mode
(`start: true`) and Tailwind CSS 4. `src/Document.tsx` provides the HTML shell
(metadata, theme initialization script, hydration script) while `src/App.tsx`
exports the root component. `vite build` produces:

- `dist/client/` — static HTML shell, hashed JS/CSS chunks, favicon. No server
  runtime is required.
- `dist/server/` — the prerender helper generated by the plugin; not needed for
  static hosting.

At runtime `App.tsx` validates configuration before rendering providers. If
`VITE_API_BASE_URL` is missing or invalid, a Persian configuration error screen
explains how to fix `.env` and the router/providers are not mounted.

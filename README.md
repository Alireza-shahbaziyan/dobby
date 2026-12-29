# Dobby

Dobby (دابی) is a production-ready administration dashboard for the **VeriDoc**
(وری‌داک) identity verification API. It provides cookie-based administrator
authentication, portrait detector threshold management, portrait preview and
verification, and document verification with trusted reference data.

The application is a client-side SolidJS 2.0 single-page application built with
Vite. The interface is **Persian (Farsi) only and RTL-first**, using the local
Pofak typeface, Persian numerals, and Persian calendar dates. All data comes from
the live VeriDoc API; no fake analytics or mock data are used in
production-facing features.

## Features

- **Cookie-based authentication**
  - Sign in with username and password against `POST /v1/auth/login`.
  - Session restoration on reload via `GET /v1/auth/me`.
  - HttpOnly cookie sessions — credentials and tokens are never stored in
    `localStorage`, and the cookie is never read from JavaScript.
  - Protected routes with redirect back to the requested page after login.
  - Automatic handling of expired sessions and HTTP 401 responses.
  - Logout via `POST /v1/auth/logout`.
- **Overview**
  - Navigation cards for every workspace and a summary of the current admin
    session, API base URL, and backend verification status.
- **Portrait Settings**
  - Displays and edits all eight portrait detector thresholds with sliders and
    numeric inputs, documented limits, and backend defaults.
  - Per-field reset to the backend default, discard local edits, and a confirmed
    backend reset to defaults.
  - Version-based optimistic concurrency: saves include the loaded version,
    HTTP 409 conflicts are surfaced clearly, never silently overwritten, and the
    admin can reload the latest settings.
  - Unsaved-change protection for in-app navigation and browser unload.
- **Portrait Preview**
  - Uploads one JPEG/PNG image (max 10 MB) with client-side type and size
    validation and an image preview.
  - Optional temporary threshold overrides sent as a JSON string; the preview
    never persists or applies configuration changes.
- **Portrait Verification**
  - Submits one image to `POST /v1/portrait` using the active saved thresholds.
  - Shows `has_portrait`, face confidence, and readable rejection reasons.
- **Document Verification**
  - Uploads one to five document images (JPEG/PNG, max 10 MB each) and builds the
    `reference` JSON string from validated identity fields.
  - Displays the complete verification response: overall decision, request ID,
    per-document type, confidence, decision, and field results.
  - Clearly communicates the current backend limitation: the endpoint is a stub
    that validates requests and always returns `uncertain`.
- **Persian localization, RTL & typography**
  - Persian-only interface (no language switcher): all labels, navigation,
    buttons, placeholders, validation messages, notifications, dialogs, loading
    and error states are in Persian.
  - Global `<html lang="fa" dir="rtl">`; RTL-aware logical layout utilities,
    right-side desktop sidebar, RTL mobile drawer, mirrored directional icons
    only, and `<bdi dir="ltr">` isolation for technical strings.
  - Local **Pofak** font family (`src/styles/Pofak`) loaded via `@font-face`
    with eight weights; no external font download.
  - User-facing numbers, confidence percentages, and dates use
    `Intl.NumberFormat('fa-IR')` / the Persian calendar; values sent to the API
    remain standard numeric/ASCII values.
- **Three complete themes**
  - Light (روشن), Dark (تیره), and Chocolate (شکلاتی) themes implemented with
    CSS variables, persisted in `localStorage`, defaulting to Light for
    first-time visitors. All themes share the same semantic tokens and Persian
    typography.
- **Responsive, accessible UI**
  - Custom Tailwind CSS 4 component system with semantic HTML, keyboard-friendly
    controls, focus rings, accessible dialogs, and toast notifications.
  - Desktop sidebar and RTL mobile navigation drawer.

## Technology Stack

- [SolidJS 2.0](https://v2.solidjs.com/) (`solid-js`, `@solidjs/web`)
- `@solidjs/router` 2.0
- `@solidjs/meta` 2.0
- TypeScript 7 (strict)
- Vite 8
- Tailwind CSS 4
- Local Pofak Persian font (`src/styles/Pofak/*.ttf`, bundled by Vite)
- Zod 4 for runtime schema validation
- Vitest 5 + `@solidjs/testing-library` + `@testing-library/jest-dom`
- Oxlint with `eslint-plugin-solid` (Solid 2 config)
- Bun for package management

## Prerequisites

- [Bun](https://bun.sh/) 1.4 or newer
- Node.js 22.12 or newer (required by `@solidjs/vite-plugin`)
- Network access to the VeriDoc API (`https://veridoc.ruff.ir`) or your own
  deployment of it

## Installation

```bash
bun install
cp .env.example .env
```

Edit `.env` if you need a different API base URL:

```env
VITE_API_BASE_URL=https://veridoc.ruff.ir
```

Only public, non-secret configuration belongs in `VITE_` variables because Vite
inlines them into the client bundle. Never put passwords, tokens, or other
secrets in `VITE_` variables.

The base URL is validated at application startup. If it is missing or invalid,
the application displays a configuration error screen instead of attempting API
requests.

## Development Commands

| Command                 | Description                                                        |
| ----------------------- | ------------------------------------------------------------------ |
| `bun run dev`           | Start the Vite dev server at `http://localhost:3000`               |
| `bun run build`         | Build the static client to `dist/client`                           |
| `bun run serve`         | Preview the production build locally                                |
| `bun run test`          | Run the Vitest suite once                                           |
| `bun run test:watch`    | Run Vitest in watch mode                                            |
| `bun run typecheck`     | Type-check the project with `tsc --noEmit`                         |
| `bun run lint`          | Lint `src` with Oxlint and the Solid 2 rules                        |

The backend CORS configuration allows the development origins
`http://localhost:3000` (the configured Vite port), `localhost:5173`–`5175`, and
their `127.0.0.1` equivalents. Keep the dev server on port `3000` or use one of
the listed origins.

## Environment Configuration

See `.env.example`:

```env
VITE_API_BASE_URL=https://veridoc.ruff.ir
```

`src/lib/config.ts` parses and validates the value: it must be an absolute
`http` or `https` URL without a query string or hash. Trailing slashes are
removed. The parsed value is used as the base for all API requests.

## Available Features

| Route                     | Feature              | Backend endpoint(s)                                              |
| ------------------------- | -------------------- | ---------------------------------------------------------------- |
| `/login`                  | Sign in              | `POST /v1/auth/login`, session check via `GET /v1/auth/me`       |
| `/`                       | Overview             | —                                                                 |
| `/portrait/settings`      | Portrait Settings    | `GET/PUT /v1/admin/portrait/settings`, `POST .../settings/reset` |
| `/portrait/preview`       | Portrait Preview     | `POST /v1/admin/portrait/preview`                                 |
| `/portrait/verification`  | Portrait Verification| `POST /v1/portrait`                                               |
| `/documents/verification` | Document Verification| `POST /v1/verify`                                                 |

All routes except `/login` are protected. Unauthenticated visitors are
redirected to `/login?redirect=...`.

## Build and Deployment

```bash
bun run build
```

`vite build` emits a purely static site to `dist/client` (the prerendered HTML
shell, hashed assets, and `index.html`). Deploy `dist/client` to any static host
that serves the SPA fallback (`index.html`) for unknown paths, with HTTPS in
production so the API's `Secure` session cookie works.

The frontend does not define or set authentication cookies; the VeriDoc API owns
the session cookie and CORS allowlist. In production, serve the app from one of
the origins allowed by the backend's `CORS_ALLOW_ORIGINS`.

## Backend Limitations

- **Document verification is currently a stub.** `POST /v1/verify` validates
  images and reference data, then always returns `decision: "uncertain"` with
  `document_type: "unknown"` and empty `fields`. The UI presents this as an
  informational limitation, not an error.
- **No registration endpoint exists.** Admin accounts are provisioned by the
  backend; Dobby intentionally provides only a sign-in page.
- **Portrait checks depend on the active backend detector configuration.** The
  active thresholds can be viewed and changed in Portrait Settings.

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — application architecture,
  directory structure, state management, API client, authentication flow, and
  routing.
- [`docs/API.md`](docs/API.md) — VeriDoc API reference used by the frontend,
  including schemas, multipart conventions, error handling, and version
  conflicts.
- [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md) — themes, design tokens,
  typography, spacing, and component/interaction conventions.
- [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) — development workflow, code
  conventions, testing, linting, and build/deployment guidance.

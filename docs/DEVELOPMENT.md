# Development Guide

## Getting Started

```bash
bun install
cp .env.example .env
bun run dev
```

The Vite dev server listens on `http://localhost:3000` (see `vite.config.ts`).
This origin is allowed by the VeriDoc API's development CORS configuration,
along with ports 5173–5175 and the matching `127.0.0.1` origins. Cross-origin
cookies work with `credentials: 'include'`; if requests fail with CORS or 401
errors, confirm the browser origin is in the backend's allowlist and that you
are using the API over HTTPS as configured.

## Commands

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start Vite dev server with HMR and Solid diagnostics on port 3000 |
| `bun run build` | Build static production client to `dist/client` |
| `bun run serve` | Preview the production build locally |
| `bun run test` | Run all Vitest tests once (`vitest run`) |
| `bun run test:watch` | Run Vitest in watch mode |
| `bun run typecheck` | Run strict TypeScript checking (`tsc --noEmit`) |
| `bun run lint` | Run Oxlint with `eslint-plugin-solid` v2 rules |

## Development Workflow

1. Create/update types and Zod schemas in the feature's `*.types.ts` or
   `*.schema.ts`.
2. Add or update service functions in `*.service.ts`, using the shared
   `apiClient` and response schemas.
3. Put stateful business logic in a store factory (`*.store.ts`) with signals
   and memos; keep components focused on rendering and event dispatch.
4. Build UI with existing primitives from `src/components/ui` and semantic theme
   tokens. Add reusable primitives there rather than duplicating styles.
5. Add or update tests alongside the changed module and run the verification
   commands below.

### Verification before completion

```bash
bun run lint
bun run test
bun run build
```

`bun run typecheck` is also recommended; the project is strict TypeScript with no
`any`.

## Code Conventions

### SolidJS 2.0 rules

This project uses SolidJS 2.0 (`solid-js` 2.0.6, `@solidjs/web` 2.0.6,
`@solidjs/router` 2.0.1). Do not apply Solid 1.x or React patterns:

- **Props are read, not destructured.** Use `props.name` in JSX; at call sites
  pass values (`value={count()}`), not accessors, unless an API explicitly takes
  an accessor (e.g. `useLinkState(() => props.href)`).
- **`createEffect` takes two functions** `(compute, apply)` or an options
  object (`{ effect, error }`); the single-argument 1.x form does not exist.
- **Lifecycle setup uses `onSettled`** returning a cleanup callback; `onCleanup`
  is for reactive computations/library code.
- **Control flow uses `Show`, `Switch`/`Match`, `For`, `Loading`, `Errored`,
  `Repeat`, `Reveal`** from Solid, and `Portal`, `dynamic`, `Dynamic` from
  `@solidjs/web`. `Index`, `Suspense`, `ErrorBoundary`, `mergeProps`,
  `splitProps`, `onMount`, `classList`, `use:` directives, and `solid-js/store`
  imports do not exist in the 2.0 API used here.
- **Stores** use the draft-style setter from `solid-js` (`setStore(s => { ... })`)
  if a store is introduced; current feature state uses signals/memos.
- **Signals read after write lag until flush.** Code that performs multiple
  sequential updates in one turn uses functional updaters
  (`setDraft(current => ...)`). In tests call `flush()` before asserting on
  signal updates.
- **Write from event handlers, `onSettled`, or async actions**, not component
  bodies or memo/effect compute functions.
- **Props/attributes**: lowercase HTML attributes (`tabindex`, `autocomplete`,
  `maxlength`), camelCase event handlers (`onClick`, `onInput`, `onKeyDown`),
  `class` instead of `className`, and array/object `class` forms for conditional
  styling.
- **Avoid early returns in components** when reactive values are involved; use
  `<Show>`, `<Switch>`, or helper components (`eslint-plugin-solid` enforces
  this as a warning).
- **Portals** must be tested via `within(baseElement)` because portal content
  mounts under `document.body`, outside the render container.

### Persian localization, RTL, and typography

- **Persian only**: all user-facing text — labels, navigation, buttons,
  placeholders, validation messages, API error messages, toasts, dialogs,
  loading/empty/error states, ARIA labels, and title metadata — is Persian.
  There is no language switcher or English fallback UI. Technical identifiers,
  API field names, TypeScript variables, function names, and code comments stay
  in English.
- **API contract unchanged**: never translate or rename request/response fields;
  keep numeric values as JavaScript numbers when calling the API.
- **Document direction**: `src/Document.tsx` sets `<html lang="fa" dir="rtl">`.
  Do not override direction locally except for intentional LTR-isolated
  technical values (`dir="ltr"` on numeric inputs/URLs or `<bdi dir="ltr">` for
  Latin strings inside Persian sentences).
- **Logical CSS only**: use Tailwind logical utilities (`ms-*`, `me-*`, `ps-*`,
  `pe-*`, `start-*`, `end-*`, `border-s`/`border-e`, `text-start`/`text-end`)
  instead of `ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left`,
  or `text-right`. Keep RTL behavior in the single shared implementation rather
  than creating separate RTL components/themes.
- **Typography**: Pofak is defined via `@font-face` in `src/App.css` using the
  local files in `src/styles/Pofak/` (Thin 100, UltraLight 200, Light 300,
  Regular 400, Medium 500, DemiBold 600, ExtraBold 700, Black 900). Do not add
  external fonts. Avoid letter-spacing utilities (`tracking-*`) and `uppercase`
  on Persian text; use weight/size hierarchy instead. Use `font-mono` only for
  technical Latin identifiers, not for Persian user data.
- **Numbers, dates, parsing**: use helpers from `src/lib/utils/format.ts`:
  `formatNumber`/`formatPercent` (`Intl.NumberFormat('fa-IR')`),
  `formatDateTime` (Persian calendar), `toPersianDigits`/`toLatinDigits`,
  `parseLocalizedNumber` for typed numeric input, and `referenceFieldLabel`/
  `thresholdFieldLabel`/`documentTypeLabel` for Persian labels. Numeric inputs
  use `type="text" inputmode="decimal" dir="ltr"` with Persian digit display and
  parse back to numbers; identifier fields normalize Persian digits to ASCII
  before validation/submission.
- **Icons**: mirror directional icons only when meaning requires it in RTL
  (currently `IconLogout`, `IconRotateCcw`, `IconRefresh` via `.icon-flip-rtl`,
  and `IconArrowLeft` in the overview link). Do not mirror non-directional
  icons.
- **Error localization**: client-generated errors and validation schemas are
  Persian; `src/lib/api/api-error.ts` translates/maps FastAPI details, known
  validation messages, and field names into Persian, with Persian fallbacks for
  unknown backend messages. Keep new server-message mappings there.
- **Tests**: query the Persian UI labels/messages (for example
  `getByRole('button', { name: 'ذخیره تغییرات' })`), not English translations.
  Portal dialogs must be queried via `within(baseElement)` in component tests.

### TypeScript and validation

- Strict TypeScript is enabled (`strict: true`); the codebase avoids `any`.
- Use `import type` for type-only imports and `type` exports where appropriate.
- Runtime validation uses Zod 4 schemas for API responses and form payloads.
  Backend constraints are mirrored in client schemas (e.g. threshold ranges,
  `min_face_height_ratio < max_face_height_ratio`, reference field formats and
  lengths, login limits).
- Multipart JSON fields (`thresholds`, `reference`) are serialized with
  `JSON.stringify` before appending; never send nested objects.

### API and state boundaries

- UI components never call `fetch` directly; service modules handle all HTTP.
- `src/lib/api/endpoints.ts` is the single source of endpoint paths.
- Services accept an optional `ApiClient`/service dependency for test injection.
- Shared app state is limited to theme, toasts, and auth contexts. Avoid adding
  global state for page-local concerns.
- Never add hardcoded palette colors inside components; add or use semantic
  tokens in `src/App.css`.

### Error and loading UX

- Every async action exposes a loading/busy state and renders inline errors with
  `getErrorMessage(error)` plus toast notifications where appropriate.
- Never treat an API error or an `uncertain` verification result as approval.
- Validation messages should be specific and accessible (`aria-invalid`,
  `aria-describedby`, `role="alert"` where live).

## Testing

Vitest is configured in `vite.config.ts` with the `jsdom` environment,
`globals: false`, `isolate: false`, and `vitest-setup.ts` (registers
`@testing-library/jest-dom` matchers and a `window.scrollTo` stub for jsdom).
Tests live next to the code they cover as `*.test.ts` / `*.test.tsx`.

Because `isolate: false` shares module state across test files in a worker,
tests reset `localStorage`, `document.documentElement.dataset.theme`, globals,
and router history in `beforeEach`/`afterEach` where relevant.

Tests must not depend on the live backend. Mocking strategy:

- **API client tests** inject a mock `fetchImpl` into `createApiClient` and
  assert headers, `credentials: 'include'`, JSON/FormData bodies, error mapping,
  schema failures, and 401 handler behavior.
- **Service tests** inject the mock fetch client to verify endpoints, multipart
  field names, JSON-string fields, and request bodies.
- **Store tests** inject mock `AuthService` / `PortraitService` objects and call
  actions directly; `flush()` is called before assertions.
- **Component tests** use `@solidjs/testing-library` (`render`, `fireEvent`,
  `cleanup`, `within`) with real event handlers and injected callbacks. Tests
  requiring providers wrap components in `ThemeContext`/real providers as
  needed.
- **Integration tests** (`src/router.test.tsx`) render the real router with a
  test auth context, stub `VITE_API_BASE_URL` and `globalThis.fetch`, and verify
  protected redirects, login redirect, app shell/logout, and the settings page
  load/save flow.

Current test coverage highlights:

- Login form validation, password visibility toggle, loading state, server error
  display — all asserted with Persian labels/messages.
- Auth store restore/login/logout/401-expiry behavior and `/me` deduplication.
- API client request/response/error/401/schema behavior, Persian error
  localization (including version conflicts and upload errors), and config
  validation.
- Portrait threshold validation (Persian messages), complete update payload
  construction, preview override parsing (including Persian digits), settings
  store save/conflict/reset/load-error flows.
- Multipart service contracts for preview, portrait check, and verification.
- Reference JSON construction, Persian digit normalization, and Persian
  validation rules.
- Image file type/size/count validation (Persian messages) and selection
  behavior.
- Persian number/percent/date formatting, localized number parsing, and label
  helpers (`format.test.ts`).
- Theme defaults, switching, and persistence; Persian theme selector labels.
- Reusable UI components: ConfirmDialog (accessibility, Persian default actions,
  Escape, busy state), Button loading state, Alert roles, PortraitResult
  rendering in Persian.
- Router protection and settings save payload with mocked fetch, using Persian
  headings/labels; unsaved-change navigation guard dialog; persisted theme.

## Linting

Oxlint is configured in `oxlint.config.ts` with `eslint-plugin-solid`'s
`configs/v2` settings and rules. Run with:

```bash
bun run lint
```

`ignorePatterns` skips generated files and `dist`. Fix lint errors/warnings in
source rather than suppressing Solid reactivity diagnostics.

## Build and Deployment

```bash
bun run build
bun run serve
```

- `vite build` emits a purely static site in `dist/client` with hashed JS/CSS
  chunks, hashed Pofak `.ttf` font assets, and a prerendered HTML shell
  (`index.html`, including `<html lang="fa" dir="rtl">`). No Node server is
  required in production.
- Configure the production build environment with `VITE_API_BASE_URL` (set in
  `.env`, `.env.production`, or the hosting platform's build environment). The
  value is inlined at build time; rebuild when it changes.
- Serve `dist/client` over HTTPS so the API's `Secure` session cookie works.
- Configure the static host to rewrite unknown paths to `index.html` (SPA
  fallback) so client-side routes such as `/portrait/settings` work on reload.
- The frontend origin must be present in the backend's `CORS_ALLOW_ORIGINS`
  allowlist; the API sends credential headers and rejects wildcard origins.
- Do not add secrets to `VITE_` variables: they are embedded in the client
  bundle.

## Troubleshooting

- **Configuration error screen**: `VITE_API_BASE_URL` is missing or invalid.
  Copy `.env.example` to `.env` and restart the dev server or rebuild.
- **401 immediately after login**: check that the app origin is allowed by the
  backend CORS config, the browser accepts the session cookie (HTTPS/Secure in
  production, SameSite behavior across origins), and requests use
  `credentials: 'include'` (handled by the API client).
- **Network error messages**: verify connectivity to `VITE_API_BASE_URL` and
  that the API is running (`/health` is public).
- **Portrait settings save conflict**: another administrator changed the
  settings; use **بارگذاری آخرین تنظیمات** (Reload latest settings) in the
  conflict alert before saving again.
- **Document verification always returns uncertain**: expected while the backend
  verification pipeline is a stub; see `docs/API.md` (the Persian UI labels this
  result «غیرقطعی» and explains the limitation).
- **Persian font not applied**: confirm the `src/styles/Pofak/*.ttf` files are
  present and that `@font-face` declarations in `src/App.css` were not removed;
  the production build should emit the font files under `dist/client/assets/`.
- **Mixed-direction numbers/URLs look broken**: wrap technical Latin content in
  `<bdi dir="ltr">` (or `dir="ltr"` for inputs) and keep surrounding text RTL.

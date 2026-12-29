# Design System

Dobby's interface is a minimal, functional Persian administration console
designed for comfortable extended use across desktop, tablet, and mobile. The
entire UI is Persian and right-to-left: the document is rendered as
`<html lang="fa" dir="rtl">`, uses the local Pofak typeface, and formats
user-facing numbers, percentages, and dates with Persian locale conventions.
Styling uses Tailwind CSS 4 utilities mapped to semantic CSS variables; no
component hardcodes palette colors, and all three themes update the entire
application through the `data-theme` attribute on `<html>`.

## Theme Architecture

- Tokens live in `src/App.css` as CSS custom properties on `:root` (Light
  default) and `:root[data-theme='dark']` / `:root[data-theme='chocolate']`.
- Tailwind utilities are generated from those tokens with `@theme inline`
  (for example `--color-bg: var(--bg)` enables `bg-bg`, `text-fg`,
  `border-border`, `bg-surface`, `bg-primary`, `text-muted`, etc.).
- `src/lib/theme/theme.ts` defines the `Theme` union, theme metadata, storage
  key `dobby.theme`, `readStoredTheme`, `applyTheme`, and the theme store.
  Switching themes updates `document.documentElement.dataset.theme` and
  `color-scheme`, and persists the choice in `localStorage`.
- Light is the default for first-time visitors or invalid stored values.
- `src/Document.tsx` includes a small inline script that reads `dobby.theme` and
  sets `data-theme` before first paint to avoid a light-theme flash on reload.
- `ThemeSelector` in the application header is a native `<select>` labeled
  «رنگ قالب» listing the Persian theme names روشن (Light), تیره (Dark), and
  شکلاتی (Chocolate).

### Shared semantic tokens

| Token | Purpose |
| --- | --- |
| `--bg` | Page background |
| `--surface` | Cards, sidebar, header, inputs |
| `--surface-elevated` | Nested panels, hover surfaces, pressed areas |
| `--primary` / `--primary-hover` / `--primary-soft` | Brand actions, active links, focus accents |
| `--on-primary` | Text/icon color on primary fills |
| `--accent` | Theme accent (used sparingly; e.g. chocolate palette) |
| `--fg` | Primary text |
| `--muted` | Secondary text, hints, metadata |
| `--border` / `--border-strong` | Dividers, card borders, input borders |
| `--danger` / `--danger-soft` / `--danger-fg` | Error states, destructive actions, rejection badges |
| `--success` / `--success-soft` / `--success-fg` | Accepted states, success badges |
| `--warning` / `--warning-soft` / `--warning-fg` | Warnings, uncertain results, conflicts |
| `--ring` | Focus ring color |
| `--overlay` | Modal/drawer backdrop |
| `--elevation-card` / `--elevation-popover` | Card elevation vs. overlay elevation; mapped to the `shadow-card` / `shadow-popover` utilities via `@theme inline` |

## Color Palettes

### Light (default)

| Token | Value |
| --- | --- |
| Background | `#F8FAFC` |
| Surface | `#FFFFFF` |
| Surface elevated | `#FFFFFF` |
| Primary | `#4F46E5` |
| Primary hover | `#4338CA` |
| Primary soft | `#EEF2FF` |
| On primary | `#FFFFFF` |
| Accent | `#6366F1` |
| Text | `#0F172A` |
| Muted | `#64748B` |
| Border | `#E2E8F0` |
| Border strong | `#CBD5E1` |
| Danger / soft / fg | `#DC2626` / `#FEF2F2` / `#991B1B` |
| Success / soft / fg | `#059669` / `#ECFDF5` / `#065F46` |
| Warning / soft / fg | `#B45309` / `#FFFBEB` / `#92400E` |
| Ring | `#6366F1` |
| Overlay | `rgba(15, 23, 42, 0.5)` |

### Dark

| Token | Value |
| --- | --- |
| Background | `#0B1120` |
| Surface | `#111827` |
| Surface elevated | `#1E293B` |
| Primary | `#818CF8` |
| Primary hover | `#A5B4FC` |
| Primary soft | `rgba(129, 140, 248, 0.14)` |
| On primary | `#0B1120` |
| Accent | `#A5B4FC` |
| Text | `#F1F5F9` |
| Muted | `#94A3B8` |
| Border | `#334155` |
| Border strong | `#475569` |
| Danger / soft / fg | `#F87171` / `rgba(248,113,113,0.12)` / `#FCA5A5` |
| Success / soft / fg | `#34D399` / `rgba(52,211,153,0.12)` / `#6EE7B7` |
| Warning / soft / fg | `#FBBF24` / `rgba(251,191,36,0.12)` / `#FDE68A` |
| Ring | `#A5B4FC` |
| Overlay | `rgba(2, 6, 23, 0.7)` |

### Chocolate

| Token | Value |
| --- | --- |
| Background | `#211712` |
| Surface | `#30221B` |
| Surface elevated | `#3D2B21` |
| Primary | `#C58B5B` |
| Primary hover | `#D49B6A` |
| Primary soft | `rgba(197, 139, 91, 0.16)` |
| On primary | `#211712` |
| Accent | `#E4B985` |
| Text | `#F7EDE3` |
| Muted | `#B9A394` |
| Border | `#584132` |
| Border strong | `#6F5441` |
| Danger / soft / fg | `#F08A7A` / `rgba(240,138,122,0.13)` / `#F8B4A8` |
| Success / soft / fg | `#8FC79A` / `rgba(143,199,154,0.13)` / `#B7DEC0` |
| Warning / soft / fg | `#E4B985` / `rgba(228,185,133,0.14)` / `#F0D4B0` |
| Ring | `#E4B985` |
| Overlay | `rgba(18, 10, 6, 0.72)` |

All themes define `color-scheme` so native controls (selects, number inputs,
scrollbars) match the active theme. All three palettes are unchanged for the
Persian/RTL version; contrast and typography work identically across themes.

## Typography

### Pofak font family

The local **Pofak** font files in `src/styles/Pofak/` are declared in
`src/App.css` with `@font-face` (`format('truetype')`, `font-display: swap`).
No external font is downloaded or installed.

| File | Declared weight | Role |
| --- | --- | --- |
| `Pofak-Tanin.ttf` | 100 | Thin |
| `Pofak-Ultralight.ttf` | 200 | UltraLight |
| `Pofak-Light.ttf` | 300 | Light |
| `Pofak- Regular.ttf` | 400 | Regular / body text |
| `Pofak-Medium.ttf` | 500 | Medium / form labels, buttons, nav items |
| `Pofak-DemiBold.ttf` | 600 | DemiBold / section headings, semibold |
| `Pofak-ExtraBold.ttf` | 700 | Bold headings/actions |
| `Pofak- Black.ttf` | 900 | Black |

- **Sans stack** (`--font-sans-stack`, exposed as `font-sans`): `'Pofak',
  ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI',
  Roboto, 'Helvetica Neue', Arial, sans-serif`. Pofak is the primary font
  everywhere, including numeric inputs and Persian digits.
- **Mono stack** (`--font-mono-stack`, exposed as `font-mono`): `ui-monospace,
  SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace`, used
  only for technical Latin identifiers (endpoint paths, API base URL, request
  IDs, raw enum codes, environment snippets) wrapped in `<bdi dir="ltr">`. User
  data such as extracted Persian names and configuration values uses Pofak, not
  the mono stack.
- Base body text uses `line-height: 1.75` and `text-align: start` for readable
  Persian paragraphs.
- **No letter-spacing (`tracking-*`) or `uppercase` transforms on Persian
  text**; letter-spacing is avoided so Persian letter joining and word shapes
  stay natural. Headings use weight and size, not tracking, for hierarchy.

### Typography scale

| Element | Classes |
| --- | --- |
| Page heading | `text-2xl font-semibold` |
| Login hero heading | `text-3xl font-semibold leading-tight` |
| Section/card heading | `text-base font-semibold` |
| Body/descriptions | `text-sm leading-relaxed` |
| Form labels | `text-sm font-medium` |
| Buttons | `text-sm font-medium` (large buttons `text-sm`, small `text-xs`) |
| Navigation items | `text-sm font-medium` |
| Sidebar section labels | `text-[11px] font-semibold text-muted` |
| Captions, hints, errors | `text-xs` (errors `font-medium text-danger`) |
| Metadata labels | `text-xs font-medium text-muted` |
| Data/readouts (thresholds, percentages, versions) | `text-sm font-medium tabular-nums` with Persian digits |
| Technical code/URLs | `font-mono` with `dir="ltr"` / `<bdi>` |

## RTL Layout and Bidirectional Text

- **Global direction**: `Document.tsx` outputs `<html lang="fa" dir="rtl">`; the
  prism shell preserves it. `body` uses `text-align: start`.
- **Logical properties only**: layout code uses logical Tailwind utilities:
  `ms-*`/`me-*`, `ps-*`/`pe-*`, `start-*`/`end-*`, `border-s`/`border-e`,
  `text-start`/`text-end`. Physical `ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`,
  `right-*`, `text-left`, and `text-right` are not used in components.
- **Sidebar and drawer**: in RTL the inline start is the right side, so the
  desktop sidebar (first grid column) renders on the right with `border-e`. The
  mobile drawer is anchored `inset-y-0 start-0` (right edge) with `border-e`; its
  close button is positioned at `end-3` (left edge of the drawer).
- **Header and controls**: the theme selector places its palette icon at
  `start-2.5`, chevron at `end-2.5`, and uses `ps-8 pe-8`; the text-field suffix
  (password visibility toggle) is anchored `end-0` with `pe-10` input padding.
  Sliders are `direction: rtl` so minimum is on the right and maximum on the
  left; numeric threshold inputs are `dir="ltr"` with centered text to keep
  decimal values stable.
- **Dialogs, toasts, selects**: portals inherit document direction. Dialog
  titles/body align right; actions are placed at logical end (`justify-end`);
  toast viewport is anchored `inset-x-0 bottom-0` with `items-end`; the native
  `<select>` is styled with logical padding and custom chevron.
- **Icons**: directional icons are mirrored only when their meaning requires it
  (`IconLogout`, `IconRotateCcw`, `IconRefresh` via the `.icon-flip-rtl` utility
  that applies `scaleX(-1)` under `[dir='rtl']`, and the overview link uses
  `IconArrowLeft` with a leftward hover shift). Non-directional icons (eye,
  lock, upload, file, trash, shield, face scan, sliders, palette, close, menu)
  are not mirrored.
- **Bidirectional isolation**: technical Latin text inside Persian sentences is
  wrapped in `<bdi dir="ltr">` (endpoint paths with method, `HttpOnly`,
  `SameSite`, `OCR`, `stub`, usernames, filenames, raw reason/document codes,
  request IDs, API base URL, `.env` snippets). Numeric fields and Latin
  usernames are isolated via `dir="ltr"` where needed; the surrounding Persian
  labels remain RTL.

## Numbers, Dates, and Mixed Content

- **Persian numerals**: user-facing numbers, confidence percentages, version
  numbers, counts, file sizes, and threshold readouts use
  `Intl.NumberFormat('fa-IR', …)` (`formatNumber`, `formatPercent`) or
  `toPersianDigits`.
- **Persian calendar**: update timestamps use
  `Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short',
  calendar: 'persian' })` via `formatDateTime`; empty timestamps display
  «هرگز به‌روزرسانی نشده».
- **Inputs & API safety**: numeric threshold and override inputs display Persian
  digits (for example `۰٫۸`) and accept Persian or Latin digits with `٫` or `.`
  as decimal separator via `parseLocalizedNumber`. The parsed JavaScript number
  is what gets stored and sent to the API. Reference fields `national_id`,
  `birth_date`, and `birth_certificate_number` normalize Persian/Arabic-Indic
  digits to ASCII digits before validation and JSON serialization, so API
  payloads keep their documented format and numeric values.
- **Technical values**: API response values, `version` integers in payloads,
  request IDs, endpoint paths, and code snippets are never converted before
  sending; when displayed as technical identifiers they keep their original
  representation inside LTR isolation.

## Responsive RTL Behavior

- Desktop (`lg` and above): two-column grid `260px | 1fr` in RTL order, meaning
  the sidebar is on the right and main content on the left.
- Tablet/mobile: the sidebar collapses into the header menu button; the drawer
  slides from the inline start (right) side, closes on Escape/backdrop/navigation,
  and locks body scroll while open. Header user details collapse while the theme
  selector, avatar, and logout action remain available.
- Cards, form grids, threshold controls, and document preview grids reflow from
  multi-column to single-column without changing direction or alignment rules.

## Spacing, Shape, and Elevation

- Layout spacing uses Tailwind's 4px-based scale (`gap-2`–`gap-6`, `p-4`–`p-8`).
- Cards and dialogs: `rounded-2xl`, `border border-border`, `bg-surface`, and
  `shadow-card` (dialogs/toasts use `shadow-popover`).
- Nested panels and inputs: `rounded-xl` / `rounded-lg`.
- Buttons, inputs, selects: `rounded-lg`; badges and toasts pills use
  `rounded-full` / `rounded-xl` as appropriate.
- Form controls share a consistent height/padding (`px-3 py-2 text-sm`; buttons
  have `sm`, `md`, and `lg` sizes).
- Focus styling uses a consistent semantic ring: `focus-visible:outline-2
  focus-visible:outline-offset-2 focus-visible:outline-ring` or
  `focus:ring-2 focus:ring-ring/30` for inputs.
- Interactive transitions are limited to color/opacity/transform micro-effects;
  no decorative animations or glassmorphism.

## Component Conventions

Reusable primitives live in `src/components/ui/`:

- **Button** — variants `primary`, `secondary`, `danger`, `ghost`; sizes `sm`,
  `md`, `lg`; `loading` disables the button, sets `aria-busy`, and shows a
  spinner. Defaults to `type="button"`; callers pass `type="submit"` for forms.
- **Card** — bordered surface with shadow; padding is applied by each usage
  (`p-5 sm:p-6` for main panels).
- **Alert** — variants `info`, `success`, `warning`, `danger`; optional `title`;
  uses `role="alert"` for danger/warning and `role="status"` otherwise; icon and
  soft background per variant.
- **Badge** — variants `neutral`, `primary`, `success`, `danger`, `warning`;
  compact pill for statuses, versions, counts, and reasons.
- **TextField** — Persian label, input, optional hint/error/required marker,
  optional `dir` override for numeric/technical fields, optional suffix slot at
  logical end (used by the password visibility toggle), `aria-invalid` and
  `aria-describedby` wiring, `createUniqueId` fallback for the input id.
- **Modal / ConfirmDialog** — portal-rendered RTL dialog with `role="dialog"`,
  `aria-modal`, `aria-labelledby`, optional description, Escape/overlay close
  (suppressed while `busy`), focus moved into the panel, Tab cycling, focus
  restoration, body scroll lock, and Persian confirm/cancel actions (defaults
  «تأیید» / «انصراف»).
- **Spinner / FullPageLoader** — accessible loading indicators; full-page
  loader used for session checks, redirects, and lazy-route fallbacks.
- **FileDropzone** — native file input (visually hidden but focusable) with
  label click/drag-drop support, JPEG/PNG accept filter, single/multiple modes.
- **SelectedImages** — preview list. Single-file mode (`columns={1}`) shows a
  large contained preview; multi-file mode shows thumbnails with Persian name,
  Persian file size, and Persian-labeled remove buttons.
- **ToastProvider** — portal-rendered Persian notifications at the logical end
  of the bottom edge (`items-end`); success and info auto-dismiss after 5s,
  errors after 8s; each toast has a Persian dismiss button («بستن اعلان») and
  appropriate live-region role.
- **Icons** — inline SVG stroke icons (`src/components/ui/icons.tsx`) using
  `currentColor`; no icon dependency. Directional icons intended for RTL are
  mirrored via `.icon-flip-rtl`.
- **PageHeader** — Persian title, optional description, and action slot.
- **BrandMark** — Dobby monogram (دابی) used on login, sidebar, 404, and config
  error screens.

Conventions:

- Props are read via `props.x`; components do not destructure reactive props.
- Conditional classes use array/object forms (`class={['base', { active: x() }]}`)
  rather than string concatenation.
- Components use semantic HTML (`header`, `nav`, `main`, `section`, `article`,
  `form`, `label`, `button`, `dl/dt/dd`, lists) and explicit Persian labels/ARIA
  where needed.
- Modals render through `Portal` from `@solidjs/web`.
- No React-style patterns (`className`, hooks, `classList`, JSX `use:`).
- All user-facing strings, placeholders, validation and error messages, toast
  texts, ARIA labels, and empty/loading states are Persian. Technical identifiers
  in code stay English.

## Interaction Patterns

- **Loading**: route-level lazy loading uses a `<Loading>` boundary; session
  restoration and redirects use `FullPageLoader` with Persian messages; data
  loads show inline spinner states (e.g. «در حال بارگذاری تنظیمات پرتره…»);
  action buttons show `loading` spinners and disable to prevent duplicate
  requests.
- **Errors**: API errors are mapped by `getErrorMessage` to Persian messages
  and shown inline in `<Alert variant="danger">` near the relevant form/action,
  with Persian toast notifications for save/reset/logout outcomes. Validation
  errors appear under fields (`aria-describedby`, `aria-invalid`) and as
  form-level alerts for cross-field rules.
- **Unsaved changes**: the settings page tracks dirtiness against the loaded
  baseline. Internal navigation is intercepted with a Persian confirmation
  dialog («خروج با تغییرات ذخیره‌نشده؟» with «ماندن در صفحه» / «خروج از صفحه»);
  browser unload triggers `beforeunload`.
- **Destructive/remote actions**: global reset opens a Persian confirmation
  dialog explaining that backend defaults will be restored and applied
  immediately, and requires explicit confirmation; it is disabled during
  busy/conflict states.
- **Version conflicts**: a warning alert replaces silent saving; saving/resetting
  is disabled until the admin clicks **بارگذاری آخرین تنظیمات** (Reload latest
  settings), which replaces the local draft with the latest server state.
- **Theme switching**: immediate across the app; persists to `localStorage`;
  header selector remains available on every authenticated page (and login page
  inherits the persisted theme).
- **Responsive navigation**: desktop shows a sticky 260px sidebar at the inline
  start (right in RTL); below the `lg` breakpoint a header menu button opens a
  start-anchored drawer with backdrop, Escape-to-close, scroll lock, and
  auto-close on navigation. Header user text collapses on narrow screens while
  the Persian theme selector, avatar, and «خروج از حساب» action remain usable.

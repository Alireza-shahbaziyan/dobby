# VeriDoc API Integration

This document describes the VeriDoc API as consumed by Dobby. It is based on the
OpenAPI specification published at
[`https://veridoc.ruff.ir/openapi.json`](https://veridoc.ruff.ir/openapi.json).

## Base URL

Configured through the public environment variable:

```env
VITE_API_BASE_URL=https://veridoc.ruff.ir
```

`src/lib/config.ts` validates that the value is an absolute `http`/`https` URL
without query or hash and strips trailing slashes. All endpoint paths below are
relative to this base URL.

## Authentication Mechanism

- Login: `POST /v1/auth/login` with JSON credentials.
- The backend starts a server-side session and sets an `HttpOnly` cookie named
  `veridoc_session` (name configurable server-side), with `Path=/`,
  `SameSite=Lax` by default, and `Secure` when TLS/production settings require
  it. The raw token is never returned in the response body.
- Every frontend request is sent with `credentials: 'include'`; the browser
  stores and attaches the cookie automatically. The frontend never reads the
  cookie or stores credentials/tokens in browser storage.
- `GET /v1/auth/me` returns the current admin or `401` when the session is
  missing, expired, revoked, or the account is inactive. It is called once on
  startup to restore authentication state.
- `POST /v1/auth/logout` is idempotent, deletes the server-side session if
  present, clears the cookie, and returns `204`.
- All `/v1` endpoints except login and logout require a valid admin session
  cookie (`401` otherwise).
- CORS is configured server-side with an explicit origin allowlist and
  credentials; wildcard `*` is not used. Development origins include
  `localhost`/`127.0.0.1` ports 3000 and 5173–5175.

## Endpoints Used by Dobby

| Method | Path                                | Auth | Purpose |
| ------ | ----------------------------------- | ---- | ------- |
| `POST` | `/v1/auth/login`                    | No   | Start admin session |
| `GET`  | `/v1/auth/me`                       | Cookie | Restore current admin |
| `POST` | `/v1/auth/logout`                   | Optional/idempotent | End session |
| `GET`  | `/v1/admin/portrait/settings`       | Yes  | Read thresholds, defaults, version |
| `PUT`  | `/v1/admin/portrait/settings`       | Yes  | Replace all thresholds with version check |
| `POST` | `/v1/admin/portrait/settings/reset` | Yes  | Restore backend defaults with version check |
| `POST` | `/v1/admin/portrait/preview`        | Yes  | Evaluate image with optional temporary overrides |
| `POST` | `/v1/portrait`                      | Yes  | Check portrait acceptance with active thresholds |
| `POST` | `/v1/verify`                        | Yes  | Verify documents against reference data (stub) |

Public health endpoints `/health` and `/health/db` exist in the API but are not
used by the dashboard.

## Authentication Endpoints

### `POST /v1/auth/login`

Request (`application/json`):

```json
{
  "username": "admin",
  "password": "••••••••"
}
```

Validation: `username` 1–100 characters (surrounding whitespace trimmed by the
backend); `password` 1–256 characters. No extra fields.

Response `200`: `AdminResponse`

```json
{ "id": 1, "username": "admin" }
```

Also sets the `Set-Cookie` session cookie.

Errors: `401` (`{"detail":"Invalid username or password."}` — same message for
all credential failures), `422` validation error list, `500`.

### `GET /v1/auth/me`

Response `200`: `AdminResponse`. `401`: `{"detail":"Not authenticated."}`.

### `POST /v1/auth/logout`

Request body: none. Response `204` with no body; clears cookie. Works even
without a valid session.

## Portrait Settings Endpoints

### `GET /v1/admin/portrait/settings`

Response `200`: `PortraitSettingsResponse`

```json
{
  "settings": { "...": "eight thresholds" },
  "defaults": { "...": "eight backend defaults" },
  "version": 0,
  "updated_at": null
}
```

- `version` is an integer ≥ 0 used for optimistic concurrency. `0` means no
  settings have been stored and configured defaults are active.
- `updated_at` is a UTC date-time string or omitted/null when nothing is stored.
- Errors: `401`, `500` if the database is unreachable.

### `PortraitThresholds` schema

All eight keys are required; extra keys are rejected.

| Key                          | Type    | Constraints                              | Default |
| ---------------------------- | ------- | ---------------------------------------- | ------- |
| `face_confidence_threshold`  | number  | `0 <= value <= 1`                        | `0.80`  |
| `glasses_confidence_threshold` | number | `0 <= value <= 1`                       | `0.50`  |
| `smile_confidence_threshold` | number  | `0 <= value <= 1`                        | `0.50`  |
| `min_face_height_ratio`      | number  | `0 < value <= 1`, must be `< max_face_height_ratio` | `0.15` |
| `max_face_height_ratio`      | number  | `0 < value <= 1`, must be `> min_face_height_ratio` | `0.72` |
| `max_face_bottom_ratio`      | number  | `0 < value <= 1`                         | `0.92`  |
| `min_shoulder_width_ratio`   | number  | `value > 0` (no documented upper limit)  | `1.25`  |
| `min_shoulder_rows_ratio`    | number  | `0 < value <= 1`                         | `0.01`  |

Defaults shown are the values documented in the OpenAPI examples; the UI always
displays the actual `defaults` received from the backend and resets per-field
values to those.

### `PUT /v1/admin/portrait/settings`

Request (`application/json`) — `PortraitSettingsUpdate`:

```json
{
  "version": 0,
  "settings": {
    "face_confidence_threshold": 0.8,
    "glasses_confidence_threshold": 0.25,
    "smile_confidence_threshold": 0.5,
    "min_face_height_ratio": 0.2,
    "max_face_height_ratio": 0.72,
    "max_face_bottom_ratio": 0.92,
    "min_shoulder_width_ratio": 1.25,
    "min_shoulder_rows_ratio": 0.01
  }
}
```

- `version` must equal the version last read from `GET`.
- `settings` is a complete replacement with all eight keys.
- On success returns `200` with `PortraitSettingsResponse` and `version + 1`;
  changes are applied immediately to the running detector.
- `409`: version mismatch, body `{"detail":"Settings version conflict: expected 2, got 1"}`.
  Nothing is changed.
- `422`: validation errors (out-of-range values, inverted height range,
  missing/extra keys) as a detail list.
- `401`, `500` as usual.

### `POST /v1/admin/portrait/settings/reset`

Request (`application/json`) — `PortraitSettingsReset`:

```json
{ "version": 1 }
```

- Restores the configured backend defaults and returns the new
  `PortraitSettingsResponse`.
- If stored settings exist and the version matches, defaults are stored with
  `version + 1` and applied immediately.
- If no settings have ever been stored (`version: 0`), returns defaults with
  `version: 0` and `updated_at: null` without writing.
- `409` on version conflict; `422` for invalid payload; `401`, `500`.

## Portrait Preview Endpoint

### `POST /v1/admin/portrait/preview`

Request (`multipart/form-data`):

- `image` (required, file) — JPEG or PNG, at most 10 MB.
- `thresholds` (optional, **JSON string**) — an object containing any subset of
  the eight threshold keys. Omitted keys keep the currently active value.
  Unknown keys and out-of-range values are rejected with `422`; the merged set
  must still satisfy `min_face_height_ratio < max_face_height_ratio`.

Example form fields:

```text
image=<binary>
thresholds={"glasses_confidence_threshold": 0.25, "smile_confidence_threshold": 0.3}
```

The preview never persists thresholds or changes the active detector
configuration, and it does not use the same request schema as `POST /v1/portrait`
(the preview accepts the optional `thresholds` JSON string; the regular check
does not).

Response `200`: `PortraitResponse` (see below).

Errors: `401`, `413` (too large), `415` (not JPEG/PNG), `422` (empty or
undecodable image, invalid thresholds JSON/values/range), `500`.

## Portrait Response Schema

Used by both `POST /v1/portrait` and `POST /v1/admin/portrait/preview`.

```json
{
  "has_portrait": false,
  "confidence": 0.91,
  "reasons": ["glasses_detected", "smiling"]
}
```

- `has_portrait` (boolean, required): `true` only when the image contains exactly
  one confident face and passes every portrait rule.
- `confidence` (number 0–1 or null, optional): detection confidence of the
  selected face; `null`/absent when no single face was selected.
- `reasons` (array of enum, optional): empty when accepted. Values:
  `no_face`, `multiple_faces`, `low_confidence`, `not_half_body`,
  `glasses_detected`, `smiling`. Face-count failures return exactly one reason;
  attribute failures may appear together.

## Portrait Verification Endpoint

### `POST /v1/portrait`

Request (`multipart/form-data`):

- `image` (required, file) — JPEG or PNG, at most 10 MB. One image only.

Response `200`: `PortraitResponse` above, evaluated with the currently active
thresholds.

Errors: `401`, `413`, `415`, `422` (empty/corrupt image or missing field), `500`.
Never treats an error as approval.

## Document Verification Endpoint

### `POST /v1/verify`

> **Current status: stub.** The endpoint validates the request, then always
> responds with `decision: "uncertain"`, `document_type: "unknown"` per document,
> and empty `fields`. The UI communicates this limitation as expected behavior,
> not an error.

Request (`multipart/form-data`):

- `images` (required, repeatable file field) — 1 to 5 document images, JPEG or
  PNG, each at most 10 MB. Files are appended under the same field name
  `images`; response documents are returned in upload order.
- `reference` (required, **JSON string**) — trusted identity data containing at
  least one of the allowed keys (unknown keys rejected):

| Key | Rules |
| --- | ----- |
| `national_id` | Exactly 10 digits (`^\d{10}$`) |
| `first_name` | 1–100 characters after trimming |
| `last_name` | 1–100 characters after trimming |
| `father_name` | 1–100 characters after trimming |
| `birth_certificate_number` | 1–100 characters after trimming |
| `birth_date` | Jalali date format `YYYY/MM/DD` (format checked only) |

Example `reference` form field value:

```json
{"national_id": "0012345678", "first_name": "Ali", "birth_date": "1370/05/12"}
```

The frontend trims values, omits empty fields from the JSON object, rejects
invalid formats before submitting, and sends the serialized JSON string as the
`reference` field.

Response `200`: `VerifyResponse`

```json
{
  "request_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "decision": "uncertain",
  "documents": [
    {
      "filename": "card-front.png",
      "document_type": "unknown",
      "decision": "uncertain",
      "fields": []
    }
  ]
}
```

- `decision`: `pass` if all documents pass; `fail` if any document fails;
  `uncertain` otherwise.
- `documents[]`: `filename` (string or null), `document_type` (category key or
  `unknown`), `type_confidence` (0–1 or null), `decision`, and `fields[]`.
- `fields[]`: `name`, `status` (`match` | `mismatch` | `unreadable` |
  `not_provided`), `extracted_value` (string or null), `confidence` (0–1 or
  null).

Errors: `401`, `413` (any image over 10 MB), `415` (non-JPEG/PNG), `422`
(invalid/empty reference JSON, reference field validation list, more than 5
images, missing form fields), `500`.

## Multipart Upload Conventions

- The API accepts `multipart/form-data` with JPEG (`image/jpeg`) or PNG
  (`image/png`) files only, maximum 10 MB per file.
- Portrait endpoints accept one image under the field name `image`.
- Verification accepts one to five images under the repeated field name
  `images`.
- JSON fields embedded in multipart forms (`thresholds`, `reference`) are sent
  as **JSON strings**, never nested multipart objects.
- The frontend sends `FormData` directly through `fetch` and never sets the
  `Content-Type` header manually, so the browser supplies the correct multipart
  boundary.
- Client-side validation mirrors the backend limits (non-empty file, MIME type
  JPEG/PNG, ≤ 10 MB, ≤ 5 verification images, reference formats) and shows
  field/file-specific messages before sending. Backend `413`, `415`, and `422`
  responses are still displayed when returned.

## Error Handling

FastAPI error responses use `{"detail": ...}`:

- **String detail** for business errors (401, 409, 413, 415, and some 422s), e.g.
  `{"detail": "At most 5 images are allowed."}`.
- **List detail** for request validation errors, e.g.:

```json
{
  "detail": [
    {
      "type": "less_than_equal",
      "loc": ["body", "settings", "glasses_confidence_threshold"],
      "msg": "Input should be less than or equal to 1"
    }
  ]
}
```

The client (`src/lib/api/api-error.ts`) normalizes both shapes into `ApiError`
with the HTTP status and structured issues. Error messages presented in the UI
are localized to Persian: known backend details (invalid credentials,
unauthenticated, version conflicts with expected/received versions, upload
size/type errors, too many images, internal errors) are translated, validation
issue locations are mapped to Persian field labels, and validation messages are
translated or replaced with a safe Persian fallback. Network failures become a
network-kind `ApiError` with a Persian message; malformed JSON or schema
mismatches become `invalid-response` errors. The UI surfaces errors inline in
alerts and/or toast notifications and never treats failures as approvals.
Request and response payloads themselves remain unchanged and use the original
API field names and numeric values.

## Version Conflict Handling

1. `GET /v1/admin/portrait/settings` returns `version`; the settings store keeps
   the entire baseline response.
2. `PUT /v1/admin/portrait/settings` and `POST .../reset` include that exact
   `version`.
3. On `200`, the store adopts the returned response (including the incremented
   version) as the new baseline and clears dirty state.
4. On `409`, the store records the conflict message (localized to Persian, e.g.
   «تنظیمات در جای دیگری تغییر کرده است (نسخه فعلی سرور: ۲، نسخه ارسال‌شده: ۱)»),
   keeps the administrator's draft on screen, keeps the old baseline version,
   and disables saving and resetting. It does **not** retry or overwrite.
5. The UI shows a warning alert explaining that settings changed elsewhere and
   offers **بارگذاری آخرین تنظیمات** (Reload latest settings), which calls `GET`
   again, replaces the baseline and draft with the latest server state, and
   clears the conflict. After reloading, editing and saving (with the new
   version) works again.

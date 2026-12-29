import {
  referenceFieldLabel,
  thresholdFieldLabel,
  toPersianDigits,
} from '../utils/format';

export interface ApiValidationIssue {
  type?: string;
  loc?: Array<string | number>;
  msg: string;
}

export type ApiErrorKind = 'http' | 'network' | 'invalid-response' | 'config';

export interface ApiErrorInit {
  status?: number;
  kind?: ApiErrorKind;
  detail?: unknown;
  issues?: ApiValidationIssue[];
  cause?: unknown;
}

export class ApiError extends Error {
  readonly status?: number;
  readonly kind: ApiErrorKind;
  readonly detail?: unknown;
  readonly issues: ApiValidationIssue[];

  constructor(message: string, init: ApiErrorInit = {}) {
    super(message, init.cause !== undefined ? { cause: init.cause } : undefined);
    this.name = 'ApiError';
    this.status = init.status;
    this.kind = init.kind ?? 'http';
    this.detail = init.detail;
    this.issues = init.issues ?? [];
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

function normalizeIssues(detail: unknown): ApiValidationIssue[] {
  if (!Array.isArray(detail)) return [];
  const issues: ApiValidationIssue[] = [];
  for (const item of detail) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    if (typeof record.msg !== 'string') continue;
    const issue: ApiValidationIssue = { msg: record.msg };
    if (typeof record.type === 'string') issue.type = record.type;
    if (Array.isArray(record.loc)) {
      issue.loc = record.loc.filter(
        (part): part is string | number => typeof part === 'string' || typeof part === 'number',
      );
    }
    issues.push(issue);
  }
  return issues;
}

const API_FIELD_LABELS: Record<string, string> = {
  username: 'نام کاربری',
  password: 'رمز عبور',
  version: 'نسخه',
  settings: 'تنظیمات',
  reference: 'اطلاعات مرجع',
  image: 'تصویر',
  images: 'تصاویر',
  thresholds: 'آستانه‌ها',
};

function fieldLabel(part: string | number): string {
  if (typeof part === 'number') return '';
  if (API_FIELD_LABELS[part]) return API_FIELD_LABELS[part];
  const thresholdLabel = thresholdFieldLabel(part);
  if (thresholdLabel !== part) return thresholdLabel;
  const referenceLabel = referenceFieldLabel(part);
  if (referenceLabel !== part) return referenceLabel;
  return 'فیلد نامشخص';
}

function translateIssueMessage(message: string): string {
  const trimmed = message.trim();
  if (!trimmed) return 'مقدار وارد شده نامعتبر است.';
  if (/[\u0600-\u06FF]/.test(trimmed)) return trimmed;

  let match = trimmed.match(/String should have at least (\d+) character/i);
  if (match) return `حداقل طول مجاز ${toPersianDigits(match[1])} نویسه است.`;

  match = trimmed.match(/String should have at most (\d+) character/i);
  if (match) return `حداکثر طول مجاز ${toPersianDigits(match[1])} نویسه است.`;

  match = trimmed.match(/Input should be less than or equal to ([0-9.]+)/i);
  if (match) return `مقدار باید کمتر از یا مساوی ${toPersianDigits(match[1])} باشد.`;

  match = trimmed.match(/Input should be greater than or equal to ([0-9.]+)/i);
  if (match) return `مقدار باید بیشتر از یا مساوی ${toPersianDigits(match[1])} باشد.`;

  match = trimmed.match(/Input should be greater than ([0-9.]+)/i);
  if (match) return `مقدار باید بیشتر از ${toPersianDigits(match[1])} باشد.`;

  match = trimmed.match(/Input should be less than ([0-9.]+)/i);
  if (match) return `مقدار باید کمتر از ${toPersianDigits(match[1])} باشد.`;

  if (/min_face_height_ratio must be less than max_face_height_ratio/i.test(trimmed)) {
    return 'نسبت حداقل ارتفاع چهره باید کمتر از نسبت حداکثر ارتفاع چهره باشد.';
  }
  if (/at least one .*reference.*field is required/i.test(trimmed)) {
    return 'حداقل یکی از فیلدهای اطلاعات مرجع الزامی است.';
  }
  if (/String should match pattern/i.test(trimmed)) {
    return 'قالب مقدار وارد شده نامعتبر است.';
  }
  if (/Extra inputs are not permitted/i.test(trimmed)) {
    return 'فیلدهای ناشناخته مجاز نیستند.';
  }
  if (/Input should be a valid number/i.test(trimmed)) {
    return 'مقدار باید عددی معتبر باشد.';
  }
  if (/Input should be a valid integer/i.test(trimmed)) {
    return 'مقدار باید عدد صحیح معتبر باشد.';
  }
  if (/Field required/i.test(trimmed)) return 'این فیلد الزامی است.';
  return 'مقدار وارد شده نامعتبر است.';
}

function formatIssue(issue: ApiValidationIssue): string {
  const loc = (issue.loc ?? []).filter((part) => part !== 'body');
  const label = loc
    .map(fieldLabel)
    .filter(Boolean)
    .join(' › ');
  const message = translateIssueMessage(issue.msg);
  return label ? `${label}: ${message}` : message;
}

export function formatValidationIssues(issues: readonly ApiValidationIssue[]): string {
  return issues.map(formatIssue).join('؛ ');
}

function statusFallback(status: number): string {
  switch (status) {
    case 400:
      return 'درخواست نامعتبر است.';
    case 401:
      return 'احراز هویت ناموفق بود. لطفاً دوباره وارد شوید.';
    case 403:
      return 'دسترسی به این عملیات مجاز نیست.';
    case 404:
      return 'مورد درخواستی یافت نشد.';
    case 409:
      return 'تنظیمات در جای دیگری تغییر کرده است. لطفاً آخرین تنظیمات را بارگذاری کنید.';
    case 413:
      return 'حجم فایل بیش از حد مجاز است.';
    case 415:
      return 'نوع فایل پشتیبانی نمی‌شود. فقط تصاویر JPEG و PNG مجاز هستند.';
    case 422:
      return 'داده‌های ارسال‌شده نامعتبر هستند.';
    case 429:
      return 'تعداد درخواست‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.';
    case 500:
      return 'خطای داخلی سرور رخ داد. لطفاً دوباره تلاش کنید.';
    default:
      return `درخواست با خطا مواجه شد (کد وضعیت ${toPersianDigits(status)}).`;
  }
}

function localizeDetail(detail: unknown, status: number): string {
  if (typeof detail === 'string') {
    const trimmed = detail.trim();
    if (/[\u0600-\u06FF]/.test(trimmed)) return trimmed;

    if (/Invalid username or password/i.test(trimmed)) {
      return 'نام کاربری یا رمز عبور نادرست است.';
    }
    if (/Not authenticated/i.test(trimmed)) {
      return 'نشست شما معتبر نیست. لطفاً دوباره وارد شوید.';
    }

    const conflict = trimmed.match(/Settings version conflict:\s*expected\s*(\d+),\s*got\s*(\d+)/i);
    if (conflict) {
      return `تنظیمات در جای دیگری تغییر کرده است (نسخه فعلی سرور: ${toPersianDigits(conflict[1])}، نسخه ارسال‌شده: ${toPersianDigits(conflict[2])}).`;
    }

    if (/(Each image|Image) must be at most 10 MB/i.test(trimmed)) {
      return 'حجم تصویر باید حداکثر ۱۰ مگابایت باشد.';
    }
    if (/Only JPEG and PNG images are supported/i.test(trimmed)) {
      return 'فقط تصاویر JPEG و PNG پشتیبانی می‌شوند.';
    }
    if (/Image file is empty/i.test(trimmed)) {
      return 'فایل تصویر خالی است.';
    }
    if (/Image could not be decoded/i.test(trimmed)) {
      return 'تصویر قابل پردازش نیست.';
    }
    if (/At most (\d+) images are allowed/i.test(trimmed)) {
      const allowed = trimmed.match(/At most (\d+) images are allowed/i)?.[1] ?? '5';
      return `حداکثر ${toPersianDigits(allowed)} تصویر مجاز است.`;
    }
    if (/Internal Server Error/i.test(trimmed)) {
      return statusFallback(500);
    }
  }
  return statusFallback(status);
}

/**
 * Converts a non-2xx Response into a typed ApiError with Persian user-facing
 * messages, based on FastAPI's `{ "detail": string | ValidationIssue[] }` shape.
 */
export async function apiErrorFromResponse(response: Response): Promise<ApiError> {
  let detail: unknown;
  let issues: ApiValidationIssue[] = [];

  try {
    const text = await response.text();
    if (text.trim()) {
      const payload: unknown = JSON.parse(text);
      if (payload && typeof payload === 'object' && 'detail' in payload) {
        detail = (payload as { detail?: unknown }).detail;
      } else {
        detail = payload;
      }
      issues = normalizeIssues(detail);
    }
  } catch {
    // Non-JSON error body: fall back to a status-based Persian message below.
  }

  let message: string;
  if (issues.length > 0) {
    message = formatValidationIssues(issues);
  } else {
    message = localizeDetail(detail, response.status);
  }

  return new ApiError(message, {
    status: response.status,
    kind: 'http',
    detail,
    issues,
  });
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.kind === 'network') {
      return 'امکان ارتباط با سرویس وری‌داک وجود ندارد. اتصال خود را بررسی کنید و دوباره تلاش کنید.';
    }
    if (error.kind === 'invalid-response') {
      return 'پاسخ سرور نامعتبر بود. لطفاً بعداً دوباره تلاش کنید.';
    }
    if (error.kind === 'config') {
      return error.message || 'پیکربندی برنامه نامعتبر است.';
    }
    return error.message || 'درخواست ناموفق بود. لطفاً دوباره تلاش کنید.';
  }
  if (error instanceof Error && /[\u0600-\u06FF]/.test(error.message)) {
    return error.message;
  }
  return 'خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید.';
}

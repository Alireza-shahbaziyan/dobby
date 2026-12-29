const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_INDIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** Converts ASCII digits to Persian digits for user-facing display. */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

/** Converts Persian and Arabic-Indic digits to ASCII digits for API payloads and parsing. */
export function toLatinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_INDIC_DIGITS.indexOf(digit)));
}

/** Parses a number typed with Persian/Latin digits and Persian/Latin decimal separators. */
export function parseLocalizedNumber(text: string): number {
  const trimmed = text.trim();
  if (trimmed === '') return Number.NaN;
  const normalized = toLatinDigits(trimmed)
    .replace(/[٬,،\s]/g, '')
    .replace(/٫/g, '.');
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) return Number.NaN;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

const numberFormatters = new Map<string, Intl.NumberFormat>();

function numberFormatter(minDecimals: number, maxDecimals: number): Intl.NumberFormat {
  const key = `${minDecimals}:${maxDecimals}`;
  let formatter = numberFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat('fa-IR', {
      minimumFractionDigits: minDecimals,
      maximumFractionDigits: maxDecimals,
      useGrouping: false,
    });
    numberFormatters.set(key, formatter);
  }
  return formatter;
}

export function formatNumber(
  value: number,
  maxDecimals = 3,
  minDecimals = 0,
): string {
  if (!Number.isFinite(value)) return '—';
  return numberFormatter(minDecimals, maxDecimals).format(value);
}

export function formatPercent(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('fa-IR', {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return 'هرگز به‌روزرسانی نشده';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'medium',
      timeStyle: 'short',
      calendar: 'persian',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${formatNumber(bytes, 0)} بایت`;
  const units = ['کیلوبایت', 'مگابایت', 'گیگابایت'];
  let size = bytes / 1024;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }
  return `${formatNumber(size, size >= 10 ? 0 : 1)} ${units[unitIndex]}`;
}

const REFERENCE_FIELD_LABELS: Record<string, string> = {
  national_id: 'کد ملی',
  first_name: 'نام',
  last_name: 'نام خانوادگی',
  father_name: 'نام پدر',
  birth_date: 'تاریخ تولد',
  birth_certificate_number: 'شماره شناسنامه',
};

export function referenceFieldLabel(key: string): string {
  return REFERENCE_FIELD_LABELS[key] ?? key;
}

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  unknown: 'نامشخص',
  national_id_card: 'کارت ملی',
};

export function documentTypeLabel(type: string): string {
  return DOCUMENT_TYPE_LABELS[type] ?? type;
}

const THRESHOLD_LABELS: Record<string, string> = {
  face_confidence_threshold: 'آستانه اطمینان چهره',
  glasses_confidence_threshold: 'آستانه اطمینان عینک',
  smile_confidence_threshold: 'آستانه اطمینان لبخند',
  min_face_height_ratio: 'نسبت حداقل ارتفاع چهره',
  max_face_height_ratio: 'نسبت حداکثر ارتفاع چهره',
  max_face_bottom_ratio: 'نسبت حداکثر پایین چهره',
  min_shoulder_width_ratio: 'نسبت حداقل عرض شانه',
  min_shoulder_rows_ratio: 'نسبت حداقل ردیف‌های شانه',
};

export function thresholdFieldLabel(key: string): string {
  return THRESHOLD_LABELS[key] ?? key;
}

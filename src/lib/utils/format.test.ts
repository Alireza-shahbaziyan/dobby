import { describe, expect, test } from 'vitest';
import {
  documentTypeLabel,
  formatDateTime,
  formatFileSize,
  formatNumber,
  formatPercent,
  parseLocalizedNumber,
  referenceFieldLabel,
  thresholdFieldLabel,
  toLatinDigits,
  toPersianDigits,
} from './format';

describe('Persian number and date formatting', () => {
  test('formats numbers and percentages with Persian digits and separators', () => {
    expect(formatNumber(0.8, 2)).toBe('۰٫۸');
    expect(formatNumber(1.25, 2)).toBe('۱٫۲۵');
    expect(formatNumber(2, 0)).toBe('۲');
    expect(formatPercent(0.94, 1)).toBe('۹۴٫۰٪');
    expect(formatPercent(0.5, 0)).toBe('۵۰٪');
  });

  test('formats file sizes in Persian units', () => {
    expect(formatFileSize(512)).toBe('۵۱۲ بایت');
    expect(formatFileSize(1024)).toBe('۱ کیلوبایت');
    expect(formatFileSize(1024 * 1024 * 1.5)).toBe('۱٫۵ مگابایت');
  });

  test('formats dates using the Persian calendar', () => {
    const formatted = formatDateTime('2026-12-29T12:00:00Z');
    expect(formatted).not.toContain('2026');
    expect(/[۰-۹]/.test(formatted)).toBe(true);
    expect(formatDateTime(null)).toBe('هرگز به‌روزرسانی نشده');
  });

  test('converts and parses localised digits without changing numeric values', () => {
    expect(toPersianDigits('0123456789')).toBe('۰۱۲۳۴۵۶۷۸۹');
    expect(toLatinDigits('۰۱۲۳۴۵۶۷۸۹')).toBe('0123456789');
    expect(parseLocalizedNumber('۰٫۲۵')).toBe(0.25);
    expect(parseLocalizedNumber('0.25')).toBe(0.25);
    expect(parseLocalizedNumber(' ۱٬۲۵۰ ')).toBe(1250);
    expect(parseLocalizedNumber('')).toBeNaN();
    expect(parseLocalizedNumber('abc')).toBeNaN();
  });

  test('provides Persian labels while preserving unknown technical identifiers', () => {
    expect(referenceFieldLabel('national_id')).toBe('کد ملی');
    expect(referenceFieldLabel('first_name')).toBe('نام');
    expect(referenceFieldLabel('custom_field')).toBe('custom_field');
    expect(thresholdFieldLabel('glasses_confidence_threshold')).toBe('آستانه اطمینان عینک');
    expect(documentTypeLabel('unknown')).toBe('نامشخص');
    expect(documentTypeLabel('national_id_card')).toBe('کارت ملی');
    expect(documentTypeLabel('other_type')).toBe('other_type');
  });
});

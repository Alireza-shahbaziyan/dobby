import { describe, expect, test } from 'vitest';
import {
  buildPortraitSettingsUpdate,
  buildThresholdOverrides,
  portraitThresholdsSchema,
  validatePortraitThresholds,
} from './portrait.schema';

export const defaultThresholds = {
  face_confidence_threshold: 0.8,
  glasses_confidence_threshold: 0.5,
  smile_confidence_threshold: 0.5,
  min_face_height_ratio: 0.15,
  max_face_height_ratio: 0.72,
  max_face_bottom_ratio: 0.92,
  min_shoulder_width_ratio: 1.25,
  min_shoulder_rows_ratio: 0.01,
};

describe('portrait threshold validation', () => {
  test('accepts the documented defaults', () => {
    expect(portraitThresholdsSchema.safeParse(defaultThresholds).success).toBe(true);
    const result = validatePortraitThresholds(defaultThresholds);
    expect(result.ok).toBe(true);
  });

  test('rejects values outside each documented range', () => {
    const invalidCases = [
      ['face_confidence_threshold', -0.01],
      ['face_confidence_threshold', 1.01],
      ['glasses_confidence_threshold', 1.5],
      ['smile_confidence_threshold', -1],
      ['min_face_height_ratio', 0],
      ['max_face_height_ratio', 0],
      ['max_face_bottom_ratio', 0],
      ['min_shoulder_width_ratio', 0],
      ['min_shoulder_rows_ratio', 0],
      ['min_shoulder_rows_ratio', 1.2],
    ] as const;

    for (const [key, value] of invalidCases) {
      const result = validatePortraitThresholds({ ...defaultThresholds, [key]: value });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.fieldErrors[key], `${key}=${value}`).toBeTruthy();
      }
    }
  });

  test('rejects min_face_height_ratio greater than or equal to max_face_height_ratio', () => {
    const equal = validatePortraitThresholds({
      ...defaultThresholds,
      min_face_height_ratio: 0.5,
      max_face_height_ratio: 0.5,
    });
    expect(equal.ok).toBe(false);
    if (!equal.ok) {
      expect(equal.fieldErrors.min_face_height_ratio).toContain('کمتر از');
      expect(equal.formError).toContain('کمتر از');
    }

    const inverted = validatePortraitThresholds({
      ...defaultThresholds,
      min_face_height_ratio: 0.7,
      max_face_height_ratio: 0.2,
    });
    expect(inverted.ok).toBe(false);
  });

  test('rejects missing and unknown keys', () => {
    const { smile_confidence_threshold: _omitted, ...missing } = defaultThresholds;
    expect(portraitThresholdsSchema.safeParse(missing).success).toBe(false);
    expect(
      portraitThresholdsSchema.safeParse({ ...defaultThresholds, unknown_key: 1 }).success,
    ).toBe(false);
  });

  test('builds a complete update payload that preserves the version', () => {
    const payload = buildPortraitSettingsUpdate(4, {
      ...defaultThresholds,
      glasses_confidence_threshold: 0.25,
    });
    expect(payload).toEqual({
      version: 4,
      settings: {
        face_confidence_threshold: 0.8,
        glasses_confidence_threshold: 0.25,
        smile_confidence_threshold: 0.5,
        min_face_height_ratio: 0.15,
        max_face_height_ratio: 0.72,
        max_face_bottom_ratio: 0.92,
        min_shoulder_width_ratio: 1.25,
        min_shoulder_rows_ratio: 0.01,
      },
    });
    expect(Object.keys(payload.settings)).toHaveLength(8);
  });

  test('validates and parses temporary preview overrides, including Persian digits', () => {
    const parsed = buildThresholdOverrides({
      glasses_confidence_threshold: '0.25',
      smile_confidence_threshold: ' ۰٫۳ ',
    });
    expect(parsed).toEqual({
      ok: true,
      data: { glasses_confidence_threshold: 0.25, smile_confidence_threshold: 0.3 },
    });

    const persianDecimal = buildThresholdOverrides({ glasses_confidence_threshold: '۰٫۲۵' });
    expect(persianDecimal).toEqual({ ok: true, data: { glasses_confidence_threshold: 0.25 } });

    const empty = buildThresholdOverrides({});
    expect(empty).toEqual({ ok: true, data: {} });

    const missingValue = buildThresholdOverrides({ glasses_confidence_threshold: ' ' });
    expect(missingValue.ok).toBe(false);
    if (!missingValue.ok) {
      expect(missingValue.fieldErrors.glasses_confidence_threshold).toBe(
        'مقدار این بازنویسی را وارد کنید.',
      );
    }

    const nonNumeric = buildThresholdOverrides({ glasses_confidence_threshold: 'abc' });
    expect(nonNumeric.ok).toBe(false);
    if (!nonNumeric.ok) {
      expect(nonNumeric.fieldErrors.glasses_confidence_threshold).toBe(
        'یک عدد معتبر وارد کنید.',
      );
    }

    const outOfRange = buildThresholdOverrides({ smile_confidence_threshold: '1.5' });
    expect(outOfRange.ok).toBe(false);

    const inverted = buildThresholdOverrides({
      min_face_height_ratio: '0.6',
      max_face_height_ratio: '0.4',
    });
    expect(inverted.ok).toBe(false);
    if (!inverted.ok) {
      expect(inverted.formError).toContain('کمتر از');
    }
  });

  test('reports Persian validation messages for threshold fields', () => {
    const result = validatePortraitThresholds({
      ...defaultThresholds,
      min_shoulder_rows_ratio: 1.5,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors.min_shoulder_rows_ratio).toBe('باید حداکثر ۱ باشد.');
    }

    const crossField = validatePortraitThresholds({
      ...defaultThresholds,
      min_shoulder_rows_ratio: 0,
    });
    expect(crossField.ok).toBe(false);
    if (!crossField.ok) {
      expect(crossField.fieldErrors.min_shoulder_rows_ratio).toBe('باید بزرگ‌تر از ۰ باشد.');
    }
  });
});

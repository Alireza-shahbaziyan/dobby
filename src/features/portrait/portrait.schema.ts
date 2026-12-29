import { z } from 'zod';
import { parseLocalizedNumber } from '../../lib/utils/format';

export const portraitThresholdKeys = [
  'face_confidence_threshold',
  'glasses_confidence_threshold',
  'smile_confidence_threshold',
  'min_face_height_ratio',
  'max_face_height_ratio',
  'max_face_bottom_ratio',
  'min_shoulder_width_ratio',
  'min_shoulder_rows_ratio',
] as const;

export type ThresholdKey = (typeof portraitThresholdKeys)[number];

export function isThresholdKey(value: unknown): value is ThresholdKey {
  return typeof value === 'string' && (portraitThresholdKeys as readonly string[]).includes(value);
}

const unitInterval = z
  .number()
  .finite('باید عددی معتبر باشد.')
  .min(0, 'باید حداقل ۰ باشد.')
  .max(1, 'باید حداکثر ۱ باشد.');

const positiveUnitInterval = z
  .number()
  .finite('باید عددی معتبر باشد.')
  .gt(0, 'باید بزرگ‌تر از ۰ باشد.')
  .max(1, 'باید حداکثر ۱ باشد.');

const positiveNumber = z
  .number()
  .finite('باید عددی معتبر باشد.')
  .gt(0, 'باید بزرگ‌تر از ۰ باشد.');

export const portraitThresholdsSchema = z
  .strictObject({
    face_confidence_threshold: unitInterval,
    glasses_confidence_threshold: unitInterval,
    smile_confidence_threshold: unitInterval,
    min_face_height_ratio: positiveUnitInterval,
    max_face_height_ratio: positiveUnitInterval,
    max_face_bottom_ratio: positiveUnitInterval,
    min_shoulder_width_ratio: positiveNumber,
    min_shoulder_rows_ratio: positiveUnitInterval,
  })
  .superRefine((value, ctx) => {
    if (value.min_face_height_ratio >= value.max_face_height_ratio) {
      ctx.addIssue({
        code: 'custom',
        path: ['min_face_height_ratio'],
        message: 'نسبت حداقل ارتفاع چهره باید کمتر از نسبت حداکثر ارتفاع چهره باشد.',
      });
    }
  });

export type PortraitThresholds = z.infer<typeof portraitThresholdsSchema>;

export type PortraitThresholdOverrides = Partial<PortraitThresholds>;
export type ThresholdFieldErrors = Partial<Record<ThresholdKey, string>>;

const overrideShape = {
  face_confidence_threshold: unitInterval.optional(),
  glasses_confidence_threshold: unitInterval.optional(),
  smile_confidence_threshold: unitInterval.optional(),
  min_face_height_ratio: positiveUnitInterval.optional(),
  max_face_height_ratio: positiveUnitInterval.optional(),
  max_face_bottom_ratio: positiveUnitInterval.optional(),
  min_shoulder_width_ratio: positiveNumber.optional(),
  min_shoulder_rows_ratio: positiveUnitInterval.optional(),
};

export const portraitThresholdOverridesSchema = z
  .strictObject(overrideShape)
  .superRefine((value, ctx) => {
    if (
      value.min_face_height_ratio !== undefined &&
      value.max_face_height_ratio !== undefined &&
      value.min_face_height_ratio >= value.max_face_height_ratio
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['min_face_height_ratio'],
        message: 'نسبت حداقل ارتفاع چهره باید کمتر از نسبت حداکثر ارتفاع چهره باشد.',
      });
    }
  });

export const portraitSettingsResponseSchema = z.object({
  settings: portraitThresholdsSchema,
  defaults: portraitThresholdsSchema,
  version: z.number().int().min(0),
  updated_at: z.string().nullable().optional(),
});

export const portraitRejectionReasons = [
  'no_face',
  'multiple_faces',
  'low_confidence',
  'not_half_body',
  'glasses_detected',
  'smiling',
] as const;

export const portraitRejectionReasonSchema = z.enum(portraitRejectionReasons);
export type PortraitRejectionReason = z.infer<typeof portraitRejectionReasonSchema>;

export const portraitResponseSchema = z.object({
  has_portrait: z.boolean(),
  confidence: z.number().min(0).max(1).nullable().optional(),
  reasons: z.array(portraitRejectionReasonSchema).optional(),
});

export interface ThresholdFieldDefinition {
  key: ThresholdKey;
  label: string;
  description: string;
  allowedText: string;
  /** Inclusive or exclusive documented lower bound. */
  min: number;
  minExclusive: boolean;
  /** Documented upper bound; undefined when the API defines none. */
  max?: number;
  sliderMin: number;
  sliderMax: number;
  step: number;
  displayDecimals: number;
  unit: 'ratio' | 'percent' | 'multiplier';
  documentedDefault: number;
}

export const thresholdFields: readonly ThresholdFieldDefinition[] = [
  {
    key: 'face_confidence_threshold',
    label: 'آستانه اطمینان چهره',
    description:
      'حداقل اطمینان تشخیص چهره. چهره‌های با اطمینان کمتر نادیده گرفته می‌شوند و در صورت نبود چهره معتبر، دلیل «اطمینان پایین» گزارش می‌شود.',
    allowedText: 'بازه مجاز: ۰ تا ۱',
    min: 0,
    minExclusive: false,
    max: 1,
    sliderMin: 0,
    sliderMax: 1,
    step: 0.01,
    displayDecimals: 2,
    unit: 'percent',
    documentedDefault: 0.8,
  },
  {
    key: 'glasses_confidence_threshold',
    label: 'آستانه اطمینان عینک',
    description:
      'احتمال تشخیص عینک در این مقدار یا بالاتر، پرتره را با دلیل «تشخیص عینک» رد می‌کند.',
    allowedText: 'بازه مجاز: ۰ تا ۱',
    min: 0,
    minExclusive: false,
    max: 1,
    sliderMin: 0,
    sliderMax: 1,
    step: 0.01,
    displayDecimals: 2,
    unit: 'percent',
    documentedDefault: 0.5,
  },
  {
    key: 'smile_confidence_threshold',
    label: 'آستانه اطمینان لبخند',
    description:
      'احتمال تشخیص لبخند در این مقدار یا بالاتر، پرتره را با دلیل «تشخیص لبخند» رد می‌کند.',
    allowedText: 'بازه مجاز: ۰ تا ۱',
    min: 0,
    minExclusive: false,
    max: 1,
    sliderMin: 0,
    sliderMax: 1,
    step: 0.01,
    displayDecimals: 2,
    unit: 'percent',
    documentedDefault: 0.5,
  },
  {
    key: 'min_face_height_ratio',
    label: 'نسبت حداقل ارتفاع چهره',
    description:
      'حداقل ارتفاع کادر چهره به‌صورت کسری از ارتفاع تصویر. باید کمتر از نسبت حداکثر ارتفاع چهره باشد.',
    allowedText: 'بازه مجاز: بزرگ‌تر از ۰ تا ۱ و کمتر از نسبت حداکثر ارتفاع چهره',
    min: 0,
    minExclusive: true,
    max: 1,
    sliderMin: 0.01,
    sliderMax: 1,
    step: 0.01,
    displayDecimals: 2,
    unit: 'ratio',
    documentedDefault: 0.15,
  },
  {
    key: 'max_face_height_ratio',
    label: 'نسبت حداکثر ارتفاع چهره',
    description:
      'حداکثر ارتفاع کادر چهره به‌صورت کسری از ارتفاع تصویر. باید بیشتر از نسبت حداقل ارتفاع چهره باشد.',
    allowedText: 'بازه مجاز: بزرگ‌تر از ۰ تا ۱ و بیشتر از نسبت حداقل ارتفاع چهره',
    min: 0,
    minExclusive: true,
    max: 1,
    sliderMin: 0.01,
    sliderMax: 1,
    step: 0.01,
    displayDecimals: 2,
    unit: 'ratio',
    documentedDefault: 0.72,
  },
  {
    key: 'max_face_bottom_ratio',
    label: 'نسبت حداکثر پایین چهره',
    description:
      'حداکثر فاصله لبه پایین کادر چهره از بالای تصویر به‌صورت کسری از ارتفاع. چهره‌های بریده یا بیش از حد نزدیک به لبه پایین را رد می‌کند.',
    allowedText: 'بازه مجاز: بزرگ‌تر از ۰ تا ۱',
    min: 0,
    minExclusive: true,
    max: 1,
    sliderMin: 0.01,
    sliderMax: 1,
    step: 0.01,
    displayDecimals: 2,
    unit: 'ratio',
    documentedDefault: 0.92,
  },
  {
    key: 'min_shoulder_width_ratio',
    label: 'نسبت حداقل عرض شانه',
    description:
      'حداقل عرض ماسک فرد در زیر چهره، به‌صورت ضریبی از عرض چهره.',
    allowedText: 'بازه مجاز: بزرگ‌تر از ۰ (سرور سقفی تعیین نکرده است)',
    min: 0,
    minExclusive: true,
    sliderMin: 0.1,
    sliderMax: 4,
    step: 0.05,
    displayDecimals: 2,
    unit: 'multiplier',
    documentedDefault: 1.25,
  },
  {
    key: 'min_shoulder_rows_ratio',
    label: 'نسبت حداقل ردیف‌های شانه',
    description:
      'حداقل تعداد ردیف‌های زیر چهره که باید شانه‌ها در آن‌ها دیده شوند، به‌صورت کسری از ارتفاع تصویر.',
    allowedText: 'بازه مجاز: بزرگ‌تر از ۰ تا ۱',
    min: 0,
    minExclusive: true,
    max: 1,
    sliderMin: 0.001,
    sliderMax: 1,
    step: 0.001,
    displayDecimals: 3,
    unit: 'ratio',
    documentedDefault: 0.01,
  },
];

export type ThresholdValidationResult =
  | { ok: true; data: PortraitThresholds }
  | { ok: false; fieldErrors: ThresholdFieldErrors; formError?: string };

export function validatePortraitThresholds(input: unknown): ThresholdValidationResult {
  const parsed = portraitThresholdsSchema.safeParse(input);
  if (parsed.success) return { ok: true, data: parsed.data };

  const fieldErrors: ThresholdFieldErrors = {};
  let formError: string | undefined;
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if (isThresholdKey(key)) {
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      if (issue.code === 'custom' && !formError) formError = issue.message;
    } else if (!formError) {
      formError = issue.message;
    }
  }
  return { ok: false, fieldErrors, formError };
}

export type OverrideValidationResult =
  | { ok: true; data: PortraitThresholdOverrides }
  | { ok: false; fieldErrors: ThresholdFieldErrors; formError?: string };

export function validateThresholdOverrides(input: unknown): OverrideValidationResult {
  const parsed = portraitThresholdOverridesSchema.safeParse(input);
  if (parsed.success) return { ok: true, data: parsed.data };

  const fieldErrors: ThresholdFieldErrors = {};
  let formError: string | undefined;
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if (isThresholdKey(key)) {
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      if (issue.code === 'custom' && !formError) formError = issue.message;
    } else if (!formError) {
      formError = issue.message;
    }
  }
  return { ok: false, fieldErrors, formError };
}

export function buildThresholdOverrides(
  input: Partial<Record<ThresholdKey, string>>,
): OverrideValidationResult {
  const candidate: Record<string, number> = {};
  const fieldErrors: ThresholdFieldErrors = {};

  for (const key of Object.keys(input) as ThresholdKey[]) {
    const raw = input[key];
    if (raw === undefined) continue;
    const trimmed = raw.trim();
    if (trimmed === '') {
      fieldErrors[key] = 'مقدار این بازنویسی را وارد کنید.';
      continue;
    }
    const parsed = parseLocalizedNumber(trimmed);
    if (Number.isNaN(parsed)) {
      fieldErrors[key] = 'یک عدد معتبر وارد کنید.';
      continue;
    }
    candidate[key] = parsed;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }
  return validateThresholdOverrides(candidate);
}

export function buildPortraitSettingsUpdate(
  version: number,
  settings: PortraitThresholds,
): { version: number; settings: PortraitThresholds } {
  return {
    version,
    settings: {
      face_confidence_threshold: settings.face_confidence_threshold,
      glasses_confidence_threshold: settings.glasses_confidence_threshold,
      smile_confidence_threshold: settings.smile_confidence_threshold,
      min_face_height_ratio: settings.min_face_height_ratio,
      max_face_height_ratio: settings.max_face_height_ratio,
      max_face_bottom_ratio: settings.max_face_bottom_ratio,
      min_shoulder_width_ratio: settings.min_shoulder_width_ratio,
      min_shoulder_rows_ratio: settings.min_shoulder_rows_ratio,
    },
  };
}

import type { z } from 'zod';
import type {
  PortraitRejectionReason,
  PortraitThresholds,
  ThresholdFieldErrors,
  portraitResponseSchema,
  portraitSettingsResponseSchema,
} from './portrait.schema';

export type {
  PortraitRejectionReason,
  PortraitThresholdOverrides,
  PortraitThresholds,
  ThresholdFieldDefinition,
  ThresholdFieldErrors,
  ThresholdKey,
} from './portrait.schema';

export type PortraitSettingsResponse = z.infer<typeof portraitSettingsResponseSchema>;
export type PortraitResponse = z.infer<typeof portraitResponseSchema>;

export interface PortraitSettingsUpdate {
  version: number;
  settings: PortraitThresholds;
}

export interface PortraitSettingsReset {
  version: number;
}

export interface PortraitPreviewInput {
  image: File;
  thresholds?: Partial<PortraitThresholds>;
}

export type SettingsActionResult =
  | { ok: true }
  | { ok: false; error: string; conflict?: boolean; fieldErrors?: ThresholdFieldErrors };

export interface PortraitReasonInfo {
  label: string;
  description: string;
}

export const PORTRAIT_REASON_INFO: Record<PortraitRejectionReason, PortraitReasonInfo> = {
  no_face: {
    label: 'چهره‌ای شناسایی نشد',
    description: 'هیچ چهره‌ای در تصویر پیدا نشد.',
  },
  multiple_faces: {
    label: 'چند چهره شناسایی شد',
    description: 'تصویر پرتره شخصی باید دقیقاً یک نفر را نشان دهد.',
  },
  low_confidence: {
    label: 'اطمینان چهره پایین است',
    description: 'چهره‌ای پیدا شد، اما اطمینان آن از آستانه فعال چهره کمتر است.',
  },
  not_half_body: {
    label: 'کادر تصویر مناسب پرتره نیم‌تنه نیست',
    description:
      'اندازه چهره، فاصله از لبه پایین یا عرض نمایان شانه‌ها با قوانین فعال کادر مطابقت ندارد.',
  },
  glasses_detected: {
    label: 'عینک شناسایی شد',
    description: 'احتمال عینک در آستانه فعال عینک یا بالاتر از آن است.',
  },
  smiling: {
    label: 'لبخند شناسایی شد',
    description: 'احتمال لبخند در آستانه فعال لبخند یا بالاتر از آن است.',
  },
};

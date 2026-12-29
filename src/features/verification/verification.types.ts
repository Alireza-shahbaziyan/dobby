import { z } from 'zod';
import { toLatinDigits } from '../../lib/utils/format';

export const referenceFieldKeys = [
  'national_id',
  'first_name',
  'last_name',
  'father_name',
  'birth_date',
  'birth_certificate_number',
] as const;

export type ReferenceFieldKey = (typeof referenceFieldKeys)[number];

export type ReferenceFormValues = Record<ReferenceFieldKey, string>;
export type ReferenceFieldErrors = Partial<Record<ReferenceFieldKey, string>>;

export interface ReferenceFieldDefinition {
  key: ReferenceFieldKey;
  label: string;
  placeholder: string;
  hint: string;
  autocomplete?: string;
  inputmode?: 'text' | 'numeric' | 'decimal';
  maxlength?: number;
  inputDir?: 'ltr';
}

export const referenceFieldDefinitions: readonly ReferenceFieldDefinition[] = [
  {
    key: 'national_id',
    label: 'کد ملی',
    placeholder: '۰۰۱۲۳۴۵۶۷۸',
    hint: 'دقیقاً ۱۰ رقم.',
    inputmode: 'numeric',
    maxlength: 10,
    inputDir: 'ltr',
  },
  {
    key: 'first_name',
    label: 'نام',
    placeholder: 'علی',
    hint: '۱ تا ۱۰۰ نویسه پس از حذف فاصله‌های اضافه.',
    autocomplete: 'given-name',
  },
  {
    key: 'last_name',
    label: 'نام خانوادگی',
    placeholder: 'احمدی',
    hint: '۱ تا ۱۰۰ نویسه پس از حذف فاصله‌های اضافه.',
    autocomplete: 'family-name',
  },
  {
    key: 'father_name',
    label: 'نام پدر',
    placeholder: 'رضا',
    hint: '۱ تا ۱۰۰ نویسه پس از حذف فاصله‌های اضافه.',
  },
  {
    key: 'birth_date',
    label: 'تاریخ تولد',
    placeholder: '۱۳۷۰/۰۵/۱۲',
    hint: 'تاریخ شمسی به شکل سال/ماه/روز (مثلاً ۱۳۷۰/۰۵/۱۲). فقط قالب بررسی می‌شود.',
    inputDir: 'ltr',
  },
  {
    key: 'birth_certificate_number',
    label: 'شماره شناسنامه',
    placeholder: '۱۲۳۴',
    hint: '۱ تا ۱۰۰ نویسه پس از حذف فاصله‌های اضافه.',
    inputmode: 'numeric',
    inputDir: 'ltr',
  },
];

export function emptyReferenceForm(): ReferenceFormValues {
  return {
    national_id: '',
    first_name: '',
    last_name: '',
    father_name: '',
    birth_date: '',
    birth_certificate_number: '',
  };
}

const optionalReferenceFields = {
  national_id: z
    .string()
    .regex(/^\d{10}$/, 'کد ملی باید دقیقاً ۱۰ رقم باشد.')
    .optional(),
  first_name: z
    .string()
    .min(1, 'طول مقدار باید بین ۱ تا ۱۰۰ نویسه باشد.')
    .max(100, 'طول مقدار باید بین ۱ تا ۱۰۰ نویسه باشد.')
    .optional(),
  last_name: z
    .string()
    .min(1, 'طول مقدار باید بین ۱ تا ۱۰۰ نویسه باشد.')
    .max(100, 'طول مقدار باید بین ۱ تا ۱۰۰ نویسه باشد.')
    .optional(),
  father_name: z
    .string()
    .min(1, 'طول مقدار باید بین ۱ تا ۱۰۰ نویسه باشد.')
    .max(100, 'طول مقدار باید بین ۱ تا ۱۰۰ نویسه باشد.')
    .optional(),
  birth_date: z
    .string()
    .regex(
      /^\d{4}\/\d{2}\/\d{2}$/,
      'تاریخ تولد باید به قالب سال/ماه/روز (مثلاً ۱۳۷۰/۰۵/۱۲) باشد.',
    )
    .optional(),
  birth_certificate_number: z
    .string()
    .min(1, 'طول مقدار باید بین ۱ تا ۱۰۰ نویسه باشد.')
    .max(100, 'طول مقدار باید بین ۱ تا ۱۰۰ نویسه باشد.')
    .optional(),
};

export const referenceDataSchema = z
  .strictObject(optionalReferenceFields)
  .refine((value) => Object.keys(value).length > 0, {
    message: 'حداقل یکی از فیلدهای اطلاعات مرجع الزامی است.',
  });

export type ReferenceData = z.infer<typeof referenceDataSchema>;

export type ReferenceBuildResult =
  | { ok: true; reference: ReferenceData; json: string }
  | { ok: false; fieldErrors: ReferenceFieldErrors; formError?: string };

const LATIN_DIGIT_FIELDS: ReadonlySet<ReferenceFieldKey> = new Set([
  'national_id',
  'birth_date',
  'birth_certificate_number',
]);

export function buildReferencePayload(values: ReferenceFormValues): ReferenceBuildResult {
  const candidate: Record<string, string> = {};
  for (const key of referenceFieldKeys) {
    let trimmed = values[key].trim();
    if (trimmed === '') continue;
    // Accept Persian/Arabic-Indic digits from the user while sending ASCII
    // digits to the backend so numeric identifiers keep their exact value.
    if (LATIN_DIGIT_FIELDS.has(key)) trimmed = toLatinDigits(trimmed);
    candidate[key] = trimmed;
  }

  const parsed = referenceDataSchema.safeParse(candidate);
  if (parsed.success) {
    return { ok: true, reference: parsed.data, json: JSON.stringify(parsed.data) };
  }

  const fieldErrors: ReferenceFieldErrors = {};
  let formError: string | undefined;
  for (const issue of parsed.error.issues) {
    const pathKey = issue.path[0];
    if (typeof pathKey === 'string' && (referenceFieldKeys as readonly string[]).includes(pathKey)) {
      const key = pathKey as ReferenceFieldKey;
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    } else if (!formError) {
      formError = issue.message;
    }
  }
  return { ok: false, fieldErrors, formError };
}

export const decisionSchema = z.enum(['pass', 'fail', 'uncertain']);
export type Decision = z.infer<typeof decisionSchema>;

export const fieldStatusSchema = z.enum(['match', 'mismatch', 'unreadable', 'not_provided']);
export type FieldStatus = z.infer<typeof fieldStatusSchema>;

export const fieldResultSchema = z.object({
  name: z.string(),
  status: fieldStatusSchema,
  extracted_value: z.string().nullable().optional(),
  confidence: z.number().min(0).max(1).nullable().optional(),
});
export type FieldResult = z.infer<typeof fieldResultSchema>;

export const documentResultSchema = z.object({
  filename: z.string().nullable().optional(),
  document_type: z.string(),
  type_confidence: z.number().min(0).max(1).nullable().optional(),
  decision: decisionSchema,
  fields: z.array(fieldResultSchema).optional(),
});
export type DocumentResult = z.infer<typeof documentResultSchema>;

export const verifyResponseSchema = z.object({
  request_id: z.string().uuid(),
  decision: decisionSchema,
  documents: z.array(documentResultSchema),
});
export type VerifyResponse = z.infer<typeof verifyResponseSchema>;

export interface VerifyDocumentsInput {
  images: File[];
  reference: ReferenceData;
}

export const FIELD_STATUS_INFO: Record<
  FieldStatus,
  { label: string; badge: 'success' | 'danger' | 'warning' | 'neutral' }
> = {
  match: { label: 'مطابق', badge: 'success' },
  mismatch: { label: 'ناسازگار', badge: 'danger' },
  unreadable: { label: 'ناخوانا', badge: 'warning' },
  not_provided: { label: 'ارائه‌نشده', badge: 'neutral' },
};

export const DECISION_INFO: Record<
  Decision,
  { label: string; badge: 'success' | 'danger' | 'warning' }
> = {
  pass: { label: 'تأیید', badge: 'success' },
  fail: { label: 'رد', badge: 'danger' },
  uncertain: { label: 'غیرقطعی', badge: 'warning' },
};

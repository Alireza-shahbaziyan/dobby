import { describe, expect, test } from 'vitest';
import { buildReferencePayload, emptyReferenceForm } from './verification.types';

describe('document verification reference payload', () => {
  test('requires at least one non-empty reference field with a Persian message', () => {
    const result = buildReferencePayload(emptyReferenceForm());
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.formError).toBe('حداقل یکی از فیلدهای اطلاعات مرجع الزامی است.');
    }

    const whitespaceOnly = buildReferencePayload({
      ...emptyReferenceForm(),
      first_name: '   ',
    });
    expect(whitespaceOnly.ok).toBe(false);
  });

  test('builds a trimmed JSON reference with only the provided fields', () => {
    const result = buildReferencePayload({
      national_id: ' 0012345678 ',
      first_name: ' علی ',
      last_name: '',
      father_name: '  ',
      birth_date: '1370/05/12',
      birth_certificate_number: '1234',
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reference).toEqual({
        national_id: '0012345678',
        first_name: 'علی',
        birth_date: '1370/05/12',
        birth_certificate_number: '1234',
      });
      expect(JSON.parse(result.json)).toEqual(result.reference);
      expect(result.json).not.toContain('last_name');
    }
  });

  test('normalizes Persian digits to ASCII for API identifiers', () => {
    const result = buildReferencePayload({
      ...emptyReferenceForm(),
      national_id: '۰۰۱۲۳۴۵۶۷۸',
      birth_date: '۱۳۷۰/۰۵/۱۲',
      birth_certificate_number: '۱۲۳۴',
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reference).toEqual({
        national_id: '0012345678',
        birth_date: '1370/05/12',
        birth_certificate_number: '1234',
      });
    }
  });

  test('validates national ID as exactly 10 digits', () => {
    const short = buildReferencePayload({ ...emptyReferenceForm(), national_id: '12345' });
    expect(short.ok).toBe(false);
    if (!short.ok) {
      expect(short.fieldErrors.national_id).toBe('کد ملی باید دقیقاً ۱۰ رقم باشد.');
    }

    const letters = buildReferencePayload({ ...emptyReferenceForm(), national_id: '001234567a' });
    expect(letters.ok).toBe(false);

    const valid = buildReferencePayload({ ...emptyReferenceForm(), national_id: '0012345678' });
    expect(valid.ok).toBe(true);

    const persian = buildReferencePayload({ ...emptyReferenceForm(), national_id: '۰۰۱۲۳۴۵۶۷۸' });
    expect(persian.ok).toBe(true);
  });

  test('validates the Jalali birth date format only', () => {
    const badFormat = buildReferencePayload({ ...emptyReferenceForm(), birth_date: '1370-05-12' });
    expect(badFormat.ok).toBe(false);
    if (!badFormat.ok) {
      expect(badFormat.fieldErrors.birth_date).toContain('سال/ماه/روز');
    }

    const goodFormat = buildReferencePayload({ ...emptyReferenceForm(), birth_date: '1370/05/12' });
    expect(goodFormat.ok).toBe(true);

    const persianFormat = buildReferencePayload({
      ...emptyReferenceForm(),
      birth_date: '۱۳۷۰/۰۵/۱۲',
    });
    expect(persianFormat.ok).toBe(true);
  });

  test('enforces the 1–100 character limit on text fields', () => {
    const tooLong = buildReferencePayload({
      ...emptyReferenceForm(),
      first_name: 'a'.repeat(101),
    });
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) {
      expect(tooLong.fieldErrors.first_name).toBe('طول مقدار باید بین ۱ تا ۱۰۰ نویسه باشد.');
    }

    const maxLength = buildReferencePayload({
      ...emptyReferenceForm(),
      first_name: 'a'.repeat(100),
    });
    expect(maxLength.ok).toBe(true);
  });
});

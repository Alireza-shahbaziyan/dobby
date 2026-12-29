import { describe, expect, test, vi } from 'vitest';
import { createRoot, flush } from 'solid-js';
import { ApiError } from '../../lib/api/api-error';
import type { PortraitService } from './portrait.service';
import { createPortraitSettingsStore, type PortraitSettingsStore } from './portrait.store';
import type {
  PortraitResponse,
  PortraitSettingsResponse,
  PortraitThresholds,
} from './portrait.types';

const defaults: PortraitThresholds = {
  face_confidence_threshold: 0.8,
  glasses_confidence_threshold: 0.5,
  smile_confidence_threshold: 0.5,
  min_face_height_ratio: 0.15,
  max_face_height_ratio: 0.72,
  max_face_bottom_ratio: 0.92,
  min_shoulder_width_ratio: 1.25,
  min_shoulder_rows_ratio: 0.01,
};

const initialResponse: PortraitSettingsResponse = {
  settings: { ...defaults },
  defaults: { ...defaults },
  version: 0,
  updated_at: null,
};

const portraitResponse: PortraitResponse = { has_portrait: true, confidence: 0.9, reasons: [] };

function makeService(overrides: Partial<PortraitService> = {}): PortraitService {
  return {
    getSettings: vi.fn(async () => initialResponse),
    updateSettings: vi.fn(async (payload) => ({
      settings: { ...payload.settings },
      defaults: { ...defaults },
      version: payload.version + 1,
      updated_at: '2026-12-29T10:00:00Z',
    })),
    resetSettings: vi.fn(async (payload) => ({
      settings: { ...defaults },
      defaults: { ...defaults },
      version: payload.version + 1,
      updated_at: '2026-12-29T10:05:00Z',
    })),
    previewPortrait: vi.fn(async () => portraitResponse),
    checkPortrait: vi.fn(async () => portraitResponse),
    ...overrides,
  };
}

function createTestStore(service: PortraitService) {
  let store!: PortraitSettingsStore;
  const dispose = createRoot((disposeRoot) => {
    store = createPortraitSettingsStore(service);
    return disposeRoot;
  });
  return { store, dispose };
}

describe('portrait settings store', () => {
  test('loads settings and tracks dirty state, field resets, and discard', async () => {
    const service = makeService();
    const { store, dispose } = createTestStore(service);

    await store.load();
    flush();

    expect(store.loading()).toBe(false);
    expect(store.baseline()?.version).toBe(0);
    expect(store.draft()).toEqual(defaults);
    expect(store.dirty()).toBe(false);
    expect(store.canSave()).toBe(false);

    store.updateField('glasses_confidence_threshold', 0.25);
    flush();
    expect(store.draft()?.glasses_confidence_threshold).toBe(0.25);
    expect(store.dirty()).toBe(true);
    expect(store.canSave()).toBe(true);

    store.discardChanges();
    flush();
    expect(store.dirty()).toBe(false);
    expect(store.draft()?.glasses_confidence_threshold).toBe(0.5);

    store.updateField('glasses_confidence_threshold', 0.25);
    flush();
    store.resetField('glasses_confidence_threshold');
    flush();
    expect(store.draft()?.glasses_confidence_threshold).toBe(defaults.glasses_confidence_threshold);
    expect(store.dirty()).toBe(false);
    dispose();
  });

  test('sends the version and complete settings payload on save and adopts the response', async () => {
    const service = makeService();
    const { store, dispose } = createTestStore(service);
    await store.load();
    flush();

    store.updateField('glasses_confidence_threshold', 0.25);
    store.updateField('min_face_height_ratio', 0.2);
    flush();
    const result = await store.save();
    flush();

    expect(result).toEqual({ ok: true });
    expect(service.updateSettings).toHaveBeenCalledTimes(1);
    expect(service.updateSettings).toHaveBeenCalledWith({
      version: 0,
      settings: { ...defaults, glasses_confidence_threshold: 0.25, min_face_height_ratio: 0.2 },
    });
    expect(store.baseline()?.version).toBe(1);
    expect(store.baseline()?.updated_at).toBe('2026-12-29T10:00:00Z');
    expect(store.draft()?.glasses_confidence_threshold).toBe(0.25);
    expect(store.dirty()).toBe(false);
    expect(store.canSave()).toBe(false);
    dispose();
  });

  test('blocks invalid drafts before calling the API', async () => {
    const service = makeService();
    const { store, dispose } = createTestStore(service);
    await store.load();
    flush();

    store.updateField('face_confidence_threshold', 1.5);
    flush();
    expect(store.fieldErrors().face_confidence_threshold).toBeTruthy();
    expect(store.canSave()).toBe(false);

    const result = await store.save();
    flush();
    expect(result.ok).toBe(false);
    expect(service.updateSettings).not.toHaveBeenCalled();

    store.updateField('face_confidence_threshold', 0.8);
    store.updateField('min_face_height_ratio', 0.8);
    store.updateField('max_face_height_ratio', 0.5);
    flush();
    expect(store.formError()).toContain('کمتر از');
    dispose();
  });

  test('handles a 409 conflict without overwriting and refreshes latest settings explicitly', async () => {
    const latest: PortraitSettingsResponse = {
      settings: { ...defaults, glasses_confidence_threshold: 0.3 },
      defaults: { ...defaults },
      version: 2,
      updated_at: '2026-12-29T11:00:00Z',
    };
    const getSettings = vi
      .fn<PortraitService['getSettings']>()
      .mockResolvedValueOnce(initialResponse)
      .mockResolvedValueOnce(latest);
    const conflictMessage =
      'تنظیمات در جای دیگری تغییر کرده است (نسخه فعلی سرور: ۲، نسخه ارسال‌شده: ۰).';
    const updateSettings = vi.fn<PortraitService['updateSettings']>(async () => {
      throw new ApiError(conflictMessage, { status: 409 });
    });
    const service = makeService({ getSettings, updateSettings });
    const { store, dispose } = createTestStore(service);
    await store.load();
    flush();

    store.updateField('glasses_confidence_threshold', 0.25);
    flush();
    const conflict = await store.save();
    flush();

    expect(conflict).toEqual({
      ok: false,
      conflict: true,
      error: conflictMessage,
    });
    expect(store.conflictMessage()).toContain('تغییر کرده');
    expect(store.draft()?.glasses_confidence_threshold).toBe(0.25);
    expect(store.baseline()?.version).toBe(0);
    expect(store.canSave()).toBe(false);

    // A second save is blocked locally and never sends the stale version again.
    const blocked = await store.save();
    flush();
    expect(blocked).toMatchObject({ ok: false, conflict: true });
    expect(updateSettings).toHaveBeenCalledTimes(1);

    const refreshed = await store.refreshLatest();
    flush();
    expect(refreshed).toEqual({ ok: true });
    expect(getSettings).toHaveBeenCalledTimes(2);
    expect(store.conflictMessage()).toBeNull();
    expect(store.baseline()?.version).toBe(2);
    expect(store.baseline()?.settings.glasses_confidence_threshold).toBe(0.3);
    expect(store.draft()?.glasses_confidence_threshold).toBe(0.3);
    expect(store.dirty()).toBe(false);

    store.updateField('glasses_confidence_threshold', 0.4);
    flush();
    expect(store.canSave()).toBe(true);
    dispose();
  });

  test('reset calls the backend endpoint with the current version and updates state', async () => {
    const service = makeService({
      getSettings: vi.fn(async () => ({
        settings: { ...defaults, glasses_confidence_threshold: 0.25 },
        defaults: { ...defaults },
        version: 3,
        updated_at: '2026-12-29T10:00:00Z',
      })),
    });
    const { store, dispose } = createTestStore(service);
    await store.load();
    flush();

    const result = await store.resetAll();
    flush();

    expect(result).toEqual({ ok: true });
    expect(service.resetSettings).toHaveBeenCalledWith({ version: 3 });
    expect(store.baseline()?.version).toBe(4);
    expect(store.baseline()?.settings).toEqual(defaults);
    expect(store.draft()).toEqual(defaults);
    expect(store.dirty()).toBe(false);
    dispose();
  });

  test('reset conflict sets the conflict state and keeps settings intact', async () => {
    const resetSettings = vi.fn<PortraitService['resetSettings']>(async () => {
      throw new ApiError(
        'تنظیمات در جای دیگری تغییر کرده است (نسخه فعلی سرور: ۵، نسخه ارسال‌شده: ۰).',
        { status: 409 },
      );
    });
    const service = makeService({ resetSettings });
    const { store, dispose } = createTestStore(service);
    await store.load();
    flush();

    const result = await store.resetAll();
    flush();
    expect(result).toMatchObject({ ok: false, conflict: true });
    expect(store.conflictMessage()).toContain('نسخه فعلی سرور: ۵');
    expect(store.baseline()?.version).toBe(0);
    expect(store.draft()).toEqual(defaults);
    dispose();
  });

  test('records load errors and allows retrying', async () => {
    const getSettings = vi
      .fn<PortraitService['getSettings']>()
      .mockRejectedValueOnce(new ApiError('Database unavailable.', { status: 500 }))
      .mockResolvedValueOnce(initialResponse);
    const service = makeService({ getSettings });
    const { store, dispose } = createTestStore(service);

    await store.load();
    flush();
    expect(store.loadError()).toBe('Database unavailable.');
    expect(store.baseline()).toBeNull();

    await store.load();
    flush();
    expect(store.loadError()).toBeNull();
    expect(store.baseline()?.version).toBe(0);
    dispose();
  });
});

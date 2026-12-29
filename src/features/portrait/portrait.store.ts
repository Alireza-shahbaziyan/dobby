import { createMemo, createSignal } from 'solid-js';
import { ApiError, getErrorMessage } from '../../lib/api/api-error';
import {
  buildPortraitSettingsUpdate,
  portraitThresholdKeys,
  validatePortraitThresholds,
  type ThresholdFieldErrors,
} from './portrait.schema';
import { portraitService, type PortraitService } from './portrait.service';
import type {
  PortraitSettingsResponse,
  PortraitThresholds,
  SettingsActionResult,
  ThresholdKey,
} from './portrait.types';

export interface PortraitSettingsStore {
  baseline: () => PortraitSettingsResponse | null;
  draft: () => PortraitThresholds | null;
  loading: () => boolean;
  refreshing: () => boolean;
  saving: () => boolean;
  resetting: () => boolean;
  loadError: () => string | null;
  actionError: () => string | null;
  conflictMessage: () => string | null;
  dirty: () => boolean;
  fieldErrors: () => ThresholdFieldErrors;
  formError: () => string | undefined;
  canSave: () => boolean;
  load(): Promise<void>;
  updateField(key: ThresholdKey, value: number): void;
  resetField(key: ThresholdKey): void;
  discardChanges(): void;
  save(): Promise<SettingsActionResult>;
  resetAll(): Promise<SettingsActionResult>;
  refreshLatest(): Promise<SettingsActionResult>;
  dismissActionError(): void;
}

export function createPortraitSettingsStore(
  service: PortraitService = portraitService,
): PortraitSettingsStore {
  const [baseline, setBaseline] = createSignal<PortraitSettingsResponse | null>(null);
  const [draft, setDraft] = createSignal<PortraitThresholds | null>(null);
  const [loading, setLoading] = createSignal(false);
  const [refreshing, setRefreshing] = createSignal(false);
  const [saving, setSaving] = createSignal(false);
  const [resetting, setResetting] = createSignal(false);
  const [loadError, setLoadError] = createSignal<string | null>(null);
  const [actionError, setActionError] = createSignal<string | null>(null);
  const [conflictMessage, setConflictMessage] = createSignal<string | null>(null);

  const validation = createMemo(() => {
    const current = draft();
    return current ? validatePortraitThresholds(current) : null;
  });

  const fieldErrors = createMemo<ThresholdFieldErrors>(() => {
    const result = validation();
    return result && !result.ok ? result.fieldErrors : {};
  });

  const formError = createMemo<string | undefined>(() => {
    const result = validation();
    return result && !result.ok ? result.formError : undefined;
  });

  const dirty = createMemo(() => {
    const saved = baseline();
    const current = draft();
    if (!saved || !current) return false;
    return portraitThresholdKeys.some((key) => current[key] !== saved.settings[key]);
  });

  const canSave = createMemo(() => {
    const result = validation();
    return (
      baseline() !== null &&
      draft() !== null &&
      dirty() &&
      result !== null &&
      result.ok &&
      !loading() &&
      !refreshing() &&
      !saving() &&
      !resetting() &&
      conflictMessage() === null
    );
  });

  function applyResponse(response: PortraitSettingsResponse): void {
    setBaseline(response);
    setDraft({ ...response.settings });
  }

  function handleFailure(error: unknown): SettingsActionResult {
    const message = getErrorMessage(error);
    if (error instanceof ApiError && error.status === 409) {
      setConflictMessage(message);
      return { ok: false, error: message, conflict: true };
    }
    setActionError(message);
    return { ok: false, error: message };
  }

  async function load(): Promise<void> {
    if (loading()) return;
    setLoading(true);
    setLoadError(null);
    try {
      const response = await service.getSettings();
      applyResponse(response);
      setConflictMessage(null);
      setActionError(null);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  function updateField(key: ThresholdKey, value: number): void {
    setDraft((current) =>
      current && current[key] !== value ? { ...current, [key]: value } : current,
    );
    setActionError(null);
  }

  function resetField(key: ThresholdKey): void {
    const saved = baseline();
    if (!saved) return;
    const nextValue = saved.defaults[key];
    setDraft((current) =>
      current && current[key] !== nextValue ? { ...current, [key]: nextValue } : current,
    );
    setActionError(null);
  }

  function discardChanges(): void {
    const saved = baseline();
    if (!saved) return;
    setDraft(() => ({ ...saved.settings }));
    setActionError(null);
  }

  async function save(): Promise<SettingsActionResult> {
    const saved = baseline();
    const current = draft();
    if (!saved || !current) {
      return { ok: false, error: 'تنظیمات هنوز بارگذاری نشده است.' };
    }
    if (conflictMessage()) {
      return {
        ok: false,
        error: 'تنظیمات در جای دیگری تغییر کرده است. برای ذخیره، ابتدا آخرین تنظیمات را بارگذاری کنید.',
        conflict: true,
      };
    }
    const result = validatePortraitThresholds(current);
    if (!result.ok) {
      return {
        ok: false,
        error: result.formError ?? 'لطفاً موارد مشخص‌شده را پیش از ذخیره اصلاح کنید.',
        fieldErrors: result.fieldErrors,
      };
    }
    if (!dirty()) {
      return { ok: true };
    }

    setSaving(true);
    setActionError(null);
    try {
      const payload = buildPortraitSettingsUpdate(saved.version, result.data);
      const response = await service.updateSettings(payload);
      applyResponse(response);
      setConflictMessage(null);
      return { ok: true };
    } catch (error) {
      return handleFailure(error);
    } finally {
      setSaving(false);
    }
  }

  async function resetAll(): Promise<SettingsActionResult> {
    const saved = baseline();
    if (!saved) {
      return { ok: false, error: 'تنظیمات هنوز بارگذاری نشده است.' };
    }
    if (conflictMessage()) {
      return {
        ok: false,
        error: 'تنظیمات در جای دیگری تغییر کرده است. برای بازنشانی، ابتدا آخرین تنظیمات را بارگذاری کنید.',
        conflict: true,
      };
    }

    setResetting(true);
    setActionError(null);
    try {
      const response = await service.resetSettings({ version: saved.version });
      applyResponse(response);
      setConflictMessage(null);
      return { ok: true };
    } catch (error) {
      return handleFailure(error);
    } finally {
      setResetting(false);
    }
  }

  async function refreshLatest(): Promise<SettingsActionResult> {
    if (refreshing()) {
      return { ok: false, error: 'بارگذاری تنظیمات از قبل در حال انجام است.' };
    }
    setRefreshing(true);
    setActionError(null);
    try {
      const response = await service.getSettings();
      applyResponse(response);
      setConflictMessage(null);
      return { ok: true };
    } catch (error) {
      const message = getErrorMessage(error);
      setActionError(message);
      return { ok: false, error: message };
    } finally {
      setRefreshing(false);
    }
  }

  return {
    baseline,
    draft,
    loading,
    refreshing,
    saving,
    resetting,
    loadError,
    actionError,
    conflictMessage,
    dirty,
    fieldErrors,
    formError,
    canSave,
    load,
    updateField,
    resetField,
    discardChanges,
    save,
    resetAll,
    refreshLatest,
    dismissActionError: () => setActionError(null),
  };
}

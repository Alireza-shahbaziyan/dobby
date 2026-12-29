import { describe, expect, test, vi } from 'vitest';
import { createApiClient, type FetchLike } from '../../lib/api/client';
import { createPortraitService } from './portrait.service';

const defaultThresholds = {
  face_confidence_threshold: 0.8,
  glasses_confidence_threshold: 0.5,
  smile_confidence_threshold: 0.5,
  min_face_height_ratio: 0.15,
  max_face_height_ratio: 0.72,
  max_face_bottom_ratio: 0.92,
  min_shoulder_width_ratio: 1.25,
  min_shoulder_rows_ratio: 0.01,
};

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: '',
    text: async () => JSON.stringify(body),
  } as Response;
}

const settingsResponse = {
  settings: defaultThresholds,
  defaults: defaultThresholds,
  version: 2,
  updated_at: '2026-12-29T10:00:00Z',
};

const portraitResponse = { has_portrait: true, confidence: 0.94, reasons: [] };

describe('portrait service', () => {
  test('preview posts multipart image and JSON-string thresholds to the preview endpoint', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () => jsonResponse(portraitResponse));
    const service = createPortraitService(
      createApiClient({ baseUrl: 'https://api.test', fetchImpl }),
    );
    const image = new File(['image-bytes'], 'portrait.png', { type: 'image/png' });

    const result = await service.previewPortrait({
      image,
      thresholds: { glasses_confidence_threshold: 0.25 },
    });

    expect(result).toEqual(portraitResponse);
    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.test/v1/admin/portrait/preview');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
    const form = init.body as FormData;
    expect((form.get('image') as File).name).toBe('portrait.png');
    expect(form.get('thresholds')).toBe('{"glasses_confidence_threshold":0.25}');
  });

  test('preview omits thresholds when no overrides are supplied', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () => jsonResponse(portraitResponse));
    const service = createPortraitService(
      createApiClient({ baseUrl: 'https://api.test', fetchImpl }),
    );
    const image = new File(['image-bytes'], 'portrait.jpg', { type: 'image/jpeg' });

    await service.previewPortrait({ image });

    const [, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    const form = init.body as FormData;
    expect(form.get('image')).toBeTruthy();
    expect(form.get('thresholds')).toBeNull();
  });

  test('portrait check posts a single image to /v1/portrait', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () => jsonResponse(portraitResponse));
    const service = createPortraitService(
      createApiClient({ baseUrl: 'https://api.test', fetchImpl }),
    );
    const image = new File(['image-bytes'], 'portrait.jpg', { type: 'image/jpeg' });

    await service.checkPortrait(image);

    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.test/v1/portrait');
    expect(init.method).toBe('POST');
    const form = init.body as FormData;
    expect((form.get('image') as File).name).toBe('portrait.jpg');
  });

  test('update and reset send JSON payloads to the documented endpoints', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () => jsonResponse(settingsResponse));
    const service = createPortraitService(
      createApiClient({ baseUrl: 'https://api.test', fetchImpl }),
    );

    const updated = await service.updateSettings({ version: 1, settings: defaultThresholds });
    expect(updated.version).toBe(2);
    const [updateUrl, updateInit] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(updateUrl).toBe('https://api.test/v1/admin/portrait/settings');
    expect(updateInit.method).toBe('PUT');
    expect(JSON.parse(updateInit.body as string)).toEqual({
      version: 1,
      settings: defaultThresholds,
    });

    await service.resetSettings({ version: 2 });
    const [resetUrl, resetInit] = fetchImpl.mock.calls[1] as [string, RequestInit];
    expect(resetUrl).toBe('https://api.test/v1/admin/portrait/settings/reset');
    expect(resetInit.method).toBe('POST');
    expect(JSON.parse(resetInit.body as string)).toEqual({ version: 2 });
  });
});

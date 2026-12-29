import { apiClient, type ApiClient } from '../../lib/api/client';
import { API_ENDPOINTS } from '../../lib/api/endpoints';
import {
  portraitResponseSchema,
  portraitSettingsResponseSchema,
} from './portrait.schema';
import type {
  PortraitPreviewInput,
  PortraitResponse,
  PortraitSettingsReset,
  PortraitSettingsResponse,
  PortraitSettingsUpdate,
} from './portrait.types';

export interface PortraitService {
  getSettings(): Promise<PortraitSettingsResponse>;
  updateSettings(payload: PortraitSettingsUpdate): Promise<PortraitSettingsResponse>;
  resetSettings(payload: PortraitSettingsReset): Promise<PortraitSettingsResponse>;
  previewPortrait(input: PortraitPreviewInput): Promise<PortraitResponse>;
  checkPortrait(image: File): Promise<PortraitResponse>;
}

export function createPortraitService(client: ApiClient = apiClient): PortraitService {
  return {
    getSettings() {
      return client.request<PortraitSettingsResponse>(API_ENDPOINTS.portrait.settings, {
        schema: portraitSettingsResponseSchema,
      });
    },

    updateSettings(payload) {
      return client.request<PortraitSettingsResponse>(API_ENDPOINTS.portrait.settings, {
        method: 'PUT',
        body: {
          version: payload.version,
          settings: payload.settings,
        },
        schema: portraitSettingsResponseSchema,
      });
    },

    resetSettings(payload) {
      return client.request<PortraitSettingsResponse>(API_ENDPOINTS.portrait.resetSettings, {
        method: 'POST',
        body: { version: payload.version },
        schema: portraitSettingsResponseSchema,
      });
    },

    previewPortrait(input) {
      const form = new FormData();
      form.append('image', input.image, input.image.name);
      if (input.thresholds && Object.keys(input.thresholds).length > 0) {
        form.append('thresholds', JSON.stringify(input.thresholds));
      }
      return client.request<PortraitResponse>(API_ENDPOINTS.portrait.preview, {
        method: 'POST',
        body: form,
        schema: portraitResponseSchema,
      });
    },

    checkPortrait(image) {
      const form = new FormData();
      form.append('image', image, image.name);
      return client.request<PortraitResponse>(API_ENDPOINTS.portrait.check, {
        method: 'POST',
        body: form,
        schema: portraitResponseSchema,
      });
    },
  };
}

export const portraitService = createPortraitService();

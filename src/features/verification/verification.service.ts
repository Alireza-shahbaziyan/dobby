import { apiClient, type ApiClient } from '../../lib/api/client';
import { API_ENDPOINTS } from '../../lib/api/endpoints';
import {
  verifyResponseSchema,
  type ReferenceData,
  type VerifyResponse,
} from './verification.types';

export interface VerifyDocumentsInput {
  images: File[];
  reference: ReferenceData;
}

export interface VerificationService {
  verify(input: VerifyDocumentsInput): Promise<VerifyResponse>;
}

export function createVerificationService(client: ApiClient = apiClient): VerificationService {
  return {
    verify(input) {
      const form = new FormData();
      for (const image of input.images) {
        form.append('images', image, image.name);
      }
      form.append('reference', JSON.stringify(input.reference));
      return client.request<VerifyResponse>(API_ENDPOINTS.verification.verify, {
        method: 'POST',
        body: form,
        schema: verifyResponseSchema,
      });
    },
  };
}

export const verificationService = createVerificationService();

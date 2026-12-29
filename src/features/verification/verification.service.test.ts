import { describe, expect, test, vi } from 'vitest';
import { createApiClient, type FetchLike } from '../../lib/api/client';
import { createVerificationService } from './verification.service';

const verifyResponse = {
  request_id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  decision: 'uncertain',
  documents: [
    {
      filename: 'card-front.png',
      document_type: 'unknown',
      decision: 'uncertain',
      fields: [],
    },
  ],
};

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    statusText: '',
    text: async () => JSON.stringify(body),
  } as Response;
}

describe('verification service', () => {
  test('posts repeated images and a JSON-string reference to /v1/verify', async () => {
    const fetchImpl = vi.fn<FetchLike>(async () => jsonResponse(verifyResponse));
    const service = createVerificationService(
      createApiClient({ baseUrl: 'https://api.test', fetchImpl }),
    );
    const front = new File(['front'], 'card-front.png', { type: 'image/png' });
    const back = new File(['back'], 'card-back.jpg', { type: 'image/jpeg' });

    const result = await service.verify({
      images: [front, back],
      reference: { national_id: '0012345678', first_name: 'Ali' },
    });

    expect(result).toEqual(verifyResponse);
    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.test/v1/verify');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');

    const form = init.body as FormData;
    const images = form.getAll('images') as File[];
    expect(images.map((image) => image.name)).toEqual(['card-front.png', 'card-back.jpg']);
    expect(form.get('reference')).toBe('{"national_id":"0012345678","first_name":"Ali"}');
  });
});

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createRoot, flush } from 'solid-js';
import {
  MAX_IMAGE_SIZE_BYTES,
  createImageSelection,
  validateImageFile,
} from './files';

const originalCreateObjectUrl = URL.createObjectURL;
const originalRevokeObjectUrl = URL.revokeObjectURL;

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:mock-preview');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  URL.createObjectURL = originalCreateObjectUrl;
  URL.revokeObjectURL = originalRevokeObjectUrl;
});

function fileWithSize(name: string, type: string, size: number): File {
  const file = new File(['x'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

describe('image file validation', () => {
  test('accepts JPEG and PNG images within the size limit', () => {
    expect(validateImageFile(fileWithSize('photo.jpg', 'image/jpeg', 1024))).toBeNull();
    expect(validateImageFile(fileWithSize('photo.png', 'image/png', MAX_IMAGE_SIZE_BYTES))).toBeNull();
  });

  test('rejects empty files, unsupported types, and files over 10 MB with Persian messages', () => {
    expect(validateImageFile(fileWithSize('empty.png', 'image/png', 0))).toBe(
      'فایل تصویر انتخاب‌شده خالی است.',
    );
    expect(validateImageFile(fileWithSize('doc.pdf', 'application/pdf', 1024))).toBe(
      'فقط تصاویر JPEG و PNG پشتیبانی می‌شوند.',
    );
    expect(
      validateImageFile(fileWithSize('huge.png', 'image/png', MAX_IMAGE_SIZE_BYTES + 1)),
    ).toBe('حجم تصویر باید حداکثر ۱۰ مگابایت باشد.');
  });

  test('image selection enforces the file count and reports rejected files', () => {
    let selection!: ReturnType<typeof createImageSelection>;
    const dispose = createRoot((disposeRoot) => {
      selection = createImageSelection({ maxFiles: 2, multiple: true });
      return disposeRoot;
    });

    const first = fileWithSize('one.png', 'image/png', 100);
    const second = fileWithSize('two.jpg', 'image/jpeg', 100);
    const third = fileWithSize('three.png', 'image/png', 100);
    const bad = fileWithSize('notes.txt', 'text/plain', 100);

    selection.addFiles([first, bad, second, third]);
    flush();
    expect(selection.items().map((item) => item.file.name)).toEqual(['one.png', 'two.jpg']);
    expect(selection.errors().some((message) => message.includes('notes.txt'))).toBe(true);
    expect(selection.errors().some((message) => message === 'حداکثر ۲ تصویر مجاز است.')).toBe(true);

    selection.remove(selection.items()[0].id);
    flush();
    expect(selection.items().map((item) => item.file.name)).toEqual(['two.jpg']);

    selection.addFiles([third]);
    flush();
    expect(selection.items().map((item) => item.file.name)).toEqual(['two.jpg', 'three.png']);
    expect(selection.errors()).toEqual([]);

    selection.clear();
    flush();
    expect(selection.items()).toEqual([]);
    expect(selection.errors()).toEqual([]);
    dispose();
  });

  test('single-file selection replaces the previous image', () => {
    let selection!: ReturnType<typeof createImageSelection>;
    const dispose = createRoot((disposeRoot) => {
      selection = createImageSelection({ maxFiles: 1, multiple: false });
      return disposeRoot;
    });

    const first = fileWithSize('one.png', 'image/png', 100);
    const second = fileWithSize('two.jpg', 'image/jpeg', 100);
    selection.addFiles([first]);
    flush();
    selection.addFiles([second]);
    flush();

    expect(selection.items()).toHaveLength(1);
    expect(selection.items()[0].file.name).toBe('two.jpg');
    dispose();
  });
});

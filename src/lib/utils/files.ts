import { createSignal } from 'solid-js';
import { toPersianDigits } from './format';

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_VERIFY_IMAGES = 5;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png'] as const;
export const ACCEPTED_IMAGE_ACCEPT_ATTR = 'image/jpeg,image/png';

export function validateImageFile(file: File): string | null {
  if (file.size === 0) return 'فایل تصویر انتخاب‌شده خالی است.';
  if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
    return 'فقط تصاویر JPEG و PNG پشتیبانی می‌شوند.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'حجم تصویر باید حداکثر ۱۰ مگابایت باشد.';
  }
  return null;
}

export interface SelectedImage {
  id: string;
  file: File;
  url: string;
}

export interface ImageSelection {
  items: () => SelectedImage[];
  errors: () => string[];
  addFiles(files: File[]): void;
  remove(id: string): void;
  clear(): void;
  clearErrors(): void;
  /** Revokes object URLs without writing to signals — call from an onSettled cleanup. */
  dispose(): void;
}

function revokeUrl(url: string): void {
  if (url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(url);
  }
}

function createObjectUrl(file: File): string {
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    return URL.createObjectURL(file);
  }
  return '';
}

export function createImageSelection(options: {
  maxFiles: number;
  multiple?: boolean;
}): ImageSelection {
  const [items, setItems] = createSignal<SelectedImage[]>([]);
  const [errors, setErrors] = createSignal<string[]>([]);
  let sequence = 0;

  function addFiles(files: File[]): void {
    if (files.length === 0) return;

    const multiple = options.multiple ?? options.maxFiles > 1;
    const nextErrors: string[] = [];
    const accepted: SelectedImage[] = [];

    if (!multiple) {
      const file = files[0];
      const problem = validateImageFile(file);
      if (problem) {
        setErrors([problem]);
        return;
      }
      for (const existing of items()) revokeUrl(existing.url);
      const entry: SelectedImage = {
        id: `image-${++sequence}`,
        file,
        url: createObjectUrl(file),
      };
      setItems([entry]);
      setErrors([]);
      return;
    }

    let current = items();
    for (const file of files) {
      const problem = validateImageFile(file);
      if (problem) {
        nextErrors.push(`${file.name}: ${problem}`);
        continue;
      }
      if (current.length + accepted.length >= options.maxFiles) {
        nextErrors.push(`حداکثر ${toPersianDigits(options.maxFiles)} تصویر مجاز است.`);
        continue;
      }
      accepted.push({
        id: `image-${++sequence}`,
        file,
        url: createObjectUrl(file),
      });
    }

    if (accepted.length > 0) {
      setItems([...current, ...accepted]);
    }
    setErrors(nextErrors);
  }

  function remove(id: string): void {
    const current = items();
    const target = current.find((item) => item.id === id);
    if (!target) return;
    revokeUrl(target.url);
    setItems(current.filter((item) => item.id !== id));
    setErrors([]);
  }

  function clear(): void {
    for (const item of items()) revokeUrl(item.url);
    setItems([]);
    setErrors([]);
  }

  function clearErrors(): void {
    setErrors([]);
  }

  function dispose(): void {
    for (const item of items()) revokeUrl(item.url);
  }

  return {
    items,
    errors,
    addFiles,
    remove,
    clear,
    clearErrors,
    dispose,
  };
}

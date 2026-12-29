import { cleanup, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, test } from 'vitest';
import { PortraitResult } from './PortraitResult';

afterEach(() => cleanup());

describe('<PortraitResult />', () => {
  test('shows an accepted portrait with its confidence', () => {
    const { getByText } = render(() => (
      <PortraitResult result={{ has_portrait: true, confidence: 0.94, reasons: [] }} />
    ));

    expect(getByText('پرتره پذیرفته شد')).toBeInTheDocument();
    expect(getByText('۹۴٫۰٪')).toBeInTheDocument();
    expect(getByText('این تصویر تمام الزامات فعال پرتره را برآورده می‌کند.')).toBeInTheDocument();
  });

  test('lists readable rejection reasons and codes', () => {
    const { getByText } = render(() => (
      <PortraitResult
        result={{
          has_portrait: false,
          confidence: 0.91,
          reasons: ['glasses_detected', 'smiling'],
        }}
      />
    ));

    expect(getByText('پذیرفته نشد')).toBeInTheDocument();
    expect(getByText('عینک شناسایی شد')).toBeInTheDocument();
    expect(getByText('لبخند شناسایی شد')).toBeInTheDocument();
    expect(getByText('glasses_detected')).toBeInTheDocument();
    expect(getByText('smiling')).toBeInTheDocument();
  });

  test('handles a missing confidence value', () => {
    const { getByText } = render(() => (
      <PortraitResult result={{ has_portrait: false, confidence: null, reasons: ['no_face'] }} />
    ));

    expect(getByText('در دسترس نیست')).toBeInTheDocument();
    expect(getByText('چهره‌ای شناسایی نشد')).toBeInTheDocument();
  });
});

import type { Component } from 'solid-js';

export interface IconProps {
  class?: string;
}

function createIcon(paths: string, displayName: string): Component<IconProps> {
  const Icon: Component<IconProps> = (props) => (
    <svg
      class={props.class ?? 'h-5 w-5'}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      data-icon={displayName}
    >
      <path d={paths} />
    </svg>
  );
  return Icon;
}

export const IconDashboard = createIcon(
  'M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z',
  'Dashboard',
);

export const IconSliders = createIcon(
  'M4 6h9m3 0h4M4 12h3m3 0h10M4 18h11m3 0h2M15 4v4M9 10v4M17 16v4',
  'Sliders',
);

export const IconEye = createIcon(
  'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Zm9.5 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  'Eye',
);

export const IconEyeOff = createIcon(
  'M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3 3.7M6.4 7.4A16.6 16.6 0 0 0 2.5 12s3.5 6 9.5 6c1.2 0 2.4-.2 3.4-.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
  'EyeOff',
);

export const IconScanFace = createIcon(
  'M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9h.01M15 9h.01M9 14a4 4 0 0 0 6 0',
  'ScanFace',
);

export const IconFileCheck = createIcon(
  'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Zm0 0v5h5M9 14l2 2 4-4',
  'FileCheck',
);

export const IconLogout = createIcon(
  'M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3M16 17l5-5-5-5M21 12H9',
  'Logout',
);

export const IconMenu = createIcon('M4 6h16M4 12h16M4 18h16', 'Menu');

export const IconX = createIcon('M6 6l12 12M18 6 6 18', 'X');

export const IconSun = createIcon(
  'M12 4V2m0 20v-2m8-8h2M2 12h2m13.7-5.7 1.4-1.4M4.9 19.1l1.4-1.4m11.4 0 1.4 1.4M4.9 4.9l1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  'Sun',
);

export const IconMoon = createIcon(
  'M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z',
  'Moon',
);

export const IconPalette = createIcon(
  'M12 3a9 9 0 1 0 0 18h1.5a1.5 1.5 0 0 0 0-3H12a2 2 0 0 1 0-4h4.5A4.5 4.5 0 0 0 21 9.5C21 5.9 17 3 12 3ZM7.5 10.5h.01M9.5 7h.01M14.5 7h.01M17 10h.01',
  'Palette',
);

export const IconAlertTriangle = createIcon(
  'M10.3 4.3 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0ZM12 9v4M12 17h.01',
  'AlertTriangle',
);

export const IconCheckCircle = createIcon(
  'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8.5 12.5l2.5 2.5 4.5-5',
  'CheckCircle',
);

export const IconInfo = createIcon(
  'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5M12 8h.01',
  'Info',
);

export const IconXCircle = createIcon(
  'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9l6 6M15 9l-6 6',
  'XCircle',
);

export const IconUpload = createIcon(
  'M12 16V4m0 0L7 9m5-5 5 5M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
  'Upload',
);

export const IconTrash = createIcon(
  'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  'Trash',
);

export const IconRotateCcw = createIcon(
  'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5',
  'RotateCcw',
);

export const IconSave = createIcon(
  'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2ZM7 3v6h9V3M8 21v-7h8v7',
  'Save',
);

export const IconLock = createIcon(
  'M7 11V8a5 5 0 0 1 10 0v3M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z',
  'Lock',
);

export const IconArrowLeft = createIcon('M19 12H5m0 0 5-5m-5 5 5 5', 'ArrowLeft');

export const IconShield = createIcon(
  'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10ZM9 12l2 2 4-4',
  'Shield',
);

export const IconFileText = createIcon(
  'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Zm0 0v5h5M9 13h6M9 17h6',
  'FileText',
);

export const IconUser = createIcon(
  'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z',
  'User',
);

export const IconRefresh = createIcon(
  'M21 12a9 9 0 0 1-15.5 6.3L3 16m0 5v-5h5M3 12a9 9 0 0 1 15.5-6.3L21 8m0-5v5h-5',
  'Refresh',
);

export const IconChevronDown = createIcon('m6 9 6 6 6-6', 'ChevronDown');
export const IconCheck = createIcon('m5 12 4 4L19 6', 'Check');

import type { ParentProps } from 'solid-js';
import { HydrationScript } from '@solidjs/web';

// Applies the persisted theme before first paint to avoid a light-mode flash.
// Keep the storage key in sync with src/lib/theme/theme.ts (THEME_STORAGE_KEY).
const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('dobby.theme');if(t==='light'||t==='dark'||t==='chocolate'){document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t==='light'?'light':'dark';}}catch(e){}})();`;

export default function Document(props: ParentProps) {
  return (
    <html lang="fa" dir="rtl" data-theme="light">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content="دابی — داشبورد مدیریت سرویس اعتبارسنجی مدارک وری‌داک."
        />
        <meta name="theme-color" content="#F8FAFC" />
        <link rel="icon" href="/favicon.ico" />
        <title>دابی — مدیریت وری‌داک</title>
        <script>{THEME_INIT_SCRIPT}</script>
        <HydrationScript />
      </head>
      <body class="min-h-screen bg-bg font-sans text-fg antialiased">{props.children}</body>
    </html>
  );
}

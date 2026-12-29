import { For, Show } from 'solid-js';
import type { SelectedImage } from '../../lib/utils/files';
import { formatFileSize } from '../../lib/utils/format';
import { IconFileText, IconTrash } from './icons';

export interface SelectedImagesProps {
  items: readonly SelectedImage[];
  onRemove: (id: string) => void;
  disabled?: boolean;
  columns?: 1 | 2 | 3;
}

export function SelectedImages(props: SelectedImagesProps) {
  const isSingle = () => props.columns === 1;

  return (
    <ul
      class={[
        'grid gap-3',
        props.columns === 1
          ? 'grid-cols-1'
          : props.columns === 3
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            : 'grid-cols-1 sm:grid-cols-2',
      ]}
    >
      <For each={props.items}>
        {(item) => (
          <li
            class={[
              'overflow-hidden rounded-xl border border-border bg-surface',
              isSingle() ? 'block' : 'flex items-center gap-3 p-3',
            ]}
          >
            <Show
              when={isSingle()}
              fallback={
                <>
                  <div class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-elevated">
                    <Show when={item.url} fallback={<IconFileText class="h-6 w-6 text-muted" />}>
                      <img
                        src={item.url}
                        alt={`پیش‌نمایش ${item.file.name}`}
                        class="h-full w-full object-cover"
                      />
                    </Show>
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-medium text-fg" title={item.file.name}>
                      <bdi>{item.file.name}</bdi>
                    </p>
                    <p class="mt-0.5 text-xs text-muted">{formatFileSize(item.file.size)}</p>
                  </div>
                  <RemoveButton
                    label={`حذف ${item.file.name}`}
                    disabled={props.disabled}
                    onClick={() => props.onRemove(item.id)}
                  />
                </>
              }
            >
              <div class="flex h-64 items-center justify-center bg-surface-elevated">
                <Show when={item.url} fallback={<IconFileText class="h-10 w-10 text-muted" />}>
                  <img
                    src={item.url}
                    alt={`پیش‌نمایش ${item.file.name}`}
                    class="h-full w-full object-contain"
                  />
                </Show>
              </div>
              <div class="flex items-center gap-3 border-t border-border p-3">
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium text-fg" title={item.file.name}>
                    <bdi>{item.file.name}</bdi>
                  </p>
                  <p class="mt-0.5 text-xs text-muted">{formatFileSize(item.file.size)}</p>
                </div>
                <RemoveButton
                  label={`حذف ${item.file.name}`}
                  disabled={props.disabled}
                  onClick={() => props.onRemove(item.id)}
                />
              </div>
            </Show>
          </li>
        )}
      </For>
    </ul>
  );
}

function RemoveButton(props: { label: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
      aria-label={props.label}
      disabled={props.disabled}
      onClick={() => props.onClick()}
    >
      <IconTrash class="h-4 w-4" />
    </button>
  );
}

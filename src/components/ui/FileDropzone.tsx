import { Show, createSignal } from 'solid-js';
import { ACCEPTED_IMAGE_ACCEPT_ATTR } from '../../lib/utils/files';
import { IconUpload } from './icons';

export interface FileDropzoneProps {
  id: string;
  label: string;
  description?: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}

export function FileDropzone(props: FileDropzoneProps) {
  const [dragging, setDragging] = createSignal(false);

  function handleFiles(files: FileList | null | undefined): void {
    if (props.disabled || !files || files.length === 0) return;
    const list = Array.from(files);
    props.onFiles(props.multiple ? list : list.slice(0, 1));
  }

  return (
    <div
      class={[
        'rounded-xl border border-dashed border-border-strong bg-surface p-6 text-center transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/30',
        { 'border-primary bg-primary-soft': dragging(), 'opacity-60': props.disabled },
      ]}
      onDragOver={(event) => {
        event.preventDefault();
        if (!props.disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        handleFiles(event.dataTransfer?.files);
      }}
    >
      <input
        id={props.id}
        type="file"
        class="sr-only"
        accept={ACCEPTED_IMAGE_ACCEPT_ATTR}
        multiple={props.multiple}
        disabled={props.disabled}
        onChange={(event) => {
          handleFiles(event.currentTarget.files);
          event.currentTarget.value = '';
        }}
      />
      <label
        for={props.id}
        class={['flex flex-col items-center gap-2', props.disabled ? 'cursor-not-allowed' : 'cursor-pointer']}
      >
        <span class="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
          <IconUpload class="h-5 w-5" />
        </span>
        <span class="text-sm font-medium text-fg">{props.label}</span>
        <Show when={props.description}>
          <span class="max-w-md text-xs leading-relaxed text-muted">{props.description}</span>
        </Show>
      </label>
    </div>
  );
}

import type { JSX } from '@solidjs/web';
import { Button } from './Button';
import { Modal } from './Modal';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children: JSX.Element;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger';
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  return (
    <Modal
      open={props.open}
      onClose={props.onCancel}
      title={props.title}
      busy={props.busy}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={() => props.onCancel()} disabled={props.busy}>
            {props.cancelLabel ?? 'انصراف'}
          </Button>
          <Button
            variant={props.variant ?? 'primary'}
            onClick={() => props.onConfirm()}
            loading={props.busy}
          >
            {props.confirmLabel ?? 'تأیید'}
          </Button>
        </>
      }
    >
      {props.children}
    </Modal>
  );
}

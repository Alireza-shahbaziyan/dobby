import { cleanup, fireEvent, render, within } from '@solidjs/testing-library';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { flush } from 'solid-js';
import { ConfirmDialog } from './ConfirmDialog';
import { Button } from './Button';
import { Alert } from './Alert';

afterEach(() => cleanup());

describe('<ConfirmDialog />', () => {
  test('renders an accessible dialog and handles confirm, cancel, and Escape', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const { baseElement } = render(() => (
      <ConfirmDialog
        open={true}
        title="Reset settings?"
        confirmLabel="Reset"
        cancelLabel="Cancel"
        onConfirm={onConfirm}
        onCancel={onCancel}
      >
        <p>All thresholds return to defaults.</p>
      </ConfirmDialog>
    ));
    const queries = within(baseElement);

    const dialog = queries.getByRole('dialog', { name: 'Reset settings?' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(queries.getByText('All thresholds return to defaults.')).toBeInTheDocument();

    fireEvent.click(queries.getByRole('button', { name: 'Reset' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(queries.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  test('disables actions and ignores Escape while busy', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const { baseElement } = render(() => (
      <ConfirmDialog
        open={true}
        title="Working"
        busy={true}
        onConfirm={onConfirm}
        onCancel={onCancel}
      >
        <p>Please wait.</p>
      </ConfirmDialog>
    ));
    const queries = within(baseElement);

    const dialog = queries.getByRole('dialog');
    expect(queries.getByRole('button', { name: 'انصراف' })).toBeDisabled();
    expect(queries.getByRole('button', { name: 'تأیید' })).toBeDisabled();

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(onCancel).not.toHaveBeenCalled();
  });
});

describe('<Button /> and <Alert />', () => {
  test('Button disables itself and exposes busy state while loading', () => {
    const onClick = vi.fn();
    const { getByRole } = render(() => (
      <Button loading={true} onClick={onClick}>
        Save
      </Button>
    ));

    const button = getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(button);
    flush();
    expect(onClick).not.toHaveBeenCalled();
  });

  test('Alert uses appropriate live-region roles', () => {
    const danger = render(() => (
      <Alert variant="danger" title="Failed">
        Something broke.
      </Alert>
    ));
    expect(danger.getByRole('alert')).toHaveTextContent('Failed');
    cleanup();

    const info = render(() => <Alert variant="info">FYI</Alert>);
    expect(info.getByRole('status')).toHaveTextContent('FYI');
  });
});

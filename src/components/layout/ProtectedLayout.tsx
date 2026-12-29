import type { RouteSectionProps } from '@solidjs/router';
import { RequireAuth } from '../../features/auth/components/RequireAuth';
import { AppShell } from './AppShell';

export default function ProtectedLayout(props: RouteSectionProps) {
  return (
    <RequireAuth>
      <AppShell>{props.children}</AppShell>
    </RequireAuth>
  );
}

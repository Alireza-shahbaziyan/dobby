import { Match, Switch, createEffect, type ParentProps } from 'solid-js';
import { useLocation, useNavigate } from '@solidjs/router';
import { FullPageLoader } from '../../../components/ui/FullPageLoader';
import { loginHref } from '../../../lib/routes';
import { useAuth } from '../auth.context';

export function RequireAuth(props: ParentProps) {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const status = () => auth.state().status;

  createEffect(
    () => status(),
    (current) => {
      if (current !== 'unauthenticated') return;
      const requestedPath = `${location.pathname}${location.search}`;
      navigate(loginHref(requestedPath), { replace: true });
    },
  );

  return (
    <Switch fallback={<FullPageLoader message="در حال بررسی نشست شما…" />}>
      <Match when={status() === 'authenticated'}>{props.children}</Match>
      <Match when={status() === 'unauthenticated'}>
        <FullPageLoader message="در حال انتقال به صفحه ورود…" />
      </Match>
    </Switch>
  );
}

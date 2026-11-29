import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useMe } from '../hooks/useAuth';
import { ErrorAlert } from './ErrorAlert';
import { Loading } from './Loading';

/** Renders its children only with a valid session; otherwise sends the user to /login and back afterwards. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { data: me, isPending, error } = useMe();
  const location = useLocation();

  if (isPending) {
    return <Loading />;
  }
  if (error) {
    return <ErrorAlert error={error} className="m-4" />;
  }
  if (!me) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return children;
}

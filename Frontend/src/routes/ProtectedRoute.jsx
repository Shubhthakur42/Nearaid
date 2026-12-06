import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { Skeleton } from '../components/ui/Skeleton';

function getRoleHome(role) {
  return role === 'admin' ? '/admin' : '/dashboard';
}

export function SessionLoadingScreen() {
  return (
    <div
      style={{
        minBlockSize: '100dvh',
        display: 'grid',
        placeItems: 'center',
        padding: '2rem',
        backgroundColor: 'var(--bg-ink)',
      }}
      aria-busy="true"
      aria-label="Restoring your session"
    >
      <div
        style={{
          inlineSize: 'min(100%, 24rem)',
          display: 'grid',
          gap: '0.875rem',
          padding: '1.5rem',
          borderRadius: 'var(--radius-lg)',
          backgroundColor: 'var(--surface-1)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <Skeleton height="1.5rem" width="45%" />
        <Skeleton height="0.875rem" width="80%" />
        <Skeleton height="2.75rem" />
      </div>
    </div>
  );
}

export function ProtectedRoute({ allowedRoles, requireApprovedResponder = false, children }) {
  const { user, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <SessionLoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHome(user.role)} replace />;
  }

  if (requireApprovedResponder && user.responderStatus !== 'approved') {
    return <Navigate to="/dashboard?mode=help" replace />;
  }

  return children || <Outlet />;
}

export function GuestRoute({ children }) {
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return <SessionLoadingScreen />;
  }

  if (user) {
    return <Navigate to={getRoleHome(user.role)} replace />;
  }

  return children || <Outlet />;
}

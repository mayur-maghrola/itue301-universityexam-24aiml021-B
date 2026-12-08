import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/authContext.js';

/**
 * Protects routes that require authentication and optionally a specific role.
 * Redirects unauthenticated visitors (missing token) to '/'.
 * Redirects authenticated users without the required role to '/my-parcels'.
 */
export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}

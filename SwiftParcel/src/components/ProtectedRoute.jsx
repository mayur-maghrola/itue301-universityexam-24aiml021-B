import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Protects routes that require authentication and optionally a specific role.
 * Redirects unauthenticated visitors (missing token) to '/'.
 */
export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return (
      <section className="page-container">
        <div className="card access-denied-card">
          <span className="access-code">403 · Restricted Route</span>
          <h1>Access Denied</h1>
          <p>
            This route requires the <strong>{requiredRole}</strong> role. You
            are currently signed in as <strong>{role}</strong>.
          </p>
          <div className="form-actions">
            <Link to="/my-parcels" className="btn btn-primary">
              Go to My Parcels
            </Link>
            <Link to="/" className="btn btn-secondary">
              Switch Account
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return children;
}

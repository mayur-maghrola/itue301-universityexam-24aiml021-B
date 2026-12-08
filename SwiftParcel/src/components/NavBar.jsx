import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = (path) =>
    location.pathname === path ? 'nav-link nav-link-active' : 'nav-link';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-link">
          <span className="brand-badge">SP</span>
          <span className="brand-text">SwiftParcel</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <Link to="/" className={linkClass('/')}>
            Login
          </Link>
          <Link to="/book" className={linkClass('/book')}>
            Book Parcel
          </Link>
          <Link to="/my-parcels" className={linkClass('/my-parcels')}>
            My Parcels
          </Link>
          <Link to="/agent" className={linkClass('/agent')}>
            Agent Panel
          </Link>
        </nav>

        <div className="nav-auth">
          {token ? (
            <>
              <span className="user-chip">
                {customer?.name || 'User'}
                <span className="role-badge">{role}</span>
              </span>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <span className="guest-status">Not signed in</span>
          )}
        </div>
      </div>
    </header>
  );
}

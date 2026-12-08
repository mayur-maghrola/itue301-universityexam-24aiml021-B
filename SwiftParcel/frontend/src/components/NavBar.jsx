import {
  LogIn,
  LogOut,
  Package,
  PackagePlus,
  ShieldCheck,
  Truck,
  User,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext.js';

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
          <span className="brand-badge">
            <Truck size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-text">SwiftParcel</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <Link to="/" className={linkClass('/')}>
            <LogIn size={15} />
            <span>Login</span>
          </Link>
          <Link to="/book" className={linkClass('/book')}>
            <PackagePlus size={15} />
            <span>Book</span>
          </Link>
          <Link to="/my-parcels" className={linkClass('/my-parcels')}>
            <Package size={15} />
            <span>My Parcels</span>
          </Link>
          <Link to="/agent" className={linkClass('/agent')}>
            <ShieldCheck size={15} />
            <span>Agent</span>
          </Link>
        </nav>

        <div className="nav-auth">
          {token ? (
            <>
              <span className="user-chip">
                <User size={14} />
                <span>{customer?.name || 'Account'}</span>
                <span className="role-badge">{role}</span>
              </span>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleLogout}
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <span className="guest-status">Guest</span>
          )}
        </div>
      </div>
    </header>
  );
}

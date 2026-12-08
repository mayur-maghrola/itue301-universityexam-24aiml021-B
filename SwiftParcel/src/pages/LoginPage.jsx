import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext.js';

export default function LoginPage() {
  const { customer, token, role, login, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [error, setError] = useState('');

  const completeSignIn = (userEmail, userRole, displayName) => {
    const mockToken = `demo-jwt-${userRole}-${Date.now()}`;
    login({
      customer: {
        name: displayName,
        email: userEmail,
        role: userRole,
      },
      token: mockToken,
      role: userRole,
    });
    navigate(userRole === 'agent' ? '/agent' : '/my-parcels');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    const derivedName = email.split('@')[0] || 'SwiftParcel User';
    completeSignIn(email.trim(), selectedRole, derivedName);
  };

  return (
    <section className="page-container login-layout">
      <div className="hero-panel">
        <span className="eyebrow">Regional Courier Platform</span>
        <h1>Track &amp; dispatch parcels without spreadsheets.</h1>
        <p className="hero-copy">
          SwiftParcel replaces phone bookings and manual logs with instant
          booking estimates, live parcel tracking, and role-based dispatch.
        </p>

        <div className="feature-list">
          <div className="feature-item">
            <strong>Transparent Pricing</strong>
            <span>₹50 base + ₹20/kg (1.5× for Express)</span>
          </div>
          <div className="feature-item">
            <strong>Live Status Badges</strong>
            <span>Booked, In Transit, Out for Delivery, Delivered</span>
          </div>
          <div className="feature-item">
            <strong>Role-Based Access</strong>
            <span>Separate customer tracking &amp; delivery agent dispatch</span>
          </div>
        </div>
      </div>

      <div className="card login-card">
        {token ? (
          <div className="signed-in-box">
            <h2>Active Session</h2>
            <p>
              Signed in as <strong>{customer?.name || customer?.email}</strong>{' '}
              ({role}).
            </p>
            <div className="form-actions">
              <Link to="/book" className="btn btn-primary">
                Book a Parcel
              </Link>
              <Link to="/my-parcels" className="btn btn-secondary">
                View My Parcels
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className="btn btn-secondary">
                  Open Agent Panel
                </Link>
              )}
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={logout}
              >
                Logout
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2>Sign in to SwiftParcel</h2>
            <p className="card-subtitle">
              Use your account credentials or choose a quick demo role below.
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="form-stack">
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aarav@swiftparcel.in"
                  autoComplete="email"
                />
              </label>

              <label className="field">
                <span>Password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                />
              </label>

              <label className="field">
                <span>Role (Task 1 Preview)</span>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                >
                  <option value="customer">Customer</option>
                  <option value="agent">Delivery Agent</option>
                  <option value="admin">Admin</option>
                </select>
              </label>

              <button type="submit" className="btn btn-primary btn-block">
                Sign In
              </button>
            </form>

            <div className="demo-divider">
              <span>Quick Demo Sign-In</span>
            </div>

            <div className="demo-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  completeSignIn('customer@swiftparcel.in', 'customer', 'Aarav Patel')
                }
              >
                Demo Customer
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  completeSignIn('agent@swiftparcel.in', 'agent', 'Riya Shah (Agent)')
                }
              >
                Demo Agent
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

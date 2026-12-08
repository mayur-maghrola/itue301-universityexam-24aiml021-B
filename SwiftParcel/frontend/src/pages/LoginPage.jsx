import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext.js';
import { apiRequest } from '../utils/api.js';

export default function LoginPage() {
  const { customer, token, role, login, logout } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const performAuth = async (endpoint, payload) => {
    setError('');
    setSubmitting(true);
    try {
      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: payload,
      });
      login({
        customer: data.customer,
        token: data.token,
        role: data.role || data.customer?.role,
      });
      const nextRole = data.role || data.customer?.role;
      navigate(nextRole === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim() || !phone.trim()) {
        setError('Please enter your full name and 10-digit phone number.');
        return;
      }
      await performAuth('/api/v1/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        role: selectedRole,
      });
      return;
    }

    await performAuth('/api/v1/auth/login', {
      email: email.trim(),
      password,
    });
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
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={mode === 'login' ? 'auth-tab auth-tab-active' : 'auth-tab'}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={mode === 'register' ? 'auth-tab auth-tab-active' : 'auth-tab'}
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
              >
                Create Account
              </button>
            </div>

            <h2>{mode === 'login' ? 'Sign in to SwiftParcel' : 'Create an account'}</h2>
            <p className="card-subtitle">
              {mode === 'login'
                ? 'Authenticate against the SwiftParcel backend API.'
                : 'Register a new Customer or Delivery Agent account.'}
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="form-stack">
              {mode === 'register' && (
                <>
                  <label className="field">
                    <span>Full Name</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Patel"
                    />
                  </label>

                  <label className="field">
                    <span>Phone (10 digits)</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                    />
                  </label>
                </>
              )}

              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="customer@swiftparcel.in"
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
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
              </label>

              {mode === 'register' && (
                <label className="field">
                  <span>Role</span>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                  >
                    <option value="customer">Customer</option>
                    <option value="agent">Delivery Agent</option>
                  </select>
                </label>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={submitting}
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Register'}
              </button>
            </form>

            <div className="demo-divider">
              <span>Seeded Demo Accounts</span>
            </div>

            <div className="demo-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={submitting}
                onClick={() =>
                  performAuth('/api/v1/auth/login', {
                    email: 'customer@swiftparcel.in',
                    password: 'Customer@123',
                  })
                }
              >
                Demo Customer
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={submitting}
                onClick={() =>
                  performAuth('/api/v1/auth/login', {
                    email: 'agent@swiftparcel.in',
                    password: 'Agent@123',
                  })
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

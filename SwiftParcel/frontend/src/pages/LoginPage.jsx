import {
  ArrowRight,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  User,
  Zap,
} from 'lucide-react';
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
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim() || !phone.trim()) {
        setError('Name and 10-digit phone are required.');
        return;
      }
      await performAuth('/api/v1/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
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
        <span className="eyebrow">
          <Truck size={13} />
          <span>Regional Courier</span>
        </span>
        <h1>Fast, clear parcel dispatch.</h1>
        <p className="hero-copy">
          Instant estimates, live tracking, and zero guesswork.
        </p>

        <div className="feature-list">
          <div className="feature-item">
            <span className="feature-icon">
              <Zap size={18} />
            </span>
            <div>
              <strong>Instant Pricing</strong>
              <span>₹50 base + ₹20/kg · 1.5× Express</span>
            </div>
          </div>
          <div className="feature-item">
            <span className="feature-icon">
              <MapPin size={18} />
            </span>
            <div>
              <strong>Live Tracking</strong>
              <span>Real-time shipment status</span>
            </div>
          </div>
          <div className="feature-item">
            <span className="feature-icon">
              <ShieldCheck size={18} />
            </span>
            <div>
              <strong>Role Access</strong>
              <span>Customer &amp; Agent workspaces</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card login-card">
        {token ? (
          <div className="signed-in-box">
            <div className="session-badge">
              <ShieldCheck size={16} />
              <span>Active Session</span>
            </div>
            <h2>{customer?.name || customer?.email}</h2>
            <p className="card-subtitle">Signed in as {role}</p>
            <div className="form-actions">
              <Link to="/book" className="btn btn-primary">
                <Package size={15} />
                <span>Book Parcel</span>
              </Link>
              <Link to="/my-parcels" className="btn btn-secondary">
                <span>My Parcels</span>
                <ArrowRight size={15} />
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className="btn btn-secondary">
                  <Truck size={15} />
                  <span>Agent Panel</span>
                </Link>
              )}
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={logout}
              >
                <LogOut size={15} />
                <span>Logout</span>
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
                Register
              </button>
            </div>

            <h2>{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>
            <p className="card-subtitle">
              {mode === 'login'
                ? 'Sign in to book and track shipments.'
                : 'Register a customer account in seconds.'}
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="form-stack">
              {mode === 'register' && (
                <>
                  <label className="field">
                    <span>Full Name</span>
                    <div className="input-icon-wrap">
                      <User size={16} className="input-icon" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aarav Patel"
                      />
                    </div>
                  </label>

                  <label className="field">
                    <span>Phone</span>
                    <div className="input-icon-wrap">
                      <Phone size={16} className="input-icon" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                      />
                    </div>
                  </label>
                </>
              )}

              <label className="field">
                <span>Email</span>
                <div className="input-icon-wrap">
                  <Mail size={16} className="input-icon" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="customer@swiftparcel.in"
                    autoComplete="email"
                  />
                </div>
              </label>

              <label className="field">
                <span>Password</span>
                <div className="input-icon-wrap">
                  <Lock size={16} className="input-icon" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  />
                </div>
              </label>

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={submitting}
              >
                <span>
                  {submitting
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Create Account'}
                </span>
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="demo-divider">
              <span>Quick Demo</span>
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
                <User size={15} />
                <span>Customer</span>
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
                <Truck size={15} />
                <span>Agent</span>
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

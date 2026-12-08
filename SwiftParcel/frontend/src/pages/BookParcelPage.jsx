import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext.js';
import { calculateParcelCharge } from '../data/mockData.js';
import { apiRequest } from '../utils/api.js';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function loadHubs() {
      setHubsLoading(true);
      try {
        const data = await apiRequest('/api/v1/hubs');
        if (!ignore) {
          const list = Array.isArray(data.hubs) ? data.hubs : [];
          setHubs(list);
          if (list.length > 0) {
            setOriginHubId(list[0]._id);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load operational hubs.');
        }
      } finally {
        if (!ignore) {
          setHubsLoading(false);
        }
      }
    }
    loadHubs();
    return () => {
      ignore = true;
    };
  }, []);

  // Derived during render from weightKg and serviceType (not stored in separate state)
  const estimatedCharge = calculateParcelCharge(weightKg, serviceType);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBookedParcel(null);

    const parsedWeight = Number(weightKg);
    if (!originHubId) {
      setError('Please select an origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Please enter a destination city.');
      return;
    }
    if (!Number.isFinite(parsedWeight) || parsedWeight < 0.1 || parsedWeight > 30) {
      setError('Weight must be between 0.1 and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/api/v1/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        },
      });
      setBookedParcel(data.parcel);
      setDestinationCity('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Book a Parcel</h1>
          <p className="page-subtitle">
            Schedule a pickup from any operational hub with instant pricing.
          </p>
        </div>
      </div>

      <div className="booking-grid">
        <form onSubmit={handleSubmit} className="card form-stack">
          {error && <div className="alert alert-error">{error}</div>}
          {bookedParcel && (
            <div className="alert alert-success">
              Parcel booked! Server Tracking ID:{' '}
              <strong className="mono">{bookedParcel.trackingId}</strong> (₹
              {bookedParcel.charge}).{' '}
              <Link to="/my-parcels" className="inline-link">
                View in My Parcels →
              </Link>
            </div>
          )}

          <label className="field">
            <span>Origin Hub</span>
            <select
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading || hubs.length === 0}
            >
              {hubsLoading ? (
                <option value="">Loading hubs...</option>
              ) : hubs.length === 0 ? (
                <option value="">No operational hubs available</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city} ({hub.pincode})
                  </option>
                ))
              )}
            </select>
          </label>

          <label className="field">
            <span>Destination City</span>
            <input
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g., Surat, Vadodara, Rajkot"
            />
          </label>

          <label className="field">
            <span>Weight (kg)</span>
            <input
              type="number"
              min="0.1"
              max="30"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="Enter weight in kg (0.1 - 30)"
            />
          </label>

          <div className="field">
            <span>Service Type</span>
            <div className="radio-group">
              <label className="radio-option">
                <input
                  type="radio"
                  name="serviceType"
                  value="standard"
                  checked={serviceType === 'standard'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                <span>
                  <strong>Standard</strong>
                  <small>Regular regional delivery (1× rate)</small>
                </span>
              </label>

              <label className="radio-option">
                <input
                  type="radio"
                  name="serviceType"
                  value="express"
                  checked={serviceType === 'express'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                <span>
                  <strong>Express</strong>
                  <small>Priority dispatch (1.5× rate)</small>
                </span>
              </label>
            </div>
          </div>

          <div className="estimate-banner" aria-live="polite">
            <div>
              <span className="estimate-label">Estimated charge: ₹{estimatedCharge}</span>
              <small className="estimate-formula">
                ₹50 base + ₹20 × {Number(weightKg) > 0 ? weightKg : 0} kg
                {serviceType === 'express' ? ' × 1.5 (Express)' : ''}
              </small>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || hubsLoading}
          >
            {submitting ? 'Booking Parcel...' : 'Confirm Booking'}
          </button>
        </form>

        <aside className="card info-card">
          <h2>Pricing Rules</h2>
          <ul className="info-list">
            <li>Base booking charge: ₹50</li>
            <li>Weight rate: ₹20 per kg</li>
            <li>Express multiplier: 1.5× total, rounded to nearest rupee</li>
            <li>Example: 2 kg Express = (50 + 40) × 1.5 = ₹135</li>
          </ul>
        </aside>
      </div>
    </section>
  );
}

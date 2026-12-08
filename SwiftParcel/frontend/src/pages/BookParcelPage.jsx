import {
  ArrowRight,
  Building2,
  CheckCircle2,
  IndianRupee,
  MapPin,
  PackageCheck,
  Scale,
  Truck,
  Zap,
} from 'lucide-react';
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
          setError(err.message || 'Unable to load hubs.');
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
      setError('Select an origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Enter a destination city.');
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
      setError(err.message || 'Unable to book parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">
            <PackageCheck size={13} />
            <span>New Shipment</span>
          </span>
          <h1>Book Parcel</h1>
        </div>
      </div>

      <div className="booking-grid">
        <form onSubmit={handleSubmit} className="card form-stack">
          {error && <div className="alert alert-error">{error}</div>}
          {bookedParcel && (
            <div className="alert alert-success alert-row">
              <CheckCircle2 size={18} />
              <span>
                Booked <strong className="mono">{bookedParcel.trackingId}</strong>{' '}
                · ₹{bookedParcel.charge}.{' '}
                <Link to="/my-parcels" className="inline-link">
                  View Parcels
                </Link>
              </span>
            </div>
          )}

          <label className="field">
            <span>Origin Hub</span>
            <div className="input-icon-wrap">
              <Building2 size={16} className="input-icon" />
              <select
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading || hubs.length === 0}
              >
                {hubsLoading ? (
                  <option value="">Loading hubs...</option>
                ) : hubs.length === 0 ? (
                  <option value="">No operational hubs</option>
                ) : (
                  hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} — {hub.city} ({hub.pincode})
                    </option>
                  ))
                )}
              </select>
            </div>
          </label>

          <div className="field-row">
            <label className="field">
              <span>Destination City</span>
              <div className="input-icon-wrap">
                <MapPin size={16} className="input-icon" />
                <input
                  type="text"
                  value={destinationCity}
                  onChange={(e) => setDestinationCity(e.target.value)}
                  placeholder="Surat, Vadodara..."
                />
              </div>
            </label>

            <label className="field">
              <span>Weight (kg)</span>
              <div className="input-icon-wrap">
                <Scale size={16} className="input-icon" />
                <input
                  type="number"
                  min="0.1"
                  max="30"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="2"
                />
              </div>
            </label>
          </div>

          <div className="field">
            <span>Service Type</span>
            <div className="radio-group">
              <label
                className={
                  serviceType === 'standard'
                    ? 'radio-option radio-option-active'
                    : 'radio-option'
                }
              >
                <input
                  type="radio"
                  name="serviceType"
                  value="standard"
                  checked={serviceType === 'standard'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                <Truck size={18} className="radio-icon" />
                <span>
                  <strong>Standard</strong>
                  <small>1× rate</small>
                </span>
              </label>

              <label
                className={
                  serviceType === 'express'
                    ? 'radio-option radio-option-active'
                    : 'radio-option'
                }
              >
                <input
                  type="radio"
                  name="serviceType"
                  value="express"
                  checked={serviceType === 'express'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                <Zap size={18} className="radio-icon" />
                <span>
                  <strong>Express</strong>
                  <small>1.5× priority</small>
                </span>
              </label>
            </div>
          </div>

          <div className="estimate-banner" aria-live="polite">
            <div className="estimate-row">
              <span className="estimate-icon">
                <IndianRupee size={20} />
              </span>
              <div>
                <span className="estimate-label">
                  Estimated charge: ₹{estimatedCharge}
                </span>
                <small className="estimate-formula">
                  ₹50 + ₹20 × {Number(weightKg) > 0 ? weightKg : 0} kg
                  {serviceType === 'express' ? ' × 1.5' : ''}
                </small>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || hubsLoading}
          >
            <span>{submitting ? 'Booking...' : 'Confirm Booking'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <aside className="card info-card">
          <h2>Rate Card</h2>
          <div className="rate-rows">
            <div className="rate-row">
              <span>Base Fee</span>
              <strong>₹50</strong>
            </div>
            <div className="rate-row">
              <span>Per kg</span>
              <strong>₹20 / kg</strong>
            </div>
            <div className="rate-row">
              <span>Express</span>
              <strong>1.5× total</strong>
            </div>
            <div className="rate-row">
              <span>Max Weight</span>
              <strong>30 kg</strong>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

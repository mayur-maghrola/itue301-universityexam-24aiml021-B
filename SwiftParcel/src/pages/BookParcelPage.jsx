import { useState } from 'react';
import { Link } from 'react-router-dom';
import { calculateParcelCharge, HUBS } from '../data/mockData.js';
import { addStoredParcel } from '../utils/parcelStore.js';

export default function BookParcelPage() {
  const operationalHubs = HUBS.filter((hub) => hub.isOperational);

  const [originHubId, setOriginHubId] = useState(operationalHubs[0]?._id || '');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  // Derived during render from weightKg and serviceType (not stored in separate state)
  const estimatedCharge = calculateParcelCharge(weightKg, serviceType);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    const parsedWeight = Number(weightKg);
    if (!originHubId) {
      setError('Please select an origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Please enter a destination city.');
      return;
    }
    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0 || parsedWeight > 100) {
      setError('Weight must be between 0.1 and 100 kg.');
      return;
    }

    const selectedHub = operationalHubs.find((hub) => hub._id === originHubId);
    const trackingId = `SP-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newParcel = {
      trackingId,
      originHubId,
      originHubName: selectedHub?.name || 'Origin Hub',
      destinationCity: destinationCity.trim(),
      weightKg: parsedWeight,
      serviceType,
      charge: estimatedCharge,
      status: 'booked',
    };

    addStoredParcel(newParcel);
    setBookedParcel(newParcel);
    setDestinationCity('');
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
              Parcel <strong>{bookedParcel.trackingId}</strong> booked for ₹
              {bookedParcel.charge}.{' '}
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
            >
              {operationalHubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} — {hub.city} ({hub.pincode})
                </option>
              ))}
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
              max="100"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="Enter weight in kg"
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

          <button type="submit" className="btn btn-primary">
            Confirm Booking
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

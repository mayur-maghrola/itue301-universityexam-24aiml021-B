import { useState } from 'react';
import {
  getStoredParcels,
  updateStoredParcelStatus,
} from '../utils/parcelStore.js';

const AGENT_STATUS_OPTIONS = [
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function AgentPanel() {
  const [parcels, setParcels] = useState(getStoredParcels);
  const [lastUpdated, setLastUpdated] = useState('');

  const handleStatusChange = (trackingId, nextStatus) => {
    const updated = updateStoredParcelStatus(trackingId, nextStatus);
    setParcels(updated);
    setLastUpdated(`Updated ${trackingId} to "${nextStatus}"`);
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Lazy-Loaded · Agent Dispatch</span>
          <h1>Agent Panel</h1>
          <p className="page-subtitle">
            Update parcel transit statuses across active regional shipments.
          </p>
        </div>
      </div>

      {lastUpdated && <div className="alert alert-success">{lastUpdated}</div>}

      <div className="card table-card">
        <table className="agent-table">
          <thead>
            <tr>
              <th>Tracking ID</th>
              <th>Destination</th>
              <th>Weight</th>
              <th>Service</th>
              <th>Charge</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {parcels.map((parcel) => (
              <tr key={parcel.trackingId}>
                <td className="mono">{parcel.trackingId}</td>
                <td>{parcel.destinationCity}</td>
                <td>{parcel.weightKg} kg</td>
                <td className="capitalize">{parcel.serviceType}</td>
                <td>₹{parcel.charge}</td>
                <td>
                  <select
                    aria-label={`Status for ${parcel.trackingId}`}
                    value={parcel.status}
                    onChange={(e) =>
                      handleStatusChange(parcel.trackingId, e.target.value)
                    }
                  >
                    {AGENT_STATUS_OPTIONS.map((statusOption) => (
                      <option key={statusOption} value={statusOption}>
                        {statusOption}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

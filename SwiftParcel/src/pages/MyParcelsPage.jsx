import { useState } from 'react';
import { Link } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard.jsx';
import {
  getStoredParcels,
  updateStoredParcelStatus,
} from '../utils/parcelStore.js';

const STATUS_FILTERS = [
  'all',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(getStoredParcels);
  const [statusFilter, setStatusFilter] = useState('all');

  const handleCancel = (trackingId) => {
    const updated = updateStoredParcelStatus(trackingId, 'cancelled');
    setParcels(updated);
  };

  const filteredParcels =
    statusFilter === 'all'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p className="page-subtitle">
            Track shipment statuses or cancel parcels that are still booked.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Parcel
        </Link>
      </div>

      <div className="filter-bar" role="group" aria-label="Filter parcels by status">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            className={
              statusFilter === filter
                ? 'filter-chip filter-chip-active'
                : 'filter-chip'
            }
            onClick={() => setStatusFilter(filter)}
          >
            {filter === 'all' ? 'All' : filter}
          </button>
        ))}
      </div>

      {filteredParcels.length === 0 ? (
        <div className="card empty-state">
          <p>No parcels found for the selected filter.</p>
        </div>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

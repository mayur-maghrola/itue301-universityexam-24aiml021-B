import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard.jsx';
import { useAuth } from '../context/authContext.js';
import { apiRequest } from '../utils/api.js';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let ignore = false;

    async function fetchMyParcels() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/api/v1/parcels/my', { token });
        if (!ignore) {
          setParcels(Array.isArray(data.parcels) ? data.parcels : []);
        }
      } catch (err) {
        if (ignore) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((item) => item.trackingId === trackingId);
    const parcelId = target?._id || trackingId;

    setError('');
    try {
      const data = await apiRequest(`/api/v1/parcels/${parcelId}/cancel`, {
        method: 'PATCH',
        token,
      });
      const updatedParcel = data.parcel;
      if (updatedParcel) {
        setParcels((prev) =>
          prev.map((parcel) =>
            parcel._id === updatedParcel._id ||
            parcel.trackingId === updatedParcel.trackingId
              ? updatedParcel
              : parcel
          )
        );
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to cancel parcel. Please try again.');
    }
  };

  // Derive filtered list at render time without making a new API request
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p className="page-subtitle">
            Track live shipment statuses or cancel parcels that are still booked.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Parcel
        </Link>
      </div>

      <div className="toolbar-row">
        <label className="filter-select-label">
          <span>Filter by status</span>
          <select
            aria-label="Filter parcels by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        {!loading && !error && (
          <span className="parcel-count">
            Showing {filteredParcels.length} of {parcels.length} parcel(s)
          </span>
        )}
      </div>

      {loading && (
        <div className="card loading-state" role="status">
          Loading your parcels...
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card empty-state">
          <p>No parcels match the selected status.</p>
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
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

import {
  MapPin,
  Package,
  Scale,
  Tag,
  Truck,
  XCircle,
  Zap,
} from 'lucide-react';

const STATUS_COLOR_MAP = {
  booked: {
    label: 'Booked',
    className: 'status-pill status-booked',
  },
  'in-transit': {
    label: 'In Transit',
    className: 'status-pill status-in-transit',
  },
  'out-for-delivery': {
    label: 'Out for Delivery',
    className: 'status-pill status-out-for-delivery',
  },
  delivered: {
    label: 'Delivered',
    className: 'status-pill status-delivered',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'status-pill status-cancelled',
  },
};

/**
 * Presentational card displaying a parcel's details.
 * Receives data and onCancel callback via props without making API calls.
 */
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusInfo = STATUS_COLOR_MAP[status] || {
    label: status,
    className: 'status-pill status-cancelled',
  };

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div className="parcel-id-wrap">
          <span className="parcel-icon-box">
            <Package size={18} />
          </span>
          <div>
            <span className="parcel-label">Tracking ID</span>
            <h3 className="parcel-tracking-id">{trackingId}</h3>
          </div>
        </div>

        <div className="parcel-badges">
          {serviceType === 'express' && (
            <span className="express-tag">
              <Zap size={11} />
              EXPRESS
            </span>
          )}
          <span className={statusInfo.className}>{statusInfo.label}</span>
        </div>
      </div>

      <dl className="parcel-details-grid">
        <div>
          <dt>
            <MapPin size={12} /> Destination
          </dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>
            <Scale size={12} /> Weight
          </dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>
            <Truck size={12} /> Service
          </dt>
          <dd className="capitalize">{serviceType}</dd>
        </div>
        <div>
          <dt>
            <Tag size={12} /> Status
          </dt>
          <dd>{status}</dd>
        </div>
      </dl>

      <div className="parcel-card-footer">
        <div className="parcel-charge-wrap">
          <span className="parcel-label">Total Charge</span>
          <span className="parcel-charge">₹{charge}</span>
        </div>

        {status === 'booked' && typeof onCancel === 'function' && (
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(trackingId)}
          >
            <XCircle size={15} />
            <span>Cancel</span>
          </button>
        )}
      </div>
    </article>
  );
}

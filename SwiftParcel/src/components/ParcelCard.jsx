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
        <div>
          <span className="parcel-label">Tracking ID</span>
          <h3 className="parcel-tracking-id">{trackingId}</h3>
        </div>
        <div className="parcel-badges">
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
          <span className={statusInfo.className}>{statusInfo.label}</span>
        </div>
      </div>

      <dl className="parcel-details-grid">
        <div>
          <dt>Destination</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>Service Type</dt>
          <dd className="capitalize">{serviceType}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{status}</dd>
        </div>
        <div>
          <dt>Charge</dt>
          <dd className="parcel-charge">₹{charge}</dd>
        </div>
      </dl>

      {status === 'booked' && typeof onCancel === 'function' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

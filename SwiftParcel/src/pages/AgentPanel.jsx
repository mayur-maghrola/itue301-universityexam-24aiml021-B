export default function AgentPanel() {
  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Lazy-Loaded · Role: Agent</span>
          <h1>Agent Panel — Parcel Status Updates</h1>
          <p className="page-subtitle">
            Dedicated delivery agent workspace loaded on demand via React.lazy.
          </p>
        </div>
      </div>

      <div className="card">
        <h2>Dispatch Status Queue (Placeholder)</h2>
        <p className="card-subtitle">
          Status update controls for transitioning parcels through booked,
          in-transit, out-for-delivery, and delivered will be wired here.
        </p>
      </div>
    </section>
  );
}

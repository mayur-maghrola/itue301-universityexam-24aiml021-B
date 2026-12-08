import { Clock, ShieldCheck, Truck } from 'lucide-react';

export default function AgentPanel() {
  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">
            <ShieldCheck size={13} />
            <span>Agent Workspace</span>
          </span>
          <h1>Agent Panel</h1>
        </div>
      </div>

      <div className="card placeholder-card">
        <div className="placeholder-icon">
          <Truck size={24} />
        </div>
        <div>
          <h2>Parcel Status Updates</h2>
          <p className="card-subtitle">
            Lazy-loaded dispatch queue placeholder for updating shipments.
          </p>
          <span className="chip-muted">
            <Clock size={13} />
            <span>Ready for live dispatch controls</span>
          </span>
        </div>
      </div>
    </section>
  );
}

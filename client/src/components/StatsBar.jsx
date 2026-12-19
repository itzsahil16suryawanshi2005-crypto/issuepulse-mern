import { AlertTriangle, CheckCircle2, Clock, FolderOpen, Layers } from 'lucide-react';

const StatsBar = ({ stats, loading }) => {
  const cards = [
    { label: 'Total Issues', value: stats.total, icon: Layers, tone: 'slate' },
    { label: 'Open', value: stats.open, icon: FolderOpen, tone: 'blue' },
    { label: 'In Progress', value: stats.inProgress, icon: Clock, tone: 'amber' },
    { label: 'Resolved', value: stats.resolved, icon: CheckCircle2, tone: 'green' },
    { label: 'Active Critical', value: stats.critical, icon: AlertTriangle, tone: 'red' },
  ];

  return (
    <section className="stats-grid" aria-label="Issue metrics">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <div key={label} className={`stat-card stat-${tone}`}>
          <div className="stat-header">
            <span className="stat-label">{label}</span>
            <Icon size={18} className="stat-icon" />
          </div>
          <div className="stat-value">{loading ? '—' : value}</div>
        </div>
      ))}
    </section>
  );
};

export default StatsBar;

import { Calendar, Pencil, Trash2, User } from 'lucide-react';

const formatDate = (isoString) => {
  if (!isoString) return '';
  return new Date(isoString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const IssueCard = ({ issue, onStatusChange, onEdit, onDelete, isUpdating }) => {
  const priorityClass = `badge-priority-${issue.priority.toLowerCase()}`;
  const statusClass = `status-select-${issue.status.toLowerCase().replace(/\s+/g, '-')}`;

  const handleDeleteClick = () => {
    if (window.confirm(`Delete issue "${issue.title}"? This action cannot be undone.`)) {
      onDelete(issue._id);
    }
  };

  return (
    <article className="issue-card">
      <div className="issue-card-top">
        <div className="issue-badges">
          <span className={`badge ${priorityClass}`}>{issue.priority}</span>
          <span className="badge badge-category">{issue.category}</span>
        </div>

        <div className="issue-actions">
          <select
            className={`status-select ${statusClass}`}
            value={issue.status}
            onChange={(e) => onStatusChange(issue._id, e.target.value)}
            disabled={isUpdating}
            aria-label={`Change status for ${issue.title}`}
          >
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit(issue)}
            title="Edit issue"
            aria-label={`Edit ${issue.title}`}
          >
            <Pencil size={15} />
          </button>

          <button
            type="button"
            className="icon-btn icon-btn-danger"
            onClick={handleDeleteClick}
            title="Delete issue"
            aria-label={`Delete ${issue.title}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <h3 className="issue-title">{issue.title}</h3>
      <p className="issue-desc">{issue.description}</p>

      <div className="issue-meta">
        <span>
          <User size={13} /> {issue.reporter}
        </span>
        <span>
          <Calendar size={13} /> {formatDate(issue.createdAt)}
        </span>
      </div>
    </article>
  );
};

export default IssueCard;

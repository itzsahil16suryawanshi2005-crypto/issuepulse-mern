import { RotateCcw, Search } from 'lucide-react';

const STATUSES = ['All', 'Open', 'In Progress', 'Resolved'];
const PRIORITIES = ['All', 'Low', 'Medium', 'High', 'Critical'];
const CATEGORIES = ['All', 'Bug', 'Feature', 'Security', 'Performance'];

const FilterBar = ({ filters, onChange, onReset, resultCount }) => {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.category !== 'All';

  return (
    <section className="filter-bar" aria-label="Filter issues">
      <div className="search-box">
        <Search size={16} className="search-icon" />
        <input
          type="text"
          placeholder="Search by title, description, or reporter..."
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
          aria-label="Search issues"
        />
      </div>

      <div className="filter-controls">
        <select
          value={filters.status}
          onChange={(e) => onChange('status', e.target.value)}
          aria-label="Filter by status"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              Status: {s}
            </option>
          ))}
        </select>

        <select
          value={filters.priority}
          onChange={(e) => onChange('priority', e.target.value)}
          aria-label="Filter by priority"
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              Priority: {p}
            </option>
          ))}
        </select>

        <select
          value={filters.category}
          onChange={(e) => onChange('category', e.target.value)}
          aria-label="Filter by category"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              Category: {c}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button type="button" className="btn-secondary" onClick={onReset}>
            <RotateCcw size={14} /> Reset
          </button>
        )}

        <span className="result-count">
          {resultCount} {resultCount === 1 ? 'issue' : 'issues'}
        </span>
      </div>
    </section>
  );
};

export default FilterBar;

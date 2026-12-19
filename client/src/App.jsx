import { useCallback, useEffect, useState } from 'react';
import { Activity, AlertCircle } from 'lucide-react';
import {
  createIssue,
  deleteIssue,
  extractErrorMessage,
  getIssues,
  getIssueStats,
  updateIssue,
} from './services/api';
import StatsBar from './components/StatsBar';
import FilterBar from './components/FilterBar';
import IssueForm from './components/IssueForm';
import IssueCard from './components/IssueCard';
import './App.css';

const DEFAULT_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  category: 'All',
};

const DEFAULT_STATS = {
  total: 0,
  open: 0,
  inProgress: 0,
  resolved: 0,
  critical: 0,
};

function App() {
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [editingIssue, setEditingIssue] = useState(null);

  const [globalError, setGlobalError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 3000);
  };

  // Debounce search input by 300ms to avoid redundant API requests
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setGlobalError(null);
    try {
      const [issuesRes, statsRes] = await Promise.all([
        getIssues({
          status: filters.status,
          priority: filters.priority,
          category: filters.category,
          search: debouncedSearch,
        }),
        getIssueStats(),
      ]);
      setIssues(issuesRes.data || []);
      setStats(statsRes.data || DEFAULT_STATS);
    } catch (error) {
      setGlobalError(extractErrorMessage(error).message);
    } finally {
      setLoading(false);
    }
  }, [filters.status, filters.priority, filters.category, debouncedSearch]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch('');
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    setFormError(null);
    try {
      if (editingIssue) {
        await updateIssue(editingIssue._id, payload);
        setEditingIssue(null);
        showToast('Issue updated successfully.');
      } else {
        await createIssue(payload);
        showToast('Issue logged successfully.');
      }
      await fetchDashboardData();
      return true;
    } catch (error) {
      setFormError(extractErrorMessage(error));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    setGlobalError(null);
    try {
      await updateIssue(id, { status: newStatus });
      showToast(`Status updated to ${newStatus}.`);
      await fetchDashboardData();
    } catch (error) {
      setGlobalError(extractErrorMessage(error).message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id) => {
    setUpdatingId(id);
    setGlobalError(null);
    try {
      await deleteIssue(id);
      if (editingIssue?._id === id) setEditingIssue(null);
      showToast('Issue deleted.');
      await fetchDashboardData();
    } catch (error) {
      setGlobalError(extractErrorMessage(error).message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand">
          <div className="brand-mark">
            <Activity size={20} />
          </div>
          <div>
            <h1>IssuePulse</h1>
            <p>Lightweight Bug &amp; Incident Triage Tracker (MERN)</p>
          </div>
        </div>
        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
      </header>

      <main className="main-container">
        <StatsBar stats={stats} loading={loading && stats.total === 0} />

        {globalError && (
          <div className="alert-error banner-error" role="alert">
            <AlertCircle size={16} className="alert-icon" />
            <span>{globalError}</span>
          </div>
        )}

        <div className="workspace-grid">
          <IssueForm
            editingIssue={editingIssue}
            onSubmit={handleFormSubmit}
            onCancelEdit={() => {
              setEditingIssue(null);
              setFormError(null);
            }}
            submitting={submitting}
            serverError={formError}
          />

          <section className="issues-column">
            <FilterBar
              filters={filters}
              onChange={handleFilterChange}
              onReset={handleResetFilters}
              resultCount={issues.length}
            />

            {loading ? (
              <div className="empty-state">Loading issues from MongoDB...</div>
            ) : issues.length === 0 ? (
              <div className="empty-state">
                <h3>No matching issues found</h3>
                <p>Create a new issue on the left or adjust your active filters.</p>
              </div>
            ) : (
              <div className="issue-list">
                {issues.map((issue) => (
                  <IssueCard
                    key={issue._id}
                    issue={issue}
                    onStatusChange={handleStatusChange}
                    onEdit={(selected) => {
                      setEditingIssue(selected);
                      setFormError(null);
                    }}
                    onDelete={handleDelete}
                    isUpdating={updatingId === issue._id}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;

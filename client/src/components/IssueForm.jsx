import { useEffect, useState } from 'react';
import { AlertCircle, Plus, Save, X } from 'lucide-react';

const INITIAL_FORM = {
  title: '',
  description: '',
  priority: 'Medium',
  category: 'Bug',
  status: 'Open',
  reporter: '',
};

const IssueForm = ({ editingIssue, onSubmit, onCancelEdit, submitting, serverError }) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [clientErrors, setClientErrors] = useState([]);

  useEffect(() => {
    if (editingIssue) {
      setForm({
        title: editingIssue.title || '',
        description: editingIssue.description || '',
        priority: editingIssue.priority || 'Medium',
        category: editingIssue.category || 'Bug',
        status: editingIssue.status || 'Open',
        reporter: editingIssue.reporter || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setClientErrors([]);
  }, [editingIssue]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (clientErrors.length > 0) setClientErrors([]);
  };

  const validate = () => {
    const errs = [];
    if (form.title.trim().length < 3) errs.push('Title must be at least 3 characters.');
    if (form.description.trim().length < 5) errs.push('Description must be at least 5 characters.');
    if (form.reporter.trim().length < 2) errs.push('Reporter name must be at least 2 characters.');
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errs = validate();
    if (errs.length > 0) {
      setClientErrors(errs);
      return;
    }

    const ok = await onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      category: form.category,
      status: form.status,
      reporter: form.reporter.trim(),
    });

    if (ok && !editingIssue) {
      setForm(INITIAL_FORM);
    }
  };

  const displayErrors =
    clientErrors.length > 0
      ? clientErrors
      : serverError?.errors?.length > 0
        ? serverError.errors
        : serverError?.message
          ? [serverError.message]
          : [];

  return (
    <aside className="form-panel">
      <div className="panel-header">
        <h2>{editingIssue ? 'Edit Issue' : 'Log New Issue'}</h2>
        {editingIssue && (
          <button
            type="button"
            className="icon-btn"
            onClick={onCancelEdit}
            title="Cancel editing"
            aria-label="Cancel editing"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {displayErrors.length > 0 && (
        <div className="alert-error" role="alert">
          <AlertCircle size={16} className="alert-icon" />
          <ul>
            {displayErrors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="title">Title *</label>
          <input
            id="title"
            name="title"
            type="text"
            maxLength={120}
            placeholder="e.g., Login API returns 500 on expired token"
            value={form.title}
            onChange={handleChange}
            disabled={submitting}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            rows={4}
            maxLength={1000}
            placeholder="Steps to reproduce, impact, or technical context..."
            value={form.description}
            onChange={handleChange}
            disabled={submitting}
            required
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="priority">Priority</label>
            <select
              id="priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              disabled={submitting}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              disabled={submitting}
            >
              <option value="Bug">Bug</option>
              <option value="Feature">Feature</option>
              <option value="Security">Security</option>
              <option value="Performance">Performance</option>
            </select>
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="reporter">Reporter *</label>
            <input
              id="reporter"
              name="reporter"
              type="text"
              maxLength={60}
              placeholder="Your name"
              value={form.reporter}
              onChange={handleChange}
              disabled={submitting}
              required
            />
          </div>

          {editingIssue && (
            <div className="field">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
                disabled={submitting}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {editingIssue ? <Save size={16} /> : <Plus size={16} />}
            {submitting
              ? editingIssue
                ? 'Saving...'
                : 'Creating...'
              : editingIssue
                ? 'Save Changes'
                : 'Create Issue'}
          </button>

          {editingIssue && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onCancelEdit}
              disabled={submitting}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </aside>
  );
};

export default IssueForm;

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

export const extractErrorMessage = (error) => {
  if (error.response?.data) {
    const { message, errors } = error.response.data;
    if (Array.isArray(errors) && errors.length > 0) {
      return { message: message || 'Validation failed', errors };
    }
    return { message: message || 'Request failed', errors: [] };
  }
  if (error.request) {
    return {
      message: 'Unable to reach the IssuePulse API. Confirm the backend is running on port 5000.',
      errors: [],
    };
  }
  return { message: error.message || 'Unexpected error occurred', errors: [] };
};

export const getIssues = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value && value !== 'All')
  );
  const { data } = await api.get('/issues', { params: cleanParams });
  return data;
};

export const getIssueStats = async () => {
  const { data } = await api.get('/issues/stats');
  return data;
};

export const createIssue = async (payload) => {
  const { data } = await api.post('/issues', payload);
  return data;
};

export const updateIssue = async (id, payload) => {
  const { data } = await api.put(`/issues/${id}`, payload);
  return data;
};

export const deleteIssue = async (id) => {
  const { data } = await api.delete(`/issues/${id}`);
  return data;
};

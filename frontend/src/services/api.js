import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extracts a human-readable error message from an Axios error response.
 */
export function extractApiError(error, fallbackMessage = 'Something went wrong. Please try again.') {
  if (error?.response?.data) {
    const { message, errors } = error.response.data;
    if (Array.isArray(errors) && errors.length > 0) {
      return errors.join('. ');
    }
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }

  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.';
  }

  if (error?.request && !error?.response) {
    return 'Unable to connect to the server. Make sure the backend is running.';
  }

  return error?.message || fallbackMessage;
}

export default api;

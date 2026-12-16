import axios from 'axios';

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 12000,
  headers: { 'Content-Type': 'application/json' },
});

export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error.response?.data?.message) return error.response.data.message;
  if (!error.response && error.isAxiosError) {
    return 'Cannot reach the server. Check that the backend and MongoDB are running.';
  }
  return fallback;
}

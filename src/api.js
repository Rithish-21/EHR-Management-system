// Centralized API Base URL and fetch helper

export function getApiBase() {
  if (typeof window !== 'undefined') {
    // If the client is running on a Vite dev port other than 3000 (e.g. 5173, 5174, 3001)
    if (window.location.port && window.location.port !== '3000') {
      return import.meta.env.VITE_API_URL || 'http://localhost:3000';
    }
  }
  return import.meta.env.VITE_API_URL || '';
}

export function apiUrl(endpoint) {
  if (!endpoint) return '';
  if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
    return endpoint;
  }
  const base = getApiBase();
  const normalized = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${base}${normalized}`;
}

export async function apiFetch(endpoint, options = {}) {
  const url = apiUrl(endpoint);
  return fetch(url, options);
}

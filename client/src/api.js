
const API_URL = import.meta.env.VITE_API_URL || "";

async function getJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      message = body.error || message;
    } catch {
      // Keep the HTTP status message.
    }
    throw new Error(message);
  }

  return response.json();
}

export function fetchUsage() {
  return getJson(`${API_URL}/api/usage`);
}

export function fetchServices() {
  return getJson(`${API_URL}/api/services`);
}

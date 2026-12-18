async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      message = body.error || message;
    } catch {
      // Keep the HTTP status message when the response is not JSON.
    }
    throw new Error(message);
  }
  return response.json();
}

export function fetchUsage() {
  return getJson('/api/usage');
}

export function fetchServices() {
  return getJson('/api/services');
}

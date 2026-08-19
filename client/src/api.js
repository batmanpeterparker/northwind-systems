/* ====================================================================
   api.js — THE NETWORK LAYER
   --------------------------------------------------------------------
   Every call to the backend lives here. No component calls fetch()
   directly. Same reasoning as store.js on the server side: if the API
   moves, changes shape, or gains authentication headers, only this
   file changes.

   Note the URLs are relative — '/api/enquiries', not
   'http://localhost:4000/api/enquiries'. Vite's dev proxy forwards
   them (see vite.config.js), and in production both would be served
   from the same domain, so this code works unchanged in both.
   ==================================================================== */

/* Shared response handling: turn a failed HTTP status into a thrown
   Error carrying a readable message, so callers can just use
   try/catch instead of checking res.ok every single time. */
async function handle(res) {
  if (res.status === 204) return null;          // No Content (a delete)

  let body = null;
  try {
    body = await res.json();
  } catch {
    body = null;                                 // not every response has a body
  }

  if (!res.ok) {
    const message =
      body?.errors?.join(' ') ||
      body?.error ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }

  return body;
}

export async function listEnquiries() {
  const res = await fetch('/api/enquiries');
  return handle(res);
}

export async function createEnquiry(data) {
  const res = await fetch('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return handle(res);
}

export async function updateEnquiry(id, changes) {
  const res = await fetch(`/api/enquiries/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes)
  });
  return handle(res);
}

export async function deleteEnquiry(id) {
  const res = await fetch(`/api/enquiries/${id}`, { method: 'DELETE' });
  return handle(res);
}

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Today's date in the user's LOCAL timezone, as YYYY-MM-DD
export function todayStr() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Clerk's getToken() gives a fresh session token. The Dashboard registers it here.
let tokenGetter = async () => null;
export function setTokenGetter(fn) {
  tokenGetter = fn;
}

async function request(path, options = {}) {
  const token = await tokenGetter();
  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

export const api = {
  getHabits: () => request(`/api/habits?today=${todayStr()}`),
  addHabit: (name) => request('/api/habits', { method: 'POST', body: JSON.stringify({ name }) }),
  deleteHabit: (id) => request(`/api/habits/${id}`, { method: 'DELETE' }),
  toggleHabit: (id) =>
    request(`/api/habits/${id}/toggle`, { method: 'POST', body: JSON.stringify({ date: todayStr() }) }),
};

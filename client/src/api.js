const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
// Returns a string like "2023-01-31" for today
export function todayStr() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
// Store a function to retrieve the user's token for each request.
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

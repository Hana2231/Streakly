import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/react';
import { api, setTokenGetter } from '../api';
import HabitCard from './HabitCard';
//only rendered when user is signed in(see app.jsx)
export default function Dashboard() {
  const { getToken } = useAuth();
  const { user } = useUser();
  //give api.js a function so it can attach the token requests
  setTokenGetter(getToken);

  const [habits, setHabits] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
//fetches habits from server and update the screen
  const load = async () => {
    try {
      setHabits(await api.getHabits());
    } catch (err) {
      setError(err.message);
    }
  };
//load habits once when the page opens
  useEffect(() => {
    load();
  }, []);

  const addHabit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await api.addHabit(name.trim());
      setName('');
      setError('');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggle = async (id) => {
    try {
      await api.toggleHabit(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this habit?')) return;
    try {
      await api.deleteHabit(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const doneCount = habits.filter((h) => h.doneToday).length;

  return (
    <div className="animate-fade-up">
      <p className="my-1 text-sm text-gray-500 dark:text-gray-400">
        Hi {user?.firstName || user?.username || 'there'}!{' '}
        {habits.length > 0 && `${doneCount} of ${habits.length} done today.`}
      </p>

      <form className="my-3.5" onSubmit={addHabit}>
        <input
          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 outline-none focus:border-green-600 dark:border-gray-800 dark:bg-gray-900"
          placeholder="New habit (e.g. Read 10 pages), then press Enter"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          enterKeyHint="done"
        />
      </form>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="flex flex-col gap-3">
        {habits.map((h, i) => (
          <HabitCard key={h.id} habit={h} index={i} onToggle={toggle} onDelete={remove} />
        ))}
        {habits.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400">No habits yet. Add your first one above.</p>
        )}
      </div>
    </div>
  );
}
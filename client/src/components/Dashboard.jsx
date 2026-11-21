import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/react';
import { api, setTokenGetter } from '../api';
import HabitCard from './HabitCard';

// Only rendered when the user is signed in (see App.jsx)
export default function Dashboard() {
  const { getToken } = useAuth();
  const { user } = useUser();
  setTokenGetter(getToken);

  const [habits, setHabits] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setHabits(await api.getHabits());
    } catch (err) {
      setError(err.message);
    }
  };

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
    <>
      <p className="my-1 text-sm text-gray-500 dark:text-gray-400">
        Hi {user?.firstName || user?.username || 'there'}!{' '}
        {habits.length > 0 && `${doneCount} of ${habits.length} done today.`}
      </p>

      <form className="my-3.5 flex gap-2" onSubmit={addHabit}>
        <input
          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 outline-none focus:border-green-600 dark:border-gray-800 dark:bg-gray-900"
          placeholder="New habit (e.g. Read 10 pages)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
        />
        <button className="rounded-xl bg-green-600 px-4 py-2.5 font-semibold text-white hover:bg-green-700">
          Add
        </button>
      </form>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="flex flex-col gap-3">
        {habits.map((h) => (
          <HabitCard key={h.id} habit={h} onToggle={toggle} onDelete={remove} />
        ))}
        {habits.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400">No habits yet. Add your first one above.</p>
        )}
      </div>
    </>
  );
}

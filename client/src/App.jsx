import { useEffect, useState } from 'react';
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/react';
import Dashboard from './components/Dashboard';

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  // Dark mode
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <div className="mx-auto max-w-xl px-4 pt-5 pb-16">
      <header className="mb-2 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Habit Tracker</h1>
        <div className="flex items-center gap-3">
          <button
            className="text-sm text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
            onClick={() => setDark(!dark)}
          >
            {dark ? '☀️ Light' : '🌙 Dark'}
          </button>
          {/* Clerk's ready-made profile menu (manage account, sign out) */}
          <Show when="signed-in">
            <UserButton />
          </Show>
        </div>
      </header>

      <Show when="signed-out">
        <div className="mt-6 flex flex-col gap-2 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-xl font-semibold">Build habits that stick</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Log in to track your daily habits, streaks, and weekly progress.
          </p>
          <div className="mt-2 flex gap-2.5">
            <SignInButton mode="modal">
              <button className="rounded-xl bg-green-600 px-4 py-2.5 font-semibold text-white hover:bg-green-700">
                Log in
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="rounded-xl border border-gray-200 px-4 py-2.5 font-semibold hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800">
                Sign up
              </button>
            </SignUpButton>
          </div>
        </div>
      </Show>

      <Show when="signed-in">
        <Dashboard />
      </Show>
    </div>
  );
}

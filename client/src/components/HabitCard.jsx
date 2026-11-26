//first letter of eatch weekday, start with Sunday
const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
//one habit card receives its data plus delete function
export default function HabitCard({ habit, index = 0, onToggle, onDelete }) {
  return (
    <div
      className="animate-fade-up rounded-2xl bg-white p-4 transition-shadow duration-300 hover:shadow-lg dark:bg-gray-900 dark:hover:shadow-black/50"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{habit.name}</h3>
          <p className="my-1 text-sm text-gray-500 dark:text-gray-400">
            {/*streak consecutive days completed*/}
            {habit.streak > 0 ? ` ${habit.streak} day streak` : 'No streak yet'} · {habit.total} total
          </p>
        </div>
        <button
          className={
            'h-11 w-11 shrink-0 rounded-full border-2 text-xl transition-colors duration-200 ' +
            (habit.doneToday
              ? 'border-green-600 bg-green-600 text-white'
              : 'border-gray-200 text-gray-400 hover:border-green-600 dark:border-gray-700')
          }
          //mark or unmark today
          onClick={() => onToggle(habit.id)}
          aria-label={habit.doneToday ? 'Undo today' : 'Mark today as done'}
        >
          ✓
        </button>
      </div>
      {/*Last 7 days mini chart*/}
      <div className="mt-3.5 mb-2.5 flex justify-between">
        {habit.last7.map((d) => (
          <div key={d.date} className="flex flex-col items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <div
              className={
                'h-7 w-7 rounded-lg transition-colors duration-300 ' +
                (d.done ? 'bg-green-600' : 'bg-gray-200 dark:bg-gray-800')
              }
            />
            {/*convert the date to a weekday letter*/}
            <span>{DAY_LABELS[new Date(d.date + 'T00:00:00').getDay()]}</span>
          </div>
        ))}
      </div>

      <button
        className="text-sm text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
        //delete habit
        onClick={() => onDelete(habit.id)}
      >
        Delete
      </button>
    </div>
  );
}
import type { Task } from '../types'

interface TaskItemProps {
  task: Task
  onToggle: (id: number) => void
  onDelete: (id: number) => void
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  return (
    <li className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.id)}
        className="mt-1 size-4 shrink-0 accent-indigo-600"
        aria-label={`Mark "${task.title}" as ${task.completed ? 'active' : 'completed'}`}
      />
      <div className="min-w-0 flex-1">
        <p
          className={`truncate font-medium text-slate-800 ${task.completed ? 'line-through text-slate-400' : ''}`}
        >
          {task.title}
        </p>
        {task.description && (
          <p className={`mt-0.5 text-sm text-slate-500 ${task.completed ? 'line-through' : ''}`}>
            {task.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label={`Delete "${task.title}"`}
        className="shrink-0 rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
      >
        Delete
      </button>
    </li>
  )
}

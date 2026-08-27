import type { TaskFilter } from '../types'

const FILTERS: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
]

interface FilterBarProps {
  filter: TaskFilter
  onChange: (filter: TaskFilter) => void
}

export function FilterBar({ filter, onChange }: FilterBarProps) {
  return (
    <div className="flex gap-2" role="group" aria-label="Filter tasks">
      {FILTERS.map(({ value, label }) => {
        const isActive = filter === value
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

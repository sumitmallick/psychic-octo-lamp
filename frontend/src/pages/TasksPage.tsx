import { useEffect, useState } from 'react'
import { FilterBar } from '../components/FilterBar'
import { TaskForm } from '../components/TaskForm'
import { TaskList } from '../components/TaskList'
import { useAuth } from '../context/useAuth'
import * as tasksApi from '../api/tasks'
import { ApiError } from '../api/client'
import type { Task, TaskFilter } from '../types'

export function TasksPage() {
  const { user, logout } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [filter, setFilter] = useState<TaskFilter>('all')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    tasksApi
      .fetchTasks(filter)
      .then((fetched) => {
        if (cancelled) return
        setTasks(fetched)
        setError(null)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Could not load tasks.')
        }
      })
    return () => {
      cancelled = true
    }
  }, [filter])

  async function handleCreate(title: string) {
    try {
      const task = await tasksApi.createTask(title)
      if (filter !== 'completed') {
        setTasks((current) => [task, ...current])
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create task.')
    }
  }

  async function handleToggle(id: number) {
    const task = tasks.find((item) => item.id === id)
    if (!task) return

    // Update optimistically: the checkbox is a controlled input, and without
    // this it flickers back to its previous state for the round-trip to the API.
    const nextCompleted = !task.completed
    setTasks((current) =>
      filter === 'all'
        ? current.map((item) => (item.id === id ? { ...item, completed: nextCompleted } : item))
        : current.filter((item) => item.id !== id),
    )

    try {
      await tasksApi.setTaskCompleted(id, nextCompleted)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update task.')
      tasksApi.fetchTasks(filter).then(setTasks).catch(() => undefined)
    }
  }

  async function handleDelete(id: number) {
    try {
      await tasksApi.deleteTask(id)
      setTasks((current) => current.filter((item) => item.id !== id))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete task.')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-2xl px-4 py-10">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Task Manager</h1>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100"
          >
            Log out
          </button>
        </header>

        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm">
          <TaskForm onCreate={handleCreate} />
        </div>

        <div className="mb-4 flex items-center justify-between">
          <FilterBar filter={filter} onChange={setFilter} />
        </div>

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        <TaskList tasks={tasks} onToggle={handleToggle} onDelete={handleDelete} />
      </div>
    </div>
  )
}

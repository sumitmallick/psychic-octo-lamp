import type { Task, TaskFilter } from '../types'
import { apiClient } from './client'

const COMPLETED_BY_FILTER: Record<TaskFilter, string | null> = {
  all: null,
  active: 'false',
  completed: 'true',
}

export function fetchTasks(filter: TaskFilter) {
  const completed = COMPLETED_BY_FILTER[filter]
  const query = completed !== null ? `?completed=${completed}` : ''
  return apiClient.get<Task[]>(`/tasks${query}`)
}

export function createTask(title: string) {
  return apiClient.post<Task>('/tasks', { title })
}

export function setTaskCompleted(id: number, completed: boolean) {
  return apiClient.patch<Task>(`/tasks/${id}`, { completed })
}

export function deleteTask(id: number) {
  return apiClient.delete<void>(`/tasks/${id}`)
}

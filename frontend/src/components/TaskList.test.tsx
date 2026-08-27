import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Task } from '../types'
import { TaskList } from './TaskList'

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: 1,
    title: 'Task',
    description: null,
    completed: false,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  }
}

describe('TaskList', () => {
  it('shows an empty state message when there are no tasks', () => {
    render(<TaskList tasks={[]} onToggle={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByText(/no tasks/i)).toBeInTheDocument()
  })

  it('renders one item per task', () => {
    const tasks = [makeTask({ id: 1, title: 'First' }), makeTask({ id: 2, title: 'Second' })]
    render(<TaskList tasks={tasks} onToggle={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('First')).toBeInTheDocument()
    expect(screen.getByText('Second')).toBeInTheDocument()
  })
})

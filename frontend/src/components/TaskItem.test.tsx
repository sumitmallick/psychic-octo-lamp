import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Task } from '../types'
import { TaskItem } from './TaskItem'

const task: Task = {
  id: 1,
  title: 'Buy milk',
  description: '2% please',
  completed: false,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
}

describe('TaskItem', () => {
  it('renders the task title and description', () => {
    render(<TaskItem task={task} onToggle={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByText('Buy milk')).toBeInTheDocument()
    expect(screen.getByText('2% please')).toBeInTheDocument()
  })

  it('reflects the completed state on the checkbox', () => {
    render(<TaskItem task={{ ...task, completed: true }} onToggle={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('applies strikethrough styling when completed', () => {
    render(<TaskItem task={{ ...task, completed: true }} onToggle={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByText('Buy milk')).toHaveClass('line-through')
  })

  it('calls onToggle with the task id when the checkbox is clicked', async () => {
    const onToggle = vi.fn()
    const user = userEvent.setup()
    render(<TaskItem task={task} onToggle={onToggle} onDelete={vi.fn()} />)

    await user.click(screen.getByRole('checkbox'))

    expect(onToggle).toHaveBeenCalledWith(1)
  })

  it('calls onDelete with the task id when the delete button is clicked', async () => {
    const onDelete = vi.fn()
    const user = userEvent.setup()
    render(<TaskItem task={task} onToggle={vi.fn()} onDelete={onDelete} />)

    await user.click(screen.getByRole('button', { name: /delete/i }))

    expect(onDelete).toHaveBeenCalledWith(1)
  })
})

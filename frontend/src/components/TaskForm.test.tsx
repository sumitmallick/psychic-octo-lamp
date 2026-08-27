import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TaskForm } from './TaskForm'

describe('TaskForm', () => {
  it('renders a title input and submit button', () => {
    render(<TaskForm onCreate={vi.fn()} />)

    expect(screen.getByPlaceholderText(/what needs to be done/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument()
  })

  it('calls onCreate with the trimmed title on submit and clears the input', async () => {
    const onCreate = vi.fn()
    const user = userEvent.setup()
    render(<TaskForm onCreate={onCreate} />)

    const input = screen.getByPlaceholderText(/what needs to be done/i)
    await user.type(input, '  Buy milk  ')
    await user.click(screen.getByRole('button', { name: /add task/i }))

    expect(onCreate).toHaveBeenCalledWith('Buy milk')
    expect(input).toHaveValue('')
  })

  it('does not call onCreate when the title is empty', async () => {
    const onCreate = vi.fn()
    const user = userEvent.setup()
    render(<TaskForm onCreate={onCreate} />)

    await user.click(screen.getByRole('button', { name: /add task/i }))

    expect(onCreate).not.toHaveBeenCalled()
  })

  it('does not call onCreate when the title is only whitespace', async () => {
    const onCreate = vi.fn()
    const user = userEvent.setup()
    render(<TaskForm onCreate={onCreate} />)

    await user.type(screen.getByPlaceholderText(/what needs to be done/i), '   ')
    await user.click(screen.getByRole('button', { name: /add task/i }))

    expect(onCreate).not.toHaveBeenCalled()
  })
})

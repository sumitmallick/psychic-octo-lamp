import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FilterBar } from './FilterBar'

describe('FilterBar', () => {
  it('renders all three filter options', () => {
    render(<FilterBar filter="all" onChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Active' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Completed' })).toBeInTheDocument()
  })

  it('marks the active filter as pressed', () => {
    render(<FilterBar filter="active" onChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Active' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('calls onChange with the clicked filter', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<FilterBar filter="all" onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: 'Completed' }))

    expect(onChange).toHaveBeenCalledWith('completed')
  })
})

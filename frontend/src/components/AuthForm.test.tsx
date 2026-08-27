import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AuthForm } from './AuthForm'

describe('AuthForm', () => {
  it('shows "Log in" as the submit label in login mode', () => {
    render(<AuthForm mode="login" onSubmit={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument()
  })

  it('shows "Create account" as the submit label in register mode', () => {
    render(<AuthForm mode="register" onSubmit={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Create account' })).toBeInTheDocument()
  })

  it('calls onSubmit with email and password', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<AuthForm mode="login" onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText(/email/i), 'user@example.com')
    await user.type(screen.getByLabelText(/password/i), 'password123')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(onSubmit).toHaveBeenCalledWith('user@example.com', 'password123')
  })

  it('does not call onSubmit when fields are empty', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<AuthForm mode="login" onSubmit={onSubmit} />)

    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('displays an error message when provided', () => {
    render(<AuthForm mode="login" onSubmit={vi.fn()} error="Incorrect email or password" />)

    expect(screen.getByText('Incorrect email or password')).toBeInTheDocument()
  })

  it('disables the submit button while submitting', () => {
    render(<AuthForm mode="login" onSubmit={vi.fn()} isSubmitting />)

    expect(screen.getByRole('button', { name: 'Log in' })).toBeDisabled()
  })
})

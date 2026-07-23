import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Register from '../Register'

vi.mock('../../api/auth', () => ({
  register: vi.fn(),
}))

const { register } = await import('../../api/auth')

const renderRegister = () =>
  render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>
  )

describe('Register Page', () => {
  beforeEach(() => vi.clearAllMocks())

  it('renders all form fields', () => {
    renderRegister()
    expect(screen.getByPlaceholderText('Your full name')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Min 6 characters')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
  })

  it('renders role selector with Student and Counselor options', () => {
    renderRegister()
    expect(screen.getByText('Student')).toBeInTheDocument()
    expect(screen.getByText('Counselor')).toBeInTheDocument()
  })

  it('shows email validation error for invalid email', async () => {
    renderRegister()
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'invalidemail' },
    })
    await waitFor(() => expect(screen.getByText(/valid email/i)).toBeInTheDocument())
  })

  it('clears email error when valid email is entered', async () => {
    renderRegister()
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'invalidemail' },
    })
    await waitFor(() => expect(screen.getByText(/valid email/i)).toBeInTheDocument())
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'valid@email.com' },
    })
    await waitFor(() => expect(screen.queryByText(/valid email/i)).not.toBeInTheDocument())
  })

  it('shows error message on failed registration', async () => {
    register.mockRejectedValueOnce({ response: { data: { message: 'Email already exists' } } })
    renderRegister()
    fireEvent.change(screen.getByPlaceholderText('Your full name'), {
      target: { value: 'Test User' },
    })
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'test@test.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Min 6 characters'), {
      target: { value: 'password123' },
    })
    fireEvent.click(screen.getByRole('button', { name: /create account/i }))
    await waitFor(() => expect(screen.getByText('Email already exists')).toBeInTheDocument())
  })

  it('shows approval note', () => {
    renderRegister()
    expect(screen.getByText(/admin approval/i)).toBeInTheDocument()
  })

  it('toggles password visibility', () => {
    renderRegister()
    const passwordInput = screen.getByPlaceholderText('Min 6 characters')
    expect(passwordInput.type).toBe('password')
    fireEvent.click(screen.getByText('👁'))
    expect(passwordInput.type).toBe('text')
  })

  it('has link to login page', () => {
    renderRegister()
    expect(screen.getByText('Sign in')).toBeInTheDocument()
  })

  it('disables submit button when email is invalid', () => {
    renderRegister()
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'bademail' },
    })
    expect(screen.getByRole('button', { name: /create account/i })).toBeDisabled()
  })
})

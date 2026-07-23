import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Login from '../Login'

// Mock dependencies
vi.mock('../../api/auth', () => ({
  login: vi.fn(),
}))

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ loginUser: vi.fn() }),
}))

const { login } = await import('../../api/auth')

const renderLogin = (locationState = {}) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: '/login', state: locationState }]}>
      <Login />
    </MemoryRouter>
  )

describe('Login Page', () => {
  beforeEach(() => vi.clearAllMocks())

  it('renders login form with email and password fields', () => {
    renderLogin()
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  it('renders Edu-Carrier branding', () => {
    renderLogin()
    expect(screen.getByText('Edu-Carrier')).toBeInTheDocument()
    expect(screen.getByText('Welcome back')).toBeInTheDocument()
  })

  it('shows success banner when registered state is true', () => {
    renderLogin({ registered: true })
    expect(screen.getByText(/registered successfully/i)).toBeInTheDocument()
  })

  it('does not show success banner by default', () => {
    renderLogin()
    expect(screen.queryByText(/registered successfully/i)).not.toBeInTheDocument()
  })

  it('shows error message on failed login', async () => {
    login.mockRejectedValueOnce({ response: { data: { message: 'Invalid credentials' } } })
    renderLogin()
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'test@test.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'wrongpass' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => expect(screen.getByText('Invalid credentials')).toBeInTheDocument())
  })

  it('shows loading state while logging in', async () => {
    login.mockReturnValueOnce(new Promise(() => {}))
    renderLogin()
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'admin@beo.in' },
    })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'Admin@123' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => expect(screen.getByText(/signing in/i)).toBeInTheDocument())
  })

  it('toggles password visibility', () => {
    renderLogin()
    const passwordInput = screen.getByPlaceholderText('••••••••')
    expect(passwordInput.type).toBe('password')
    const toggleBtn = screen.getByText('👁')
    fireEvent.click(toggleBtn)
    expect(passwordInput.type).toBe('text')
  })

  it('has link to register page', () => {
    renderLogin()
    expect(screen.getByText('Create one now')).toBeInTheDocument()
  })
})

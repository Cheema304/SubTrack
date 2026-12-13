/**
 * Component tests — navigation, feedback states, shared UI.
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { StatusIndicator } from '../components/ui/StatusIndicator'
import { LoadingState } from '../components/feedback/LoadingState'
import { ErrorState } from '../components/feedback/ErrorState'
import { EmptyState } from '../components/feedback/EmptyState'
import { SummaryCard } from '../components/ui/SummaryCard'

// ── Button ────────────────────────────────────────────────────────

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument()
  })

  it('calls onClick when clicked', () => {
    const handler = vi.fn()
    render(<Button onClick={handler}>Click</Button>)
    fireEvent.click(screen.getByRole('button'))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('renders loading state with accessible label', () => {
    render(<Button isLoading>Save</Button>)
    expect(screen.getByRole('button')).toHaveTextContent('Loading…')
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('applies correct variant class', () => {
    const { container } = render(<Button variant="destructive">Delete</Button>)
    expect(container.firstChild).toHaveClass('btn--destructive')
  })

  it('defaults to type="button" to prevent accidental form submission', () => {
    const { container } = render(<Button>Click</Button>)
    expect(container.firstChild).toHaveAttribute('type', 'button')
  })
})

// ── StatusIndicator ───────────────────────────────────────────────

describe('StatusIndicator', () => {
  it('renders "Active" for status active', () => {
    render(<StatusIndicator status="active" />)
    expect(screen.getByText('Active')).toBeInTheDocument()
  })

  it('renders "Paused" for status paused', () => {
    render(<StatusIndicator status="paused" />)
    expect(screen.getByText('Paused')).toBeInTheDocument()
  })

  it('renders "Cancelled" for status cancelled', () => {
    render(<StatusIndicator status="cancelled" />)
    expect(screen.getByText('Cancelled')).toBeInTheDocument()
  })

  it('has an accessible aria-label', () => {
    render(<StatusIndicator status="active" />)
    expect(screen.getByLabelText(/status: active/i)).toBeInTheDocument()
  })
})

// ── LoadingState ──────────────────────────────────────────────────

describe('LoadingState', () => {
  it('renders with default message', () => {
    render(<LoadingState />)
    expect(screen.getByText('Loading…')).toBeInTheDocument()
  })

  it('renders with a custom message', () => {
    render(<LoadingState message="Fetching data…" />)
    expect(screen.getByText('Fetching data…')).toBeInTheDocument()
  })

  it('has role="status" for screen readers', () => {
    render(<LoadingState />)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})

// ── ErrorState ────────────────────────────────────────────────────

describe('ErrorState', () => {
  it('renders error title and message', () => {
    render(<ErrorState title="Error occurred" message="Please try again." />)
    expect(screen.getByText('Error occurred')).toBeInTheDocument()
    expect(screen.getByText('Please try again.')).toBeInTheDocument()
  })

  it('renders retry button when onRetry is provided', () => {
    const handler = vi.fn()
    render(<ErrorState title="Error" onRetry={handler} />)
    const btn = screen.getByRole('button', { name: /try again/i })
    fireEvent.click(btn)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('does not render retry button when onRetry is absent', () => {
    render(<ErrorState title="Error" />)
    expect(screen.queryByRole('button', { name: /try again/i })).toBeNull()
  })

  it('has role="alert"', () => {
    render(<ErrorState title="Error" />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})

// ── EmptyState ────────────────────────────────────────────────────

describe('EmptyState', () => {
  it('renders title and message', () => {
    render(<EmptyState title="Nothing here" message="Add something to get started." />)
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
    expect(screen.getByText('Add something to get started.')).toBeInTheDocument()
  })

  it('renders optional action', () => {
    render(<EmptyState title="Empty" action={<button>Add item</button>} />)
    expect(screen.getByRole('button', { name: /add item/i })).toBeInTheDocument()
  })
})

// ── SummaryCard ───────────────────────────────────────────────────

describe('SummaryCard', () => {
  it('renders label and value', () => {
    render(<SummaryCard label="Monthly spend" value="$150.00" />)
    expect(screen.getByText('Monthly spend')).toBeInTheDocument()
    expect(screen.getByText('$150.00')).toBeInTheDocument()
  })

  it('renders optional subLabel', () => {
    render(<SummaryCard label="Total" value="10" subLabel="Active only" />)
    expect(screen.getByText('Active only')).toBeInTheDocument()
  })

  it('applies accent class when accent prop is true', () => {
    const { container } = render(<SummaryCard label="Upcoming" value="3" accent />)
    expect(container.querySelector('.summary-card__value--accent')).toBeInTheDocument()
  })
})

// ── NotFoundPage ──────────────────────────────────────────────────

describe('NotFoundPage', () => {
  it('renders a 404 heading and navigation link', async () => {
    const { default: NotFoundPage } = await import('../pages/NotFoundPage')
    render(
      <MemoryRouter initialEntries={['/nonexistent']}>
        <Routes>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /return to overview/i })).toBeInTheDocument()
  })
})

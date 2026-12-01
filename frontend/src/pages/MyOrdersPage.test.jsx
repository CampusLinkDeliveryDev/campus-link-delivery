import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'
import { apiFetch } from '../lib/api'
import MyOrdersPage from './MyOrdersPage'

vi.mock('../lib/api', () => ({ apiFetch: vi.fn() }))
vi.mock('../lib/supabase', () => ({ supabase: { auth: { signOut: vi.fn() } } }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const profile = { fullName: 'Ab Syed', role: 'customer', status: 'active' }

test('lists orders with their status and a link to track each one', async () => {
  apiFetch.mockResolvedValueOnce([
    { order_number: 'abc-123', vendor_name: 'Campus Coffee', status: 'en_route', total: 12.25, created_at: '2026-11-23T18:00:00Z' },
  ])
  render(<MyOrdersPage profile={profile} />, { wrapper: MemoryRouter })

  const link = await screen.findByRole('link', { name: 'Campus Coffee' })
  expect(link.getAttribute('href')).toBe('/customer/orders/abc-123')
  expect(screen.getByText('On the way to you', { exact: false })).toBeTruthy()
  expect(apiFetch).toHaveBeenCalledWith('/api/orders/mine')
})

test('says when there are no orders yet', async () => {
  apiFetch.mockResolvedValueOnce([])
  render(<MyOrdersPage profile={profile} />, { wrapper: MemoryRouter })

  expect(await screen.findByText("You haven't placed any orders yet.")).toBeTruthy()
})
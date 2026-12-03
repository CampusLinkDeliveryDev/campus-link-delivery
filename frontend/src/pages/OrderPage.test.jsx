import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'
import { apiFetch } from '../lib/api'
import OrderPage from './OrderPage'

vi.mock('../lib/api', () => ({ apiFetch: vi.fn() }))
vi.mock('../lib/supabase', () => ({ supabase: { auth: { signOut: vi.fn() } } }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const profile = { fullName: 'Ab Syed', role: 'customer', status: 'active' }
const order = {
  order_number: 'abc-123',
  status: 'pending',
  vendor_name: 'Campus Coffee',
  deliver_to: 'Student Residence',
  delivery_room: '2101',
  estimated_minutes: 14,
  total: 12.25,
  created_at: '2026-11-23T18:00:00Z',
  accepted_at: null,
  picked_up_at: null,
  en_route_at: null,
  delivered_at: null,
  cancel_reason: null,
  items: [{ name: 'Latte', quantity: 2, unit_price: 4.5, line_total: 9 }],
}

function renderOrder() {
  render(
    <MemoryRouter initialEntries={['/customer/orders/abc-123']}>
      <Routes>
        <Route path="/customer/orders/:orderNumber" element={<OrderPage profile={profile} />} />
      </Routes>
    </MemoryRouter>,
  )
}

test('shows the status, ETA, delivery spot and items', async () => {
  apiFetch.mockResolvedValue(order)
  renderOrder()

  expect(await screen.findByRole('heading', { name: 'Waiting for a courier' })).toBeTruthy()
  expect(screen.getByText('Estimated delivery about 14 minutes after ordering.')).toBeTruthy()
  expect(screen.getByText('Campus Coffee to Student Residence, 2101')).toBeTruthy()
  expect(apiFetch).toHaveBeenCalledWith('/api/orders/abc-123')
})

test('cancels a pending order and reloads it', async () => {
  apiFetch.mockImplementation((path, options) =>
    Promise.resolve(options?.method === 'POST' ? { ...order, status: 'cancelled' } : order),
  )
  renderOrder()

  fireEvent.change(await screen.findByPlaceholderText('Reason (optional)'), { target: { value: 'Wrong item' } })
  fireEvent.click(screen.getByText('Cancel order'))

  await screen.findByRole('heading', { name: 'Waiting for a courier' })
  const cancelCall = apiFetch.mock.calls.find(([path]) => path === '/api/orders/abc-123/cancel')
  expect(JSON.parse(cancelCall[1].body)).toEqual({ reason: 'Wrong item' })
})

test('hides the cancel button once the order is picked up', async () => {
  apiFetch.mockResolvedValue({ ...order, status: 'picked_up', picked_up_at: '2026-11-23T18:08:00Z' })
  renderOrder()

  expect(await screen.findByRole('heading', { name: 'Picked up' })).toBeTruthy()
  expect(screen.queryByText('Cancel order')).toBeNull()
})
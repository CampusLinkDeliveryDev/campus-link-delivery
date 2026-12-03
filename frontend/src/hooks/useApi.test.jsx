import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { apiFetch } from '../lib/api'
import { useApi } from './useApi'

vi.mock('../lib/api', () => ({ apiFetch: vi.fn() }))

beforeEach(() => vi.useFakeTimers())

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.clearAllMocks()
})

const isDelivered = (order) => order.status === 'delivered'

function OrderStatus() {
  const { data } = useApi('/api/orders/abc', { refreshMs: 5000, stopWhen: isDelivered })
  return <p>{data ? data.status : 'loading'}</p>
}

// Lets the pending promise callbacks run
const flush = () => act(async () => {})

test('refreshes every 5 seconds and stops once the order is delivered', async () => {
  apiFetch
    .mockResolvedValueOnce({ status: 'pending' })
    .mockResolvedValueOnce({ status: 'en_route' })
    .mockResolvedValueOnce({ status: 'delivered' })

  render(<OrderStatus />)
  await flush()
  expect(screen.getByText('pending')).toBeTruthy()

  await act(() => vi.advanceTimersByTimeAsync(5000))
  expect(screen.getByText('en_route')).toBeTruthy()

  await act(() => vi.advanceTimersByTimeAsync(5000))
  expect(screen.getByText('delivered')).toBeTruthy()

  // No more requests after delivery
  await act(() => vi.advanceTimersByTimeAsync(20000))
  expect(apiFetch).toHaveBeenCalledTimes(3)
})
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'
import CartProvider from '../context/CartProvider'
import { useCart } from '../hooks/useCart'
import { apiFetch } from '../lib/api'
import CheckoutPage from './CheckoutPage'

vi.mock('../lib/api', () => ({ apiFetch: vi.fn() }))
vi.mock('../lib/supabase', () => ({ supabase: { auth: { signOut: vi.fn() } } }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const profile = { fullName: 'Ab Syed', role: 'customer', status: 'active' }
const locations = [{ id: 4, code: 'TEST-RES', name: 'Student Residence' }]

// Fake backend: locations for GET, the given answer for POST /api/orders
function fakeBackend(orderAnswer) {
  apiFetch.mockImplementation((path, options) =>
    options?.method === 'POST' ? orderAnswer() : Promise.resolve(locations),
  )
}

// Puts one latte in the cart, then shows the real checkout page
function FilledCheckout() {
  const { add, count } = useCart()
  return (
    <>
      <button onClick={() => add({ id: 1, name: 'Campus Coffee' }, { id: 10, name: 'Latte', price: 4.5 })}>
        add latte
      </button>
      <span>items: {count}</span>
      <CheckoutPage profile={profile} />
    </>
  )
}

function renderCheckout() {
  render(
    <MemoryRouter>
      <CartProvider>
        <FilledCheckout />
      </CartProvider>
    </MemoryRouter>,
  )
  fireEvent.click(screen.getByText('add latte'))
}

async function fillAndSubmit() {
  fireEvent.change(await screen.findByRole('combobox'), { target: { value: '4' } })
  fireEvent.change(screen.getByPlaceholderText('Room or spot, e.g. 2101'), { target: { value: '2101' } })
  fireEvent.click(screen.getByText('Place order'))
}

test('places the order, shows the ETA and empties the cart', async () => {
  fakeBackend(() => Promise.resolve({ order_number: 'abc-123', status: 'pending', estimated_minutes: 14, total: 4.5 }))
  renderCheckout()
  await fillAndSubmit()

  expect(await screen.findByText('Estimated delivery in about 14 minutes.')).toBeTruthy()
  expect(screen.getByText('items: 0')).toBeTruthy()

  const [, options] = apiFetch.mock.calls.find(([path]) => path === '/api/orders')
  expect(JSON.parse(options.body)).toEqual({
    vendor_id: 1,
    location_id: 4,
    delivery_room: '2101',
    delivery_notes: null,
    items: [{ menu_item_id: 10, quantity: 1 }],
  })
})

test('explains a duplicate pending order and keeps the cart', async () => {
  fakeBackend(() => Promise.reject(Object.assign(new Error('Request failed (409)'), { status: 409 })))
  renderCheckout()
  await fillAndSubmit()

  expect(await screen.findByText('You already have a pending order from this vendor.')).toBeTruthy()
  expect(screen.getByText('items: 1')).toBeTruthy()
})
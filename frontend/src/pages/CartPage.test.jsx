import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'
import CartProvider from '../context/CartProvider'
import { useCart } from '../hooks/useCart'
import CartPage from './CartPage'

vi.mock('../lib/supabase', () => ({ supabase: { auth: { signOut: vi.fn() } } }))

afterEach(cleanup)

const profile = { fullName: 'Ab Syed', role: 'customer', status: 'active' }
const coffee = { id: 1, name: 'Campus Coffee' }

// A tiny test page that fills the cart, then shows the real cart page
function FillCart() {
  const { add, count } = useCart()
  return (
    <>
      <button onClick={() => add(coffee, { id: 10, name: 'Latte', price: 4.5 })}>add latte</button>
      <button onClick={() => add(coffee, { id: 11, name: 'Muffin', price: 3.25 })}>add muffin</button>
      <span>items: {count}</span>
      <CartPage profile={profile} />
    </>
  )
}

function renderCart() {
  render(
    <MemoryRouter>
      <CartProvider>
        <Routes>
          <Route path="/" element={<FillCart />} />
        </Routes>
      </CartProvider>
    </MemoryRouter>,
  )
}

test('says when the cart is empty', () => {
  renderCart()
  expect(screen.getByText('Your cart is empty.')).toBeTruthy()
})

test('shows items, quantities and the subtotal', () => {
  renderCart()
  fireEvent.click(screen.getByText('add latte'))
  fireEvent.click(screen.getByText('add muffin'))

  expect(screen.getByText('From Campus Coffee')).toBeTruthy()
  expect(screen.getByText('Subtotal: $7.75')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'More Latte' }))
  expect(screen.getByText('Subtotal: $12.25')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Less Latte' }))
  expect(screen.getByText('Subtotal: $7.75')).toBeTruthy()
})

test('removes items and empties the cart', () => {
  renderCart()
  fireEvent.click(screen.getByText('add latte'))

  fireEvent.click(screen.getByRole('button', { name: 'Remove Latte' }))
  expect(screen.getByText('Your cart is empty.')).toBeTruthy()
})

test('checkout stays disabled until ordering is built', () => {
  renderCart()
  fireEvent.click(screen.getByText('add latte'))

  expect(screen.getByRole('button', { name: 'Checkout' }).disabled).toBe(true)
})
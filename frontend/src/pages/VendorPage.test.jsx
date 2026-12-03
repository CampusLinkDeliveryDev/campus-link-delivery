import { cleanup, render, fireEvent, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'
import { apiFetch } from '../lib/api'
import { groupByCategory } from '../lib/menu'
import VendorPage from './VendorPage'
import CartProvider from '../context/CartProvider'

vi.mock('../lib/api', () => ({ apiFetch: vi.fn() }))
vi.mock('../lib/supabase', () => ({ supabase: { auth: { signOut: vi.fn() } } }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const profile = { fullName: 'Ab Syed', role: 'customer', status: 'active' }
const vendor = { id: 1, name: 'Campus Coffee', description: 'Espresso and pastries' }
const menu = [
  { id: 11, name: 'Muffin', price: 3.25, categoryName: 'Snacks', categorySortOrder: 3 },
  { id: 10, name: 'Latte', price: 4.5, categoryName: 'Beverage', categorySortOrder: 2 },
  { id: 12, name: 'Cookie', price: 2, categoryName: 'Snacks', categorySortOrder: 3 },
]

// Answer each backend path with the matching fake data
function fakeBackend() {
  apiFetch.mockImplementation((path) =>
    Promise.resolve(path.endsWith('/menu') ? menu : vendor),
  )
}

function renderVendor(id = '1') {
  render(
    <MemoryRouter initialEntries={[`/customer/vendors/${id}`]}>
    <CartProvider>
      <Routes>
        <Route path="/customer/vendors/:vendorId" element={<VendorPage profile={profile} />} />
      </Routes>
    </CartProvider>
    </MemoryRouter>,
  )
}

test('groups menu items by category in sort order', () => {
  const groups = groupByCategory(menu)

  expect(groups.map((g) => g.name)).toEqual(['Beverage', 'Snacks'])
  expect(groups[1].items.map((i) => i.name)).toEqual(['Muffin', 'Cookie'])
})

test('shows the vendor and its menu with prices', async () => {
  fakeBackend()
  renderVendor()

  expect(await screen.findByRole('heading', { name: 'Campus Coffee' })).toBeTruthy()
  expect(await screen.findByRole('heading', { name: 'Beverage' })).toBeTruthy()
  expect(screen.getByText('Latte')).toBeTruthy()
  expect(screen.getByText('$4.50', { exact: false })).toBeTruthy()
  expect(apiFetch).toHaveBeenCalledWith('/api/vendors/1')
  expect(apiFetch).toHaveBeenCalledWith('/api/vendors/1/menu')
})

test('shows an error when the vendor cannot be loaded', async () => {
  apiFetch.mockRejectedValue(new Error('Request failed (404)'))
  renderVendor('99')

  expect(await screen.findByText("Couldn't load this vendor: Request failed (404)")).toBeTruthy()
})

test('adds items to the cart', async () => {
  fakeBackend()
  renderVendor()

  fireEvent.click(await screen.findByRole('button', { name: 'Add Latte' }))
  fireEvent.click(screen.getByRole('button', { name: 'Add Latte' }))
  fireEvent.click(screen.getByRole('button', { name: 'Add Muffin' }))

  expect(screen.getByRole('link', { name: 'Cart (3)' })).toBeTruthy()
})
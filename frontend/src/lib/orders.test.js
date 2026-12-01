import { expect, test } from 'vitest'
import { orderErrorMessage, toOrderRequest } from './orders'

const cart = {
  vendor: { id: 1, name: 'Campus Coffee' },
  items: [
    { id: 10, name: 'Latte', price: 4.5, quantity: 2 },
    { id: 11, name: 'Muffin', price: 3.25, quantity: 1 },
  ],
}

test('builds the order request without prices', () => {
  expect(toOrderRequest(cart, '4', ' Room 2101 ', '  ')).toEqual({
    vendor_id: 1,
    location_id: 4,
    delivery_room: 'Room 2101',
    delivery_notes: null,
    items: [
      { menu_item_id: 10, quantity: 2 },
      { menu_item_id: 11, quantity: 1 },
    ],
  })
})

test('explains a duplicate pending order', () => {
  expect(orderErrorMessage({ status: 409, message: 'Request failed (409)' }))
    .toBe('You already have a pending order from this vendor.')
})
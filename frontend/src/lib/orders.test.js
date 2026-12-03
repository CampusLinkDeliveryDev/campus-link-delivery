import { expect, test } from 'vitest'
import { canCancel, isFinished, orderErrorMessage, toOrderRequest, trackingSteps } from './orders'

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

test('only pending and accepted orders can be cancelled', () => {
  expect(canCancel('pending')).toBe(true)
  expect(canCancel('accepted')).toBe(true)
  expect(canCancel('picked_up')).toBe(false)
  expect(canCancel('delivered')).toBe(false)
})

test('knows when an order is finished', () => {
  expect(isFinished({ status: 'delivered' })).toBe(true)
  expect(isFinished({ status: 'cancelled' })).toBe(true)
  expect(isFinished({ status: 'en_route' })).toBe(false)
})

test('lists the tracking steps with their times', () => {
  const steps = trackingSteps({ created_at: '2026-11-23T18:00:00Z', accepted_at: '2026-11-23T18:02:00Z' })

  expect(steps.map((s) => s.label)).toEqual(['Order placed', 'Courier accepted', 'Picked up', 'On the way', 'Delivered'])
  expect(steps.filter((s) => s.at).length).toBe(2)
})
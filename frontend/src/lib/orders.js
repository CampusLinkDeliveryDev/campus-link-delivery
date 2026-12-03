// Same limits as the orders table (delivery_room varchar(50), delivery_notes varchar(300))
export const MAX_ROOM = 50
export const MAX_NOTES = 300

// Builds the POST /api/orders body from the cart and the checkout form.
// for prices the database copies them from the menu.
export function toOrderRequest(cart, locationId, room, notes) {
  return {
    vendor_id: cart.vendor.id,
    location_id: Number(locationId),
    delivery_room: room.trim(),
    delivery_notes: notes.trim() || null,
    items: cart.items.map((item) => ({ menu_item_id: item.id, quantity: item.quantity })),
  }
}

// Turns an error from POST /api/orders into a message for the customer
export function orderErrorMessage(error) {
  if (error.status === 409) return 'You already have a pending order from this vendor.'
  if (error.status === 400) return 'This order could not be placed. An item or the vendor may no longer be available.'
  return `Your order could not be placed: ${error.message}`
}

export const STATUS_LABELS = {
  pending: 'Waiting for a courier',
  accepted: 'Courier on the way to the vendor',
  picked_up: 'Picked up',
  en_route: 'On the way to you',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

// Orders in these states never change again, so there is nothing left to refresh
export const FINAL_STATUSES = ['delivered', 'cancelled']
export const isFinished = (order) => FINAL_STATUSES.includes(order.status)

// Customers may cancel until the courier picks the order up
export const canCancel = (status) => status === 'pending' || status === 'accepted'

// The steps shown on the tracking page, with the time each one happened (or null)
export function trackingSteps(order) {
  return [
    { key: 'placed', label: 'Order placed', at: order.created_at },
    { key: 'accepted', label: 'Courier accepted', at: order.accepted_at },
    { key: 'picked_up', label: 'Picked up', at: order.picked_up_at },
    { key: 'en_route', label: 'On the way', at: order.en_route_at },
    { key: 'delivered', label: 'Delivered', at: order.delivered_at },
  ]
}

// "2026-11-23T18:05:00Z" to "12:05 p.m." in the browser's time zone
export function formatClock(timestamp) {
  return new Date(timestamp).toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' })
}
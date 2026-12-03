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
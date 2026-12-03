// Same limit as chk_order_items_qty in the database
export const MAX_QUANTITY = 20

export const emptyCart = { vendor: null, items: [] }

// Adds one of an item. A cart only holds items from one vendor.
export function addToCart(cart, vendor, item) {
  if (cart.vendor && cart.vendor.id !== vendor.id) {
    throw new Error('Cart has items from another vendor')
  }

  const existing = cart.items.find((i) => i.id === item.id)
  const items = existing
    ? cart.items.map((i) =>
        i.id === item.id ? { ...i, quantity: Math.min(i.quantity + 1, MAX_QUANTITY) } : i,
      )
    : [...cart.items, { id: item.id, name: item.name, price: Number(item.price), quantity: 1 }]

  return { vendor: { id: vendor.id, name: vendor.name }, items }
}

// Sets a quantity between 1 and MAX_QUANTITY
export function setQuantity(cart, itemId, quantity) {
  const clamped = Math.max(1, Math.min(quantity, MAX_QUANTITY))
  return { ...cart, items: cart.items.map((i) => (i.id === itemId ? { ...i, quantity: clamped } : i)) }
}

// Removing the last item empties the cart, so another vendor can be chosen
export function removeFromCart(cart, itemId) {
  const items = cart.items.filter((i) => i.id !== itemId)
  return items.length === 0 ? emptyCart : { ...cart, items }
}

export function itemCount(cart) {
  return cart.items.reduce((sum, i) => sum + i.quantity, 0)
}

// Adds up in cents so 0.1 + 0.2 style rounding errors are taken care of
export function subtotal(cart) {
  const cents = cart.items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.quantity, 0)
  return cents / 100
}
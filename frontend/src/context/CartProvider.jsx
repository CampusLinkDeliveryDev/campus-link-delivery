import { useState } from 'react'
import { addToCart, emptyCart, itemCount, removeFromCart, setQuantity } from '../lib/cart'
import { CartContext } from './cart-context'

// Holds the customer's cart while they move between pages
export default function CartProvider({ children }) {
  const [cart, setCart] = useState(emptyCart)

  const value = {
    cart,
    count: itemCount(cart),

    // Returns false if the cart already has items from a different vendor
    add(vendor, item) {
      if (cart.vendor && cart.vendor.id !== vendor.id) return false
      setCart((current) => addToCart(current, vendor, item))
      return true
    },

    // Empties the cart and starts again with this vendor's item
    startNewCart(vendor, item) {
      setCart(addToCart(emptyCart, vendor, item))
    },

    changeQuantity(itemId, quantity) {
      setCart((current) => setQuantity(current, itemId, quantity))
    },

    remove(itemId) {
      setCart((current) => removeFromCart(current, itemId))
    },

    clear() {
      setCart(emptyCart)
    },
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
import { expect, test } from 'vitest'
import {
  MAX_QUANTITY, addToCart, emptyCart, itemCount, removeFromCart, setQuantity, subtotal,
} from './cart'

const coffee = { id: 1, name: 'Campus Coffee' }
const noodles = { id: 2, name: 'Noodle Bar' }
const latte = { id: 10, name: 'Latte', price: 4.5 }
const muffin = { id: 11, name: 'Muffin', price: '3.25' }

test('adds items and increases the quantity of repeats', () => {
  let cart = addToCart(emptyCart, coffee, latte)
  cart = addToCart(cart, coffee, latte)
  cart = addToCart(cart, coffee, muffin)

  expect(cart.vendor).toEqual(coffee)
  expect(cart.items).toEqual([
    { id: 10, name: 'Latte', price: 4.5, quantity: 2 },
    { id: 11, name: 'Muffin', price: 3.25, quantity: 1 },
  ])
  expect(itemCount(cart)).toBe(3)
})

test('refuses items from a different vendor', () => {
  const cart = addToCart(emptyCart, coffee, latte)
  expect(() => addToCart(cart, noodles, { id: 20, name: 'Ramen', price: 12 })).toThrow()
})

test('keeps quantities between 1 and the maximum', () => {
  const cart = addToCart(emptyCart, coffee, latte)

  expect(setQuantity(cart, 10, 0).items[0].quantity).toBe(1)
  expect(setQuantity(cart, 10, 99).items[0].quantity).toBe(MAX_QUANTITY)
})

test('removing the last item empties the cart', () => {
  const cart = addToCart(emptyCart, coffee, latte)
  expect(removeFromCart(cart, 10)).toEqual(emptyCart)
})

test('adds up the subtotal without rounding errors', () => {
  let cart = addToCart(emptyCart, coffee, { id: 1, name: 'A', price: 0.1 })
  cart = addToCart(cart, coffee, { id: 2, name: 'B', price: 0.2 })

  expect(subtotal(cart)).toBe(0.3)
})
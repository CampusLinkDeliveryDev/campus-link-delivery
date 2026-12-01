import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import { useApi } from '../hooks/useApi'
import { useCart } from '../hooks/useCart'
import { apiFetch } from '../lib/api'
import { subtotal } from '../lib/cart'
import { formatPrice } from '../lib/format'
import { MAX_NOTES, MAX_ROOM, orderErrorMessage, toOrderRequest } from '../lib/orders'

export default function CheckoutPage({ profile }) {
  const { cart, clear } = useCart()
  const locations = useApi('/api/locations')
  const [locationId, setLocationId] = useState('')
  const [room, setRoom] = useState('')
  const [notes, setNotes] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [placed, setPlaced] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setSending(true)

    try {
      const order = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify(toOrderRequest(cart, locationId, room, notes)),
      })
      setPlaced(order)
      clear()
    } catch (error) {
      setMessage(orderErrorMessage(error))
    } finally {
      setSending(false)
    }
  }

  let content
  if (placed) {
    content = (
      <>
        <h1>Order placed</h1>
        <p>Estimated delivery in about {placed.estimated_minutes} minutes.</p>
        <p>Total: {formatPrice(placed.total)}</p>
        <Link to={`/customer/orders/${placed.order_number}`}>Track this order</Link>
      </>
    )
  } else if (cart.items.length === 0) {
    content = <p>Your cart is empty.</p>
  } else if (locations.loading) {
    content = <p>Loading delivery locations...</p>
  } else if (locations.error) {
    content = <p>Couldn&apos;t load delivery locations: {locations.error.message}</p>
  } else {
    content = (
      <form onSubmit={handleSubmit}>
        <h1>Checkout</h1>
        <p>
          {cart.vendor.name}: subtotal {formatPrice(subtotal(cart))}
        </p>

        <label>
          Deliver to
          <select value={locationId} onChange={(e) => setLocationId(e.target.value)} required>
            <option value="">Choose a building</option>
            {locations.data.map((location) => (
              <option key={location.id} value={location.id}>{location.name}</option>
            ))}
          </select>
        </label>

        <label>
          Room
          <input
            type="text"
            placeholder="Room or spot, e.g. 2101"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            maxLength={MAX_ROOM}
            required
          />
        </label>

        <label>
          Notes for the courier (optional)
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={MAX_NOTES} />
        </label>

        <button type="submit" disabled={sending}>{sending ? 'Placing order...' : 'Place order'}</button>

        {message && <p>{message}</p>}
      </form>
    )
  }

  return (
    <div>
      <Header profile={profile} />
      <Link to="/customer/cart">Back to cart</Link>
      {content}
    </div>
  )
}
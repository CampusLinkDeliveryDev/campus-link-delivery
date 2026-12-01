import { Link } from 'react-router-dom'
import Header from '../components/Header'
import { useCart } from '../hooks/useCart'
import { MAX_QUANTITY, subtotal } from '../lib/cart'
import { formatPrice } from '../lib/format'

export default function CartPage({ profile }) {
  const { cart, changeQuantity, remove, clear } = useCart()

  return (
    <div>
      <Header profile={profile} />
      <Link to="/customer">Back to vendors</Link>
      <h1>Your cart</h1>

      {cart.items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <p>From {cart.vendor.name}</p>

          <ul>
            {cart.items.map((item) => (
              <li key={item.id}>
                <strong>{item.name}</strong> {formatPrice(item.price)}{' '}
                <button
                  onClick={() => changeQuantity(item.id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  aria-label={`Less ${item.name}`}
                >
                  -
                </button>
                <span> {item.quantity} </span>
                <button
                  onClick={() => changeQuantity(item.id, item.quantity + 1)}
                  disabled={item.quantity >= MAX_QUANTITY}
                  aria-label={`More ${item.name}`}
                >
                  +
                </button>{' '}
                {formatPrice(item.price * item.quantity)}{' '}
                <button onClick={() => remove(item.id)} aria-label={`Remove ${item.name}`}>
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <p>Subtotal: {formatPrice(subtotal(cart))}</p>

          <button onClick={clear}>Clear cart</button>{' '}
          {/* Enabled in the checkout PR, once POST /api/orders exists */}
          <button disabled>Checkout</button>
        </>
      )}
    </div>
  )
}
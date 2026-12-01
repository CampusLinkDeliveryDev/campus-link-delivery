import { Link, useParams } from 'react-router-dom'
import CartLink from '../components/CartLink'
import Header from '../components/Header'
import { useApi } from '../hooks/useApi'
import { useCart } from '../hooks/useCart'
import { formatPrice } from '../lib/format'
import { groupByCategory } from '../lib/menu'

export default function VendorPage({ profile }) {
  const { vendorId } = useParams()
  const vendor = useApi(`/api/vendors/${vendorId}`)
  const menu = useApi(`/api/vendors/${vendorId}/menu`)
  const { cart, add, startNewCart } = useCart()

  function handleAdd(item) {
    if (add(vendor.data, item)) return

    // The cart holds one vendor at a time
    const ok = window.confirm(
      `Your cart has items from ${cart.vendor.name}. Start a new cart with ${vendor.data.name}?`,
    )
    if (ok) startNewCart(vendor.data, item)
  }

  let content
  if (vendor.loading || menu.loading) {
    content = <p>Loading menu...</p>
  } else if (vendor.error || menu.error) {
    content = <p>Couldn&apos;t load this vendor: {(vendor.error ?? menu.error).message}</p>
  } else {
    const categories = groupByCategory(menu.data)

    content = (
      <>
        <h1>{vendor.data.name}</h1>
        <p>{vendor.data.description}</p>

        {categories.length === 0 && <p>This vendor has no items available right now.</p>}

        {categories.map((category) => (
          <section key={category.name}>
            <h2>{category.name}</h2>
            <ul>
              {category.items.map((item) => (
                <li key={item.id}>
                  <strong>{item.name}</strong> {formatPrice(item.price)}{' '}
                  <button onClick={() => handleAdd(item)} aria-label={`Add ${item.name}`}>Add</button>
                  {item.description && <p>{item.description}</p>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </>
    )
  }

  return (
    <div>
      <Header profile={profile} />
      <Link to="/customer">Back to vendors</Link> <CartLink />
      {content}
    </div>
  )
}
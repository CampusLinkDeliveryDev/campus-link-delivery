import { Link } from 'react-router-dom'
import Header from '../components/Header'
import { useApi } from '../hooks/useApi'
import { formatPrice } from '../lib/format'
import { STATUS_LABELS, formatClock } from '../lib/orders'

export default function MyOrdersPage({ profile }) {
  const { data: orders, error, loading } = useApi('/api/orders/mine')

  let content
  if (loading) {
    content = <p>Loading your orders...</p>
  } else if (error) {
    content = <p>Couldn&apos;t load your orders: {error.message}</p>
  } else if (orders.length === 0) {
    content = <p>You haven&apos;t placed any orders yet.</p>
  } else {
    content = (
      <ul>
        {orders.map((order) => (
          <li key={order.order_number}>
            <Link to={`/customer/orders/${order.order_number}`}>{order.vendor_name}</Link>{' '}
            {STATUS_LABELS[order.status]} · {formatPrice(order.total)} · {formatClock(order.created_at)}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div>
      <Header profile={profile} />
      <Link to="/customer">Back to vendors</Link>
      <h1>My orders</h1>
      {content}
    </div>
  )
}
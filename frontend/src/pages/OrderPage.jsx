import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from '../components/Header'
import { useApi } from '../hooks/useApi'
import { apiFetch } from '../lib/api'
import { formatPrice } from '../lib/format'
import { STATUS_LABELS, canCancel, formatClock, isFinished, trackingSteps } from '../lib/orders'

// Live tracking: reloads the order every 5 seconds until it is delivered or cancelled
export default function OrderPage({ profile }) {
  const { orderNumber } = useParams()
  const { data: order, error, loading, reload } = useApi(`/api/orders/${orderNumber}`, {
    refreshMs: 5000,
    stopWhen: isFinished,
  })
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')

  async function handleCancel(e) {
    e.preventDefault()
    setMessage('')
    try {
      await apiFetch(`/api/orders/${orderNumber}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: reason.trim() || null }),
      })
      reload()
    } catch (err) {
      // 409: the courier picked it up between our last refresh and the click
      setMessage(err.status === 409 ? 'Too late to cancel: the order has been picked up.' : err.message)
      reload()
    }
  }

  let content
  if (loading) {
    content = <p>Loading your order...</p>
  } else if (error) {
    content = <p>Couldn&apos;t load this order: {error.message}</p>
  } else {
    content = (
      <>
        <h1>{STATUS_LABELS[order.status]}</h1>
        {!isFinished(order) && <p>Estimated delivery about {order.estimated_minutes} minutes after ordering.</p>}
        {order.status === 'cancelled' && order.cancel_reason && <p>Reason: {order.cancel_reason}</p>}

        <ol>
          {trackingSteps(order).map((step) => (
            <li key={step.key}>
              {step.at ? '✓' : '○'} {step.label}
              {step.at && ` · ${formatClock(step.at)}`}
            </li>
          ))}
        </ol>

        <p>
          {order.vendor_name} to {order.deliver_to}, {order.delivery_room}
        </p>

        <ul>
          {order.items.map((item) => (
            <li key={item.name}>
              {item.quantity} × {item.name} {formatPrice(item.line_total)}
            </li>
          ))}
        </ul>
        <p>Total: {formatPrice(order.total)}</p>

        {canCancel(order.status) && (
          <form onSubmit={handleCancel}>
            <input
              type="text"
              placeholder="Reason (optional)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={300}
            />
            <button type="submit">Cancel order</button>
          </form>
        )}

        {message && <p>{message}</p>}
      </>
    )
  }

  return (
    <div>
      <Header profile={profile} />
      <Link to="/customer/orders">Back to my orders</Link>
      {content}
    </div>
  )
}
import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart'

export default function CartLink() {
  const { count } = useCart()
  return <Link to="/customer/cart">Cart ({count})</Link>
}
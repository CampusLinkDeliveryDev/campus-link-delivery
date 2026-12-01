import CartLink from '../components/CartLink'
import Header from '../components/Header'
import VendorList from '../components/VendorList'
import { Link } from 'react-router-dom'

export default function CustomerDashboard({ profile }) {
  return (
    <div>
      <Header profile={profile} />
      <h1>Customer dashboard</h1>
      <CartLink /> <Link to="/customer/orders">My orders</Link>
      <h2>Vendors</h2>
      <VendorList />
    </div>
  )
}
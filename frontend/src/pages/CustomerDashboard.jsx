import CartLink from '../components/CartLink'
import Header from '../components/Header'
import VendorList from '../components/VendorList'

export default function CustomerDashboard({ profile }) {
  return (
    <div>
      <Header profile={profile} />
      <h1>Customer dashboard</h1>
      <CartLink />
      <h2>Vendors</h2>
      <VendorList />
    </div>
  )
}
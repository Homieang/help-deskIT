import { Link } from 'react-router-dom'
import './Brand.css'

function Brand({ to = '/' }) {
  return (
    <Link className="brand" to={to} aria-label="FixDesk home">
      <img className="brand-logo" src="/fixdesk_logo.png" alt="" />
    </Link>
  )
}

export default Brand

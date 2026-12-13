import { Link } from 'react-router-dom'
import './Brand.css'

function Brand({ to = '/' }) {
  return (
    <Link className="brand" to={to} aria-label="Helpdesk home">
      <span className="brand-mark" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </span>
      <span className="brand-name">helpdesk<span>it</span></span>
    </Link>
  )
}

export default Brand

import { Link } from 'react-router-dom'
import './Brand.css'

function Brand({
  to = '/',
  ariaLabel = 'FixDesk home',
  className = 'brand',
  src = `${import.meta.env.BASE_URL}fixdesk_logo.png`,
  logoOnly = false,
}) {
  return (
    <Link className={className} to={to} aria-label={ariaLabel}>
      <img
        className={`brand-logo${logoOnly ? ' brand-logo-mark' : ''}`}
        src={src}
        alt=""
      />
    </Link>
  )
}

export default Brand

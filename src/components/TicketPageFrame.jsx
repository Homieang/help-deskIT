import { Link } from 'react-router-dom'
import Brand from './Brand.jsx'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import { translate } from '../i18n/translations.js'

function TicketPageFrame({
  title,
  subtitle,
  user,
  action,
  children,
  language = 'en',
  onLanguageChange,
}) {
  const role = translate(language, user.role)

  return (
    <main className="tickets-page" dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language}>
      <header className="tickets-page-header">
        <div className="tickets-page-topbar">
          <Brand to="/dashboard" />
          <nav aria-label="Main navigation" className="tickets-page-nav">
            <Link to="/dashboard">{translate(language, 'tickets.dashboard')}</Link>
            <Link to="/tickets">{translate(language, 'tickets.pageTitle')}</Link>
            {user.role === 'admin' && (
              <Link to="/departments">{translate(language, 'dashboard.departmentsLink')}</Link>
            )}
          </nav>
          <LanguageSwitcher language={language} onChange={onLanguageChange} />
          <div className="tickets-page-user">
            <span className="ticket-avatar">
              {(user.name?.[0] || user.email?.[0] || 'U').toUpperCase()}
            </span>
            <span>
              <strong>{user.name || user.email}</strong>
              <small>{role}</small>
            </span>
          </div>
        </div>
        <div className="tickets-page-title-row">
          <div>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </div>
      </header>
      {children}
    </main>
  )
}

export default TicketPageFrame

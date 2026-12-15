import { useDashboardSettings } from '../contexts/DashboardSettingsContext.jsx'

function TicketPageFrame({
  title,
  subtitle,
  action,
  children,
}) {
  const { language } = useDashboardSettings()

  return (
    <section className="tickets-page" dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language}>
      <header className="tickets-page-header">
        <div className="tickets-page-title-row">
          <div>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </div>
      </header>
      {children}
    </section>
  )
}

export default TicketPageFrame

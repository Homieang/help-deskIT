import { useCallback, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Brand from '../components/Brand.jsx'
import DashboardCharts from '../components/DashboardCharts.jsx'
import KpiCard from '../components/KpiCard.jsx'
import LanguageSwitcher from '../components/LanguageSwitcher.jsx'
import { getAll, resetData } from '../services/helpdeskStorage.js'
import {
  getLanguagePreference,
  saveLanguagePreference,
  translate,
} from '../i18n/translations.js'
import './Dashboard.css'

const periods = ['day', 'week', 'month', 'year']
const statuses = ['open', 'in_progress', 'resolved', 'closed']
const priorities = ['urgent', 'high', 'medium', 'low']

function loadDashboardData() {
  try {
    return {
      tickets: getAll('tickets'),
      users: getAll('users'),
      categories: getAll('categories'),
      departments: getAll('departments'),
      equipment: getAll('equipment'),
      error: '',
    }
  } catch (error) {
    return {
      tickets: [],
      users: [],
      categories: [],
      departments: [],
      equipment: [],
      error: error.message,
    }
  }
}

function readSignedInAccount() {
  try {
    const savedAccount =
      window.localStorage.getItem('helpdesk-it-auth') ||
      window.sessionStorage.getItem('helpdesk-it-auth')
    return savedAccount ? JSON.parse(savedAccount) : null
  } catch {
    return null
  }
}

function getPeriodStart(period) {
  const start = new Date()
  start.setHours(0, 0, 0, 0)

  if (period === 'week') {
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
  } else if (period === 'month') {
    start.setDate(1)
  } else if (period === 'year') {
    start.setMonth(0, 1)
  }

  return start
}

function Dashboard() {
  const navigate = useNavigate()
  const [language, setLanguage] = useState(getLanguagePreference)
  const [period, setPeriod] = useState('year')
  const [category, setCategory] = useState('all')
  const [data, setData] = useState(loadDashboardData)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [signedInAccount] = useState(readSignedInAccount)
  const { tickets, users, categories, departments, equipment, error: loadError } = data
  const direction = language === 'ar' ? 'rtl' : 'ltr'
  function changeLanguage(nextLanguage) {
    saveLanguagePreference(nextLanguage)
    setLanguage(nextLanguage)
  }
  const t = useCallback(
    (key) => translate(language, `dashboard.${key}`),
    [language],
  )

  const filteredTickets = useMemo(() => {
    const start = getPeriodStart(period)
    const end = new Date()

    return tickets.filter((ticket) => {
      const createdAt = new Date(ticket.createdAt)
      const matchesPeriod =
        !Number.isNaN(createdAt.getTime()) && createdAt >= start && createdAt <= end
      const matchesCategory = category === 'all' || ticket.category === category
      return matchesPeriod && matchesCategory
    })
  }, [tickets, period, category])

  const stats = useMemo(() => {
    const completedTickets = filteredTickets.filter(
      (ticket) => ticket.resolvedAt && ticket.createdAt,
    )
    const resolutionHours = completedTickets
      .map((ticket) => {
        const createdAt = new Date(ticket.createdAt).getTime()
        const resolvedAt = new Date(ticket.resolvedAt).getTime()
        return (resolvedAt - createdAt) / (1000 * 60 * 60)
      })
      .filter((hours) => Number.isFinite(hours) && hours >= 0)
    const totalResolutionHours = resolutionHours.reduce(
      (total, hours) => total + hours,
      0,
    )

    return {
      totalTickets: filteredTickets.length,
      openTickets: filteredTickets.filter((ticket) => ticket.status === 'open').length,
      resolvedTickets: filteredTickets.filter((ticket) =>
        ['resolved', 'closed'].includes(ticket.status),
      ).length,
      averageResolution:
        resolutionHours.length > 0
          ? totalResolutionHours / resolutionHours.length
          : null,
      totalUsers: users.length,
      totalEquipment: equipment.length,
      urgentTickets: filteredTickets.filter(
        (ticket) => ticket.priority === 'urgent',
      ).length,
    }
  }, [filteredTickets, users, equipment])

  const chartData = useMemo(() => {
    const countBy = (items, getKey) =>
      items.reduce((counts, item) => {
        const key = getKey(item)
        if (key) counts[key] = (counts[key] || 0) + 1
        return counts
      }, {})

    const statusCounts = countBy(filteredTickets, (ticket) => ticket.status)
    const priorityCounts = countBy(filteredTickets, (ticket) => ticket.priority)
    const categoryCounts = countBy(filteredTickets, (ticket) => ticket.category)
    const departmentCounts = countBy(filteredTickets, (ticket) => ticket.department)
    const currentYear = new Date().getFullYear()
    const monthlyCounts = filteredTickets.reduce((counts, ticket) => {
      const createdAt = new Date(ticket.createdAt)
      if (createdAt.getFullYear() === currentYear) {
        const month = createdAt.getMonth()
        counts[month] = (counts[month] || 0) + 1
      }
      return counts
    }, {})
    const monthFormatter = new Intl.DateTimeFormat(language, { month: 'short' })

    return {
      status: {
        labels: statuses.map((status) => t(`status.${status}`)),
        values: statuses.map((status) => statusCounts[status] || 0),
      },
      priority: {
        labels: priorities.map((priority) => t(`priority.${priority}`)),
        values: priorities.map((priority) => priorityCounts[priority] || 0),
      },
      category: {
        labels: categories.map((item) =>
          t(`categories.${item.id.replace('category-', '')}`),
        ),
        values: categories.map((item) => categoryCounts[item.id] || 0),
      },
      monthly: {
        labels: Array.from({ length: 12 }, (_, month) =>
          monthFormatter.format(new Date(currentYear, month, 1)),
        ),
        values: Array.from({ length: 12 }, (_, month) => monthlyCounts[month] || 0),
      },
      department: {
        labels: departments.map((item) => item.name),
        values: departments.map((item) => departmentCounts[item.id] || 0),
      },
    }
  }, [filteredTickets, categories, departments, language, t])

  const recentTickets = useMemo(
    () =>
      [...filteredTickets]
        .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt))
        .slice(0, 5),
    [filteredTickets],
  )

  function handleSignOut() {
    try {
      window.localStorage.removeItem('helpdesk-it-auth')
      window.sessionStorage.removeItem('helpdesk-it-auth')
      navigate('/login')
    } catch (error) {
      setActionError(error.message)
    }
  }

  function handleResetData() {
    if (!window.confirm(t('confirmReset'))) return

    try {
      resetData()
      const refreshedData = loadDashboardData()
      setData(refreshedData)
      setPeriod('year')
      setCategory('all')
      setActionError(refreshedData.error)
      setNotice(refreshedData.error ? '' : t('resetComplete'))
    } catch (error) {
      setActionError(error.message)
      setNotice('')
    }
  }

  const cards = [
    { id: 'dashboard-tickets', icon: '#', label: t('stats.tickets'), value: stats.totalTickets, tone: 'violet' },
    { icon: '◷', label: t('stats.open'), value: stats.openTickets, tone: 'blue' },
    { icon: '✓', label: t('stats.resolved'), value: stats.resolvedTickets, tone: 'green' },
    {
      icon: '↗',
      label: t('stats.resolutionTime'),
      value:
        stats.averageResolution === null
          ? '—'
          : `${stats.averageResolution.toFixed(1)} ${t('hours')}`,
      tone: 'amber',
    },
    { id: 'dashboard-users', icon: '♙', label: t('stats.users'), value: stats.totalUsers, tone: 'blue' },
    { id: 'dashboard-equipment', icon: '▣', label: t('stats.equipment'), value: stats.totalEquipment, tone: 'violet' },
    { icon: '!', label: t('stats.urgent'), value: stats.urgentTickets, tone: 'red' },
  ]

  const categoryNames = Object.fromEntries(
    categories.map((item) => [
      item.id,
      t(`categories.${item.id.replace('category-', '')}`),
    ]),
  )
  const userNames = Object.fromEntries(users.map((user) => [user.id, user.name]))
  const signedInUser = users.find(
    (user) =>
      user.id === signedInAccount?.userId ||
      user.email === signedInAccount?.email,
  )
  const profileDepartment = departments.find(
    (department) => department.id === signedInUser?.departmentId,
  )
  const profileName = signedInAccount?.email?.split('@')[0] || t('guest')
  const profileRole = signedInAccount?.role
    ? translate(language, signedInAccount.role)
    : t('guest')

  return (
    <main className="dashboard-layout" dir={direction} lang={language}>
      <aside className="dashboard-sidebar">
        <Brand to="/dashboard" />
        <nav className="sidebar-nav" aria-label={t('title')}>
          <div className="sidebar-menu-group">
            <span className="sidebar-section-label">{t('navSection')}</span>
            <Link
              className="sidebar-link sidebar-link-active"
              to="/dashboard#dashboard-top"
            >
              <span className="sidebar-link-icon" aria-hidden="true">▦</span>
              <span>{t('dashboardLink')}</span>
            </Link>
            <Link className="sidebar-link" to="/tickets">
              <span className="sidebar-link-icon" aria-hidden="true">◷</span>
              <span>{t('ticketsLink')}</span>
            </Link>
          </div>
          <div className="sidebar-menu-group">
            <span className="sidebar-section-label">{t('management')}</span>
            <a className="sidebar-link" href="#dashboard-users">
              <span className="sidebar-link-icon" aria-hidden="true">♙</span>
              <span>{t('usersLink')}</span>
            </a>
            {signedInAccount?.role === 'admin' && (
              <Link className="sidebar-link" to="/departments">
                <span className="sidebar-link-icon" aria-hidden="true">⌂</span>
                <span>{t('departmentsLink')}</span>
              </Link>
            )}
            <a className="sidebar-link" href="#dashboard-categories">
              <span className="sidebar-link-icon" aria-hidden="true">◇</span>
              <span>{t('categoriesLink')}</span>
            </a>
            <a className="sidebar-link" href="#dashboard-equipment">
              <span className="sidebar-link-icon" aria-hidden="true">▣</span>
              <span>{t('equipmentLink')}</span>
            </a>
          </div>
          <div className="sidebar-menu-group">
            <span className="sidebar-section-label">{t('settings')}</span>
            <button
              className="sidebar-link sidebar-action"
              onClick={handleResetData}
              type="button"
            >
              <span className="sidebar-link-icon" aria-hidden="true">↻</span>
              <span>{t('resetData')}</span>
            </button>
            <button
              aria-haspopup="dialog"
              className="sidebar-link sidebar-action"
              onClick={() => setProfileOpen(true)}
              type="button"
            >
              <span className="sidebar-link-icon" aria-hidden="true">◉</span>
              <span>{t('profile')}</span>
            </button>
          </div>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <span className="user-avatar">
              {(signedInAccount?.email?.[0] || 'G').toUpperCase()}
            </span>
            <span className="sidebar-user-copy">
              <strong>{signedInAccount?.email || t('guest')}</strong>
              <small>{profileRole}</small>
            </span>
          </div>
          <button className="sidebar-signout" onClick={handleSignOut} type="button">
            <span aria-hidden="true">↪</span>
            {t('signOut')}
          </button>
        </div>
      </aside>

      <div className="dashboard-main" id="dashboard-top">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-greeting">{t('greeting')}, {profileName}</p>
            <h1>{t('title')}</h1>
            <p className="dashboard-subtitle">{t('subtitle')}</p>
          </div>
          <LanguageSwitcher
            language={language}
            onChange={changeLanguage}
          />
        </header>

        <section className="dashboard-filters" aria-label={t('title')}>
          <label>
            <span>{t('periodLabel')}</span>
            <select
              onChange={(event) => setPeriod(event.target.value)}
              value={period}
            >
              {periods.map((option) => (
                <option key={option} value={option}>
                  {t(`periods.${option}`)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>{t('categoryLabel')}</span>
            <select
              onChange={(event) => setCategory(event.target.value)}
              value={category}
            >
              <option value="all">{t('allCategories')}</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {categoryNames[item.id]}
                </option>
              ))}
            </select>
          </label>
        </section>

        {(loadError || actionError) && (
          <p className="dashboard-error" role="alert">
            {t('loadingError')} {loadError || actionError}
          </p>
        )}
        {notice && (
          <p className="dashboard-notice" role="status">
            {notice}
          </p>
        )}

        <section className="kpi-grid" aria-label={t('title')}>
          {cards.map((card) => (
            <KpiCard key={card.label} {...card} />
          ))}
        </section>

        <DashboardCharts
          charts={chartData}
          rtl={direction === 'rtl'}
          sectionIds={{
            categories: 'dashboard-categories',
            departments: 'dashboard-departments',
          }}
          titles={{
            status: t('charts.status'),
            priority: t('charts.priority'),
            category: t('charts.category'),
            monthly: t('charts.monthly'),
            department: t('charts.department'),
          }}
        />

        <section className="recent-tickets-card" id="recent-tickets">
          <div className="recent-tickets-heading">
            <h2>{t('recentTickets')}</h2>
            <span>{filteredTickets.length}</span>
          </div>
          {recentTickets.length === 0 ? (
            <div className="empty-tickets">
              <span aria-hidden="true">⌕</span>
              <p>{t('noTickets')}</p>
            </div>
          ) : (
            <div className="tickets-table-wrap">
              <table className="tickets-table">
                <thead>
                  <tr>
                    <th>{t('ticket')}</th>
                    <th>{t('requester')}</th>
                    <th>{t('category')}</th>
                    <th>{t('priorityLabel')}</th>
                    <th>{t('statusLabel')}</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTickets.map((ticket) => (
                    <tr key={ticket.id}>
                      <td>
                        <strong>{ticket.title}</strong>
                        <small>{ticket.id}</small>
                      </td>
                      <td>{userNames[ticket.createdBy] || '—'}</td>
                      <td>{categoryNames[ticket.category] || '—'}</td>
                      <td>
                        <span className={`priority-pill priority-${ticket.priority}`}>
                          {t(`priority.${ticket.priority}`)}
                        </span>
                      </td>
                      <td>
                        <span className={`status-pill status-${ticket.status}`}>
                          {t(`status.${ticket.status}`)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
      {profileOpen && (
        <div className="profile-overlay">
          <section
            aria-labelledby="profile-dialog-title"
            aria-modal="true"
            className="profile-dialog"
            role="dialog"
          >
            <button
              aria-label={t('close')}
              className="profile-close"
              onClick={() => setProfileOpen(false)}
              type="button"
            >
              ×
            </button>
            <span className="profile-dialog-avatar">
              {(signedInAccount?.email?.[0] || 'G').toUpperCase()}
            </span>
            <h2 id="profile-dialog-title">{t('profileTitle')}</h2>
            <p className="profile-name">{profileName}</p>
            <dl className="profile-details">
              <div>
                <dt>{t('emailLabel')}</dt>
                <dd>{signedInAccount?.email || t('guest')}</dd>
              </div>
              <div>
                <dt>{t('roleLabel')}</dt>
                <dd>{profileRole}</dd>
              </div>
              {profileDepartment && (
                <div>
                  <dt>{translate(language, 'departments.profileDepartment')}</dt>
                  <dd>{profileDepartment.name}</dd>
                </div>
              )}
            </dl>
          </section>
        </div>
      )}
    </main>
  )
}

export default Dashboard

import { useCallback, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Brand from '../components/Brand.jsx'
import DashboardCharts from '../components/DashboardCharts.jsx'
import KpiCard from '../components/KpiCard.jsx'
import LanguageSwitcher from '../components/LanguageSwitcher.jsx'
import { getAll } from '../services/helpdeskStorage.js'
import { translate } from '../i18n/translations.js'
import './Dashboard.css'

const periods = ['day', 'week', 'month', 'year']
const statuses = ['open', 'in_progress', 'resolved', 'closed']
const priorities = ['urgent', 'high', 'normal', 'low']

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
  const [language, setLanguage] = useState('en')
  const [period, setPeriod] = useState('year')
  const [category, setCategory] = useState('all')
  const [data] = useState(loadDashboardData)
  const [actionError, setActionError] = useState('')
  const { tickets, users, categories, departments, equipment, error: loadError } = data
  const direction = language === 'ar' ? 'rtl' : 'ltr'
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
      const matchesCategory = category === 'all' || ticket.categoryId === category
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
    const categoryCounts = countBy(filteredTickets, (ticket) => ticket.categoryId)
    const departmentCounts = countBy(filteredTickets, (ticket) => ticket.departmentId)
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
        labels: departments.map((item) =>
          t(`departments.${item.id.replace('department-', '')}`),
        ),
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

  const cards = [
    { icon: '#', label: t('stats.tickets'), value: stats.totalTickets, tone: 'violet' },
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
    { icon: '♙', label: t('stats.users'), value: stats.totalUsers, tone: 'blue' },
    { icon: '▣', label: t('stats.equipment'), value: stats.totalEquipment, tone: 'violet' },
    { icon: '!', label: t('stats.urgent'), value: stats.urgentTickets, tone: 'red' },
  ]

  const categoryNames = Object.fromEntries(
    categories.map((item) => [
      item.id,
      t(`categories.${item.id.replace('category-', '')}`),
    ]),
  )
  const userNames = Object.fromEntries(users.map((user) => [user.id, user.name]))

  return (
    <main className="dashboard-layout" dir={direction} lang={language}>
      <aside className="dashboard-sidebar">
        <Brand to="/dashboard" />
        <span className="sidebar-section-label">{t('navSection')}</span>
        <nav className="sidebar-nav" aria-label={t('navSection')}>
          <Link className="sidebar-link sidebar-link-active" to="/dashboard">
            <span className="sidebar-link-icon" aria-hidden="true">▦</span>
            <span>{t('dashboardLink')}</span>
          </Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <span className="user-avatar">A</span>
            <span className="sidebar-user-copy">
              <strong>Alex Morgan</strong>
              <small>{translate(language, 'admin')}</small>
            </span>
          </div>
          <button className="sidebar-signout" onClick={handleSignOut} type="button">
            <span aria-hidden="true">↪</span>
            {t('signOut')}
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-greeting">{t('greeting')}, Alex</p>
            <h1>{t('title')}</h1>
            <p className="dashboard-subtitle">{t('subtitle')}</p>
          </div>
          <LanguageSwitcher
            language={language}
            onChange={setLanguage}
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

        <section className="kpi-grid" aria-label={t('title')}>
          {cards.map((card) => (
            <KpiCard key={card.label} {...card} />
          ))}
        </section>

        <DashboardCharts
          charts={chartData}
          rtl={direction === 'rtl'}
          titles={{
            status: t('charts.status'),
            priority: t('charts.priority'),
            category: t('charts.category'),
            monthly: t('charts.monthly'),
            department: t('charts.department'),
          }}
        />

        <section className="recent-tickets-card">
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
                        <strong>{ticket.subject}</strong>
                        <small>{ticket.id}</small>
                      </td>
                      <td>{userNames[ticket.requesterId] || '—'}</td>
                      <td>{categoryNames[ticket.categoryId] || '—'}</td>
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
    </main>
  )
}

export default Dashboard

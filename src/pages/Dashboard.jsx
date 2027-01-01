import { useCallback, useMemo, useState } from 'react'
import DashboardCharts from '../components/DashboardCharts.jsx'
import KpiCard from '../components/KpiCard.jsx'
import { useDashboardSettings } from '../contexts/DashboardSettingsContext.jsx'
import { getAll } from '../services/helpdeskStorage.js'
import { getCurrentUser } from '../services/sessionService.js'
import { getTickets } from '../services/ticketService.js'
import { translate } from '../i18n/translations.js'

const periods = ['day', 'week', 'month', 'year']
const statuses = ['open', 'in_progress', 'resolved', 'closed']
const priorities = ['urgent', 'high', 'medium', 'low']
function loadDashboardData() {
  try {
    return {
      tickets: getTickets(),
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
    start.setFullYear(start.getFullYear() - 1)
  }

  return start
}

function Dashboard() {
  const { language, theme } = useDashboardSettings()
  const isAdmin = getCurrentUser()?.role === 'admin'
  const [period, setPeriod] = useState('year')
  const [category, setCategory] = useState('all')
  const [data] = useState(loadDashboardData)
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
    const now = new Date()
    const currentYear = now.getFullYear()
    const currentMonth = now.getMonth()
    const months = Array.from({ length: 12 }, (_, index) =>
      new Date(currentYear, currentMonth - 11 + index, 1),
    )
    const monthKey = (date) => `${date.getFullYear()}-${date.getMonth()}`
    const monthlyCounts = filteredTickets.reduce((counts, ticket) => {
      const createdAt = new Date(ticket.createdAt)
      const key = monthKey(createdAt)
      counts[key] = (counts[key] || 0) + 1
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
        labels: categories.map((item) => {
          const key = `categories.${item.id.replace('category-', '')}`
          const label = t(key)
          return label === key ? item.name : label
        }),
        values: categories.map((item) => categoryCounts[item.id] || 0),
      },
      monthly: {
        labels: months.map((month) => monthFormatter.format(month)),
        values: months.map((month) => monthlyCounts[monthKey(month)] || 0),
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
    ...(isAdmin
      ? [
          { id: 'dashboard-users', icon: '♙', label: t('stats.users'), value: stats.totalUsers, tone: 'blue' },
          { id: 'dashboard-equipment', icon: '▣', label: t('stats.equipment'), value: stats.totalEquipment, tone: 'violet' },
        ]
      : []),
    { icon: '!', label: t('stats.urgent'), value: stats.urgentTickets, tone: 'red' },
  ]

  const categoryNames = Object.fromEntries(
    categories.map((item) => {
      const key = `categories.${item.id.replace('category-', '')}`
      const label = t(key)
      return [item.id, label === key ? item.name : label]
    }),
  )
  const userNames = Object.fromEntries(users.map((user) => [user.id, user.name]))
  return (
    <div className="dashboard-home" id="dashboard-top">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-greeting">{t('greeting')}</p>
          <h1>{t('title')}</h1>
          <p className="dashboard-subtitle">{t('subtitle')}</p>
        </div>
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

        {loadError && (
          <p className="dashboard-error" role="alert">
            {t('loadingError')} {loadError}
          </p>
        )}

        <section className="kpi-grid" aria-label={t('title')}>
          {cards.map((card) => (
            <KpiCard key={card.label} {...card} />
          ))}
        </section>

        <DashboardCharts
          charts={chartData}
          dark={theme === 'dark'}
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
                    {isAdmin && <th>{t('requester')}</th>}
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
                      {isAdmin && <td>{userNames[ticket.createdBy] || '—'}</td>}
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
  )
}

export default Dashboard

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import TicketPageFrame from '../components/TicketPageFrame.jsx'
import { getAll } from '../services/helpdeskStorage.js'
import { deleteTicket, getTickets } from '../services/ticketService.js'
import { getCurrentUser } from '../services/sessionService.js'
import {
  getLanguagePreference,
  saveLanguagePreference,
  translate,
} from '../i18n/translations.js'
import './Tickets.css'

const ticketStatuses = ['open', 'in_progress', 'resolved', 'closed']
const ticketPriorities = ['low', 'medium', 'high', 'urgent']
const pageSizes = [10, 25, 50]

function formatDate(value, language) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString(language)
}

function escapeCsv(value) {
  const text = String(value ?? '').replace(/^[=+\-@]/, "'$&")
  return `"${text.replace(/"/g, '""')}"`
}

function isOverdue(ticket) {
  const ageInDays =
    (Date.now() - new Date(ticket.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  return ticket.status === 'open' && ageInDays > 3
}

function Tickets() {
  const [user] = useState(getCurrentUser)
  const [language, setLanguage] = useState(getLanguagePreference)
  const isAdmin = user.role === 'admin'
  const [scope, setScope] = useState('all')
  const [tickets, setTickets] = useState(() => getTickets('all'))
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [assigneeFilter, setAssigneeFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [ticketToDelete, setTicketToDelete] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const t = (key) => translate(language, `tickets.${key}`)

  function changeLanguage(nextLanguage) {
    saveLanguagePreference(nextLanguage)
    setLanguage(nextLanguage)
  }
  const users = useMemo(() => getAll('users'), [])
  const categories = useMemo(() => getAll('categories'), [])
  const departments = useMemo(() => getAll('departments'), [])
  const userNames = Object.fromEntries(users.map((item) => [item.id, item.name]))
  const categoryNames = Object.fromEntries(
    categories.map((item) => [item.id, item.name]),
  )
  const filteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = tickets.filter((ticket) => {
      const matchesSearch =
        !query ||
        [ticket.id, ticket.title, ticket.description]
          .some((value) => value?.toLowerCase().includes(query))
      return (
        matchesSearch &&
        (statusFilter === 'all' || ticket.status === statusFilter) &&
        (priorityFilter === 'all' || ticket.priority === priorityFilter) &&
        (categoryFilter === 'all' || ticket.category === categoryFilter) &&
        (departmentFilter === 'all' || ticket.department === departmentFilter) &&
        (assigneeFilter === 'all' || ticket.assignedTo === assigneeFilter)
      )
    })

    return filtered.sort((first, second) => {
      if (sortBy === 'title') return first.title.localeCompare(second.title)
      const difference =
        new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()
      return sortBy === 'oldest' ? -difference : difference
    })
  }, [
    tickets,
    search,
    statusFilter,
    priorityFilter,
    categoryFilter,
    departmentFilter,
    assigneeFilter,
    sortBy,
  ])

  const pageCount = Math.max(1, Math.ceil(filteredTickets.length / pageSize))
  const visibleTickets = filteredTickets.slice((page - 1) * pageSize, page * pageSize)

  function resetPage(setter, value) {
    setter(value)
    setPage(1)
    setNotice('')
  }

  function changeScope(nextScope) {
    setTickets(getTickets(nextScope))
    resetPage(setScope, nextScope)
  }

  function exportCsv() {
    const headings = isAdmin
      ? ['ticket', 'title', 'requester', 'assignedTo', 'category', 'priority', 'status', 'date']
      : ['ticket', 'title', 'category', 'priority', 'status', 'date']
    const translatedHeadings = headings.map((heading) => t(heading))
    const rows = filteredTickets.map((ticket) => {
      const common = [
        ticket.id,
        ticket.title,
        userNames[ticket.createdBy] || '',
      ]
      const adminFields = [
        userNames[ticket.assignedTo] || '',
        categoryNames[ticket.category] || '',
        ticket.priority,
        ticket.status,
        ticket.createdAt,
      ]
      const employeeFields = [
        categoryNames[ticket.category] || '',
        ticket.priority,
        ticket.status,
        ticket.createdAt,
      ]
      return (isAdmin ? [...common, ...adminFields] : [...common.slice(0, 2), ...employeeFields])
        .map(escapeCsv)
        .join(',')
    })
    const csv = [translatedHeadings.map(escapeCsv).join(','), ...rows].join('\r\n')
    const file = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'helpdesk-tickets.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  function confirmDelete() {
    try {
      deleteTicket(ticketToDelete.id)
      setTicketToDelete(null)
      setTickets((current) =>
        current.filter((ticket) => ticket.id !== ticketToDelete.id),
      )
      setNotice(t('deleted'))
      setError('')
    } catch (deleteError) {
      setError(deleteError.message)
      setTicketToDelete(null)
    }
  }

  return (
    <TicketPageFrame
      action={
        <Link className="ticket-primary-button" to="/tickets/new">
          <span aria-hidden="true">+</span>
          {t('newTicket')}
        </Link>
      }
      subtitle={t('subtitle')}
      title={t('pageTitle')}
      user={user}
      language={language}
      onLanguageChange={changeLanguage}
    >
      <section className="ticket-workspace">
        {isAdmin && (
          <div className="ticket-scope-tabs" role="tablist" aria-label="Ticket scope">
            <button
              aria-selected={scope === 'all'}
              className={scope === 'all' ? 'scope-tab-active' : ''}
              onClick={() => changeScope('all')}
              role="tab"
              type="button"
            >
              {t('allTickets')}
            </button>
            <button
              aria-selected={scope === 'mine'}
              className={scope === 'mine' ? 'scope-tab-active' : ''}
              onClick={() => changeScope('mine')}
              role="tab"
              type="button"
            >
              {t('myTickets')}
            </button>
          </div>
        )}

        <div className="ticket-toolbar">
          <label className="ticket-search">
            <span className="visually-hidden">{t('search')}</span>
            <span aria-hidden="true">⌕</span>
            <input
              onChange={(event) => resetPage(setSearch, event.target.value)}
              placeholder={t('searchPlaceholder')}
              type="search"
              value={search}
            />
          </label>
          <label className="ticket-select">
            <span className="visually-hidden">{t('statusFilter')}</span>
            <select
              onChange={(event) => resetPage(setStatusFilter, event.target.value)}
              value={statusFilter}
            >
              <option value="all">{t('allStatuses')}</option>
              {ticketStatuses.map((status) => (
                <option key={status} value={status}>
                  {translate(language, `dashboard.status.${status}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="ticket-select">
            <span className="visually-hidden">{t('categoryFilter')}</span>
            <select
              onChange={(event) => resetPage(setCategoryFilter, event.target.value)}
              value={categoryFilter}
            >
              <option value="all">{t('allCategories')}</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </label>
          {isAdmin && (
            <>
              <label className="ticket-select">
                <span className="visually-hidden">{t('priorityFilter')}</span>
                <select
                  onChange={(event) => resetPage(setPriorityFilter, event.target.value)}
                  value={priorityFilter}
                >
                  <option value="all">{t('allPriorities')}</option>
                  {ticketPriorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {translate(language, `dashboard.priority.${priority}`)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="ticket-select">
                <span className="visually-hidden">{t('departmentFilter')}</span>
                <select
                  onChange={(event) => resetPage(setDepartmentFilter, event.target.value)}
                  value={departmentFilter}
                >
                  <option value="all">{t('allDepartments')}</option>
                  {departments.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </label>
              <label className="ticket-select">
                <span className="visually-hidden">{t('assigneeFilter')}</span>
                <select
                  onChange={(event) => resetPage(setAssigneeFilter, event.target.value)}
                  value={assigneeFilter}
                >
                  <option value="all">{t('allAssignees')}</option>
                  {users.filter((item) => ['admin', 'agent'].includes(item.role)).map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </label>
            </>
          )}
        </div>

        <div className="ticket-table-tools">
          <label>
            <span>{t('sortBy')}</span>
            <select onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
              <option value="newest">{t('newest')}</option>
              <option value="oldest">{t('oldest')}</option>
              <option value="title">{t('titleAscending')}</option>
            </select>
          </label>
          <label>
            <span>{t('pageSize')}</span>
            <select
              onChange={(event) => {
                setPageSize(Number(event.target.value))
                setPage(1)
              }}
              value={pageSize}
            >
              {pageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
          <button className="ticket-secondary-button" onClick={exportCsv} type="button">
            <span aria-hidden="true">⇩</span>
            {t('exportCsv')}
          </button>
        </div>

        {(notice || error) && (
          <p className={error ? 'ticket-alert ticket-alert-error' : 'ticket-alert'} role={error ? 'alert' : 'status'}>
            {error || notice}
          </p>
        )}

        <div className="ticket-table-wrap">
          <table className="ticket-table">
            <thead>
              <tr>
                <th>{t('ticket')}</th>
                {isAdmin && <th>{t('requester')}</th>}
                {isAdmin && <th>{t('assignedTo')}</th>}
                <th>{t('category')}</th>
                <th>{t('priority')}</th>
                <th>{t('status')}</th>
                <th>{t('date')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {visibleTickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td className="ticket-title-cell">
                    <strong>{ticket.title}</strong>
                    <small>{ticket.id}</small>
                    {isOverdue(ticket) && <span className="overdue-badge">{t('overdue')}</span>}
                  </td>
                  {isAdmin && <td>{userNames[ticket.createdBy] || '—'}</td>}
                  {isAdmin && <td>{userNames[ticket.assignedTo] || t('noAssignee')}</td>}
                  <td>{categoryNames[ticket.category] || '—'}</td>
                  <td>
                    <span className={`priority-pill priority-${ticket.priority}`}>
                      {translate(language, `dashboard.priority.${ticket.priority}`)}
                    </span>
                  </td>
                  <td>
                    <span className={`status-pill status-${ticket.status}`}>
                      {translate(language, `dashboard.status.${ticket.status}`)}
                    </span>
                  </td>
                  <td>{formatDate(ticket.createdAt, language)}</td>
                  <td>
                    <div className="ticket-row-actions">
                      <Link className="ticket-row-action" to={`/tickets/${ticket.id}`}>
                        {t('view')}
                      </Link>
                      {(isAdmin || ticket.status === 'open') && (
                        <Link className="ticket-row-action" to={`/tickets/${ticket.id}/edit`}>
                          {t('edit')}
                        </Link>
                      )}
                      {isAdmin && (
                        <button
                          className="ticket-row-action ticket-delete-action"
                          onClick={() => setTicketToDelete(ticket)}
                          type="button"
                        >
                          {t('delete')}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {visibleTickets.length === 0 && (
                <tr>
                  <td className="ticket-empty-cell" colSpan={isAdmin ? 8 : 6}>
                    {t('empty')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="ticket-pagination">
          <p>
            {t('showing')} {filteredTickets.length === 0 ? 0 : (page - 1) * pageSize + 1}
            –{Math.min(page * pageSize, filteredTickets.length)} {t('of')} {filteredTickets.length}
          </p>
          <div>
            <button
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              type="button"
            >
              {t('previous')}
            </button>
            <span>{page} / {pageCount}</span>
            <button
              disabled={page >= pageCount}
              onClick={() => setPage((current) => current + 1)}
              type="button"
            >
              {t('next')}
            </button>
          </div>
        </div>
      </section>

      {ticketToDelete && (
        <div className="ticket-modal-backdrop">
          <section aria-labelledby="delete-ticket-title" aria-modal="true" className="ticket-modal" role="dialog">
            <span className="ticket-modal-icon" aria-hidden="true">!</span>
            <h2 id="delete-ticket-title">{t('deleteConfirm')}</h2>
            <p>{t('deleteMessage')}</p>
            <strong>{ticketToDelete.title}</strong>
            <div className="ticket-modal-actions">
              <button onClick={() => setTicketToDelete(null)} type="button">
                {t('deleteCancel')}
              </button>
              <button className="ticket-danger-button" onClick={confirmDelete} type="button">
                {t('delete')}
              </button>
            </div>
          </section>
        </div>
      )}
    </TicketPageFrame>
  )
}

export default Tickets

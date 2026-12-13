import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import TicketPageFrame from '../components/TicketPageFrame.jsx'
import { getAll } from '../services/helpdeskStorage.js'
import {
  deleteDepartment,
  getDepartments,
} from '../services/departmentService.js'
import { getCurrentUser } from '../services/sessionService.js'
import {
  getLanguagePreference,
  saveLanguagePreference,
  translate,
} from '../i18n/translations.js'
import './Departments.css'

const pageSizes = [10, 25, 50]

function escapeCsv(value) {
  const text = String(value ?? '').replace(/^[=+\-@]/, "'$&")
  return `"${text.replace(/"/g, '""')}"`
}

function Departments() {
  const location = useLocation()
  const [user] = useState(getCurrentUser)
  const [language, setLanguage] = useState(getLanguagePreference)
  const [initialData] = useState(() => {
    try {
      return { departments: getDepartments(), users: getAll('users'), error: '' }
    } catch (error) {
      return { departments: [], users: [], error: error.message }
    }
  })
  const [departments, setDepartments] = useState(initialData.departments)
  const users = initialData.users
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [locationFilter, setLocationFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [departmentToDelete, setDepartmentToDelete] = useState(null)
  const [notice, setNotice] = useState(location.state?.noticeKey || '')
  const [error, setError] = useState(initialData.error)
  const t = (key) => translate(language, `departments.${key}`)
  const userNames = useMemo(
    () => Object.fromEntries(users.map((item) => [item.id, item.name])),
    [users],
  )
  const locations = [...new Set(departments.map((item) => item.location).filter(Boolean))]
  const departmentsWithCounts = useMemo(
    () =>
      departments.map((department) => ({
        ...department,
        employeeCount: users.filter(
          (item) => item.departmentId === department.id && item.role === 'employee',
        ).length,
      })),
    [departments, users],
  )

  function changeLanguage(nextLanguage) {
    saveLanguagePreference(nextLanguage)
    setLanguage(nextLanguage)
  }

  function updateFilter(setter, value) {
    setter(value)
    setPage(1)
    setNotice('')
  }

  const filteredDepartments = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    const filtered = departmentsWithCounts.filter((department) => {
      const managerName = userNames[department.managerId] || ''
      const matchesSearch = !query ||
        [department.name, department.description, managerName, department.location]
          .some((value) => value?.toLocaleLowerCase().includes(query))
      return (
        matchesSearch &&
        (statusFilter === 'all' || department.status === statusFilter) &&
        (locationFilter === 'all' || department.location === locationFilter)
      )
    })

    return filtered.sort((first, second) => {
      if (sortBy === 'employees') return second.employeeCount - first.employeeCount
      if (sortBy === 'newest') return second.createdAt.localeCompare(first.createdAt)
      return first.name.localeCompare(second.name)
    })
  }, [departmentsWithCounts, search, statusFilter, locationFilter, sortBy, userNames])

  const pageCount = Math.max(1, Math.ceil(filteredDepartments.length / pageSize))
  const visibleDepartments = filteredDepartments.slice(
    (page - 1) * pageSize,
    page * pageSize,
  )

  function exportCsv() {
    const headings = [
      'name',
      'manager',
      'location',
      'employees',
      'status',
      'description',
      'email',
      'phone',
    ]
    const rows = filteredDepartments.map((department) => [
      department.name,
      userNames[department.managerId] || '',
      department.location,
      department.employeeCount,
      t(department.status),
      department.description,
      department.email,
      department.phone,
    ])
    const csv = [
      headings.map((heading) => escapeCsv(t(heading))).join(','),
      ...rows.map((row) => row.map(escapeCsv).join(',')),
    ].join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'helpdesk-departments.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  function confirmDelete() {
    try {
      deleteDepartment(departmentToDelete.id)
      setDepartments((current) =>
        current.filter((department) => department.id !== departmentToDelete.id),
      )
      setNotice('deleted')
      setError('')
      setDepartmentToDelete(null)
    } catch (deleteError) {
      setError(deleteError.message)
      setDepartmentToDelete(null)
    }
  }

  return (
    <TicketPageFrame
      action={
        <Link className="ticket-primary-button" to="/departments/new">
          <span aria-hidden="true">+</span>
          {t('create')}
        </Link>
      }
      language={language}
      onLanguageChange={changeLanguage}
      subtitle={t('subtitle')}
      title={t('title')}
      user={user}
    >
      <section className="ticket-workspace department-workspace">
        {(notice || error) && (
          <p className={error ? 'ticket-alert ticket-alert-error' : 'ticket-alert'} role={error ? 'alert' : 'status'}>
            {error || t(notice)}
          </p>
        )}

        <div className="ticket-toolbar">
          <label className="ticket-search">
            <span className="visually-hidden">{t('search')}</span>
            <span aria-hidden="true">⌕</span>
            <input
              onChange={(event) => updateFilter(setSearch, event.target.value)}
              placeholder={t('searchPlaceholder')}
              type="search"
              value={search}
            />
          </label>
          <label className="ticket-select">
            <span className="visually-hidden">{t('statusFilter')}</span>
            <select onChange={(event) => updateFilter(setStatusFilter, event.target.value)} value={statusFilter}>
              <option value="all">{t('allStatuses')}</option>
              <option value="active">{t('active')}</option>
              <option value="inactive">{t('inactive')}</option>
            </select>
          </label>
          <label className="ticket-select">
            <span className="visually-hidden">{t('locationFilter')}</span>
            <select onChange={(event) => updateFilter(setLocationFilter, event.target.value)} value={locationFilter}>
              <option value="all">{t('allLocations')}</option>
              {locations.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        </div>

        <div className="ticket-table-tools">
          <label>
            <span>{t('sortBy')}</span>
            <select onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
              <option value="name">{t('sortName')}</option>
              <option value="employees">{t('sortEmployees')}</option>
              <option value="newest">{t('newest')}</option>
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

        <div className="ticket-table-wrap">
          <table className="ticket-table department-table">
            <thead>
              <tr>
                <th>{t('name')}</th>
                <th>{t('manager')}</th>
                <th>{t('location')}</th>
                <th>{t('employees')}</th>
                <th>{t('status')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {visibleDepartments.map((department) => (
                <tr key={department.id}>
                  <td className="ticket-title-cell">
                    <strong>{department.name}</strong>
                    <small>{department.id}</small>
                  </td>
                  <td>{userNames[department.managerId] || t('noManager')}</td>
                  <td>{department.location || t('noLocation')}</td>
                  <td>{department.employeeCount}</td>
                  <td>
                    <span className={`department-status department-status-${department.status}`}>
                      {t(department.status)}
                    </span>
                  </td>
                  <td>
                    <div className="ticket-row-actions">
                      <Link className="ticket-row-action" to={`/departments/${department.id}`}>{t('view')}</Link>
                      <Link className="ticket-row-action" to={`/departments/${department.id}/edit`}>{t('edit')}</Link>
                      <button
                        className="ticket-row-action ticket-delete-action"
                        onClick={() => setDepartmentToDelete(department)}
                        type="button"
                      >
                        {t('delete')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleDepartments.length === 0 && (
                <tr><td className="ticket-empty-cell" colSpan="6">{t('empty')}</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="ticket-pagination">
          <p>
            {t('showing')} {filteredDepartments.length === 0 ? 0 : (page - 1) * pageSize + 1}
            –{Math.min(page * pageSize, filteredDepartments.length)} {t('of')} {filteredDepartments.length}
          </p>
          <div>
            <button disabled={page <= 1} onClick={() => setPage((current) => current - 1)} type="button">{t('previous')}</button>
            <span>{page} / {pageCount}</span>
            <button disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} type="button">{t('next')}</button>
          </div>
        </div>
      </section>

      {departmentToDelete && (
        <div className="ticket-modal-backdrop">
          <section aria-labelledby="delete-department-title" aria-modal="true" className="ticket-modal" role="dialog">
            <span className="ticket-modal-icon" aria-hidden="true">!</span>
            <h2 id="delete-department-title">{t('deleteConfirm')}</h2>
            <p>{t('deleteMessage')}</p>
            <strong>{departmentToDelete.name}</strong>
            <p className="department-delete-warning">{t('deleteBlocked')}</p>
            <div className="ticket-modal-actions">
              <button onClick={() => setDepartmentToDelete(null)} type="button">{t('cancel')}</button>
              <button className="ticket-danger-button" onClick={confirmDelete} type="button">{t('delete')}</button>
            </div>
          </section>
        </div>
      )}
    </TicketPageFrame>
  )
}

export default Departments

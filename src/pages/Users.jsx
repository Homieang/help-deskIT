import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import TicketPageFrame from '../components/TicketPageFrame.jsx'
import { useDashboardSettings } from '../contexts/DashboardSettingsContext.jsx'
import { translate } from '../i18n/translations.js'
import { getAll } from '../services/helpdeskStorage.js'
import { deleteUser, getUsers } from '../services/userService.js'
import { downloadCsv, errorMessage } from '../utils/managementCsv.js'
import './Management.css'

const pageSizes = [10, 25, 50]
const roles = ['admin', 'agent', 'employee']

function Users() {
  const location = useLocation()
  const { language } = useDashboardSettings()
  const t = (key) => translate(language, `adminPages.users.${key}`)
  const [initialData] = useState(() => {
    try {
      return {
        users: getUsers(),
        departments: getAll('departments'),
        error: '',
      }
    } catch (error) {
      return { users: [], departments: [], error: error.message }
    }
  })
  const [users, setUsers] = useState(initialData.users)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [userToDelete, setUserToDelete] = useState(null)
  const [notice, setNotice] = useState(location.state?.noticeKey || '')
  const [error, setError] = useState(initialData.error)
  const departmentNames = useMemo(
    () => Object.fromEntries(
      initialData.departments.map((department) => [department.id, department.name]),
    ),
    [initialData.departments],
  )

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    const filtered = users.filter((user) => {
      const department = departmentNames[user.departmentId] || ''
      return (
        (!query || [user.name, user.email, user.role, department]
          .some((value) => String(value || '').toLocaleLowerCase().includes(query))) &&
        (roleFilter === 'all' || user.role === roleFilter) &&
        (departmentFilter === 'all' || user.departmentId === departmentFilter)
      )
    })
    return filtered.sort((first, second) => {
      if (sortBy === 'role') return first.role.localeCompare(second.role)
      if (sortBy === 'email') return first.email.localeCompare(second.email)
      return first.name.localeCompare(second.name)
    })
  }, [users, search, roleFilter, departmentFilter, sortBy, departmentNames])
  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize))
  const visibleUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize)

  function updateFilter(setter, value) {
    setter(value)
    setPage(1)
    setNotice('')
  }

  function exportCsv() {
    downloadCsv(
      'helpdesk-users.csv',
      [t('name'), t('email'), t('role'), t('department')],
      filteredUsers.map((user) => [
        user.name,
        user.email,
        t(`roles.${user.role}`),
        departmentNames[user.departmentId] || t('noDepartment'),
      ]),
    )
  }

  function confirmDelete() {
    try {
      deleteUser(userToDelete.id)
      setUsers((current) => current.filter((user) => user.id !== userToDelete.id))
      setNotice('deleted')
      setError('')
    } catch (deleteError) {
      setError(errorMessage(deleteError, t))
    } finally {
      setUserToDelete(null)
    }
  }

  return (
    <TicketPageFrame
      action={
        <Link className="ticket-primary-button" to="/users/new">
          <span aria-hidden="true">+</span>
          {t('create')}
        </Link>
      }
      subtitle={t('subtitle')}
      title={t('title')}
    >
      <section className="ticket-workspace management-workspace">
        {(notice || error) && (
          <p
            className={error ? 'ticket-alert ticket-alert-error' : 'ticket-alert'}
            role={error ? 'alert' : 'status'}
          >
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
            <span className="visually-hidden">{t('roleFilter')}</span>
            <select onChange={(event) => updateFilter(setRoleFilter, event.target.value)} value={roleFilter}>
              <option value="all">{t('allRoles')}</option>
              {roles.map((role) => (
                <option key={role} value={role}>{t(`roles.${role}`)}</option>
              ))}
            </select>
          </label>
          <label className="ticket-select">
            <span className="visually-hidden">{t('departmentFilter')}</span>
            <select
              onChange={(event) => updateFilter(setDepartmentFilter, event.target.value)}
              value={departmentFilter}
            >
              <option value="all">{t('allDepartments')}</option>
              {initialData.departments.map((department) => (
                <option key={department.id} value={department.id}>{department.name}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="ticket-table-tools">
          <label>
            <span>{t('sortBy')}</span>
            <select onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
              <option value="name">{t('sortName')}</option>
              <option value="email">{t('sortEmail')}</option>
              <option value="role">{t('sortRole')}</option>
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
          <table className="ticket-table management-table">
            <thead>
              <tr>
                <th>{t('name')}</th>
                <th>{t('email')}</th>
                <th>{t('role')}</th>
                <th>{t('department')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {visibleUsers.map((user) => (
                <tr key={user.id}>
                  <td className="ticket-title-cell">
                    <strong>{user.name}</strong>
                    <small>{user.id}</small>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`management-role management-role-${user.role}`}>
                      {t(`roles.${user.role}`)}
                    </span>
                  </td>
                  <td>{departmentNames[user.departmentId] || t('noDepartment')}</td>
                  <td>
                    <div className="ticket-row-actions">
                      <Link className="ticket-row-action" to={`/users/${user.id}/edit`}>
                        {t('edit')}
                      </Link>
                      <button
                        className="ticket-row-action ticket-delete-action"
                        onClick={() => setUserToDelete(user)}
                        type="button"
                      >
                        {t('delete')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleUsers.length === 0 && (
                <tr>
                  <td className="ticket-empty-cell" colSpan="5">{t('empty')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="ticket-pagination">
          <p>
            {t('showing')} {filteredUsers.length === 0 ? 0 : (page - 1) * pageSize + 1}
            –{Math.min(page * pageSize, filteredUsers.length)} {t('of')} {filteredUsers.length}
          </p>
          <div>
            <button disabled={page <= 1} onClick={() => setPage((current) => current - 1)} type="button">{t('previous')}</button>
            <span>{page} / {pageCount}</span>
            <button disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} type="button">{t('next')}</button>
          </div>
        </div>
      </section>

      {userToDelete && (
        <div className="ticket-modal-backdrop">
          <section aria-labelledby="delete-user-title" aria-modal="true" className="ticket-modal" role="dialog">
            <span className="ticket-modal-icon" aria-hidden="true">!</span>
            <h2 id="delete-user-title">{t('deleteConfirm')}</h2>
            <p>{t('deleteMessage')}</p>
            <strong>{userToDelete.name} · {userToDelete.email}</strong>
            <p className="management-delete-warning">{t('deleteBlocked')}</p>
            <div className="ticket-modal-actions">
              <button onClick={() => setUserToDelete(null)} type="button">{t('cancel')}</button>
              <button className="ticket-danger-button" onClick={confirmDelete} type="button">{t('delete')}</button>
            </div>
          </section>
        </div>
      )}
    </TicketPageFrame>
  )
}

export default Users

import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import TicketPageFrame from '../components/TicketPageFrame.jsx'
import { getAll } from '../services/helpdeskStorage.js'
import {
  deleteDepartment,
  getDepartment,
} from '../services/departmentService.js'
import { getCurrentUser } from '../services/sessionService.js'
import {
  getLanguagePreference,
  saveLanguagePreference,
  translate,
} from '../i18n/translations.js'
import './Departments.css'

function formatDate(value, language) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString(language)
}

function DepartmentDetails() {
  const { departmentId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [user] = useState(getCurrentUser)
  const [language, setLanguage] = useState(getLanguagePreference)
  const [initialData] = useState(() => {
    try {
      return {
        department: getDepartment(departmentId),
        users: getAll('users'),
        tickets: getAll('tickets'),
        error: '',
      }
    } catch (error) {
      return { department: null, users: [], tickets: [], error: error.message }
    }
  })
  const [department] = useState(initialData.department)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState('')
  const [notice] = useState(location.state?.noticeKey || '')
  const t = (key) => translate(language, `departments.${key}`)
  const manager = initialData.users.find((item) => item.id === department?.managerId)
  const employees = initialData.users.filter(
    (item) => item.departmentId === department?.id && item.role === 'employee',
  )
  const tickets = initialData.tickets.filter(
    (item) => item.department === department?.id,
  )
  const stats = [
    { label: t('totalTickets'), value: tickets.length, tone: 'violet' },
    { label: t('openTickets'), value: tickets.filter((item) => item.status === 'open').length, tone: 'amber' },
    { label: t('resolvedTickets'), value: tickets.filter((item) => ['resolved', 'closed'].includes(item.status)).length, tone: 'green' },
  ]

  function changeLanguage(nextLanguage) {
    saveLanguagePreference(nextLanguage)
    setLanguage(nextLanguage)
  }

  function removeDepartment() {
    try {
      deleteDepartment(department.id)
      navigate('/departments', { state: { noticeKey: 'deleted' } })
    } catch (deleteError) {
      setError(deleteError.message)
    }
  }

  if (!department) {
    return (
      <TicketPageFrame
        language={language}
        onLanguageChange={changeLanguage}
        title={t('detailsTitle')}
        user={user}
      >
        <div className="ticket-form-error" role="alert">
          <p>{initialData.error}</p>
          <Link className="ticket-secondary-button" to="/departments">{t('back')}</Link>
        </div>
      </TicketPageFrame>
    )
  }

  return (
    <TicketPageFrame
      action={
        <div className="ticket-detail-actions">
          <Link className="ticket-secondary-button" to="/departments">{t('back')}</Link>
          <button className="ticket-secondary-button" onClick={() => window.print()} type="button">
            {translate(language, 'tickets.exportPdf')}
          </button>
          <Link className="ticket-primary-button" to={`/departments/${department.id}/edit`}>{t('edit')}</Link>
          <button className="ticket-danger-button" onClick={() => setConfirmDelete(true)} type="button">
            {t('delete')}
          </button>
        </div>
      }
      language={language}
      onLanguageChange={changeLanguage}
      subtitle={department.id}
      title={t('detailsTitle')}
      user={user}
    >
      {(notice || error) && (
        <p className={error ? 'ticket-alert ticket-alert-error' : 'ticket-alert'} role={error ? 'alert' : 'status'}>
          {error || t(notice)}
        </p>
      )}

      <section className="department-detail-grid">
        <article className="ticket-detail-card department-info-card">
          <div className="ticket-detail-title">
            <div>
              <span className="ticket-number">{department.id}</span>
              <h2>{department.name}</h2>
            </div>
            <span className={`department-status department-status-${department.status}`}>
              {t(department.status)}
            </span>
          </div>
          <p className="ticket-description">
            {department.description || t('noDescription')}
          </p>
          <dl className="ticket-detail-fields">
            <div>
              <dt>{t('manager')}</dt>
              <dd>{manager?.name || t('noManager')}</dd>
            </div>
            <div>
              <dt>{t('location')}</dt>
              <dd>{department.location || t('noLocation')}</dd>
            </div>
            <div>
              <dt>{t('email')}</dt>
              <dd>{department.email || '—'}</dd>
            </div>
            <div>
              <dt>{t('phone')}</dt>
              <dd>{department.phone || '—'}</dd>
            </div>
            <div>
              <dt>{t('createdAt')}</dt>
              <dd>{formatDate(department.createdAt, language)}</dd>
            </div>
            <div>
              <dt>{t('employees')}</dt>
              <dd>{employees.length}</dd>
            </div>
          </dl>
        </article>

        <section className="department-stats-section">
          <h2>{t('ticketStats')}</h2>
          <div className="department-stats-grid">
            {stats.map((stat) => (
              <article className={`department-stat-card department-stat-${stat.tone}`} key={stat.label}>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </article>
            ))}
          </div>
        </section>

        <section className="ticket-detail-card department-employee-card">
          <div className="department-section-heading">
            <h2>{t('employeeList')}</h2>
            <span>{employees.length}</span>
          </div>
          {employees.length === 0 ? (
            <p className="ticket-muted">{t('noEmployees')}</p>
          ) : (
            <div className="department-employee-list">
              {employees.map((employee) => (
                <article className="department-employee-row" key={employee.id}>
                  <span className="ticket-avatar">{(employee.name?.[0] || 'U').toUpperCase()}</span>
                  <span>
                    <strong>{employee.name}</strong>
                    <small>{employee.email}</small>
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>

      {confirmDelete && (
        <div className="ticket-modal-backdrop">
          <section aria-labelledby="delete-department-title" aria-modal="true" className="ticket-modal" role="dialog">
            <span className="ticket-modal-icon" aria-hidden="true">!</span>
            <h2 id="delete-department-title">{t('deleteConfirm')}</h2>
            <p>{t('deleteMessage')}</p>
            <strong>{department.name}</strong>
            <p className="department-delete-warning">{t('deleteBlocked')}</p>
            {error && <p className="ticket-alert ticket-alert-error" role="alert">{error}</p>}
            <div className="ticket-modal-actions">
              <button onClick={() => { setConfirmDelete(false); setError('') }} type="button">{t('cancel')}</button>
              <button className="ticket-danger-button" onClick={removeDepartment} type="button">{t('delete')}</button>
            </div>
          </section>
        </div>
      )}
    </TicketPageFrame>
  )
}

export default DepartmentDetails

import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import TicketPageFrame from '../components/TicketPageFrame.jsx'
import { deleteTicket, getTicket, updateTicket, addTicketComment } from '../services/ticketService.js'
import { getAll } from '../services/helpdeskStorage.js'
import { getCurrentUser } from '../services/sessionService.js'
import {
  getLanguagePreference,
  saveLanguagePreference,
  translate,
} from '../i18n/translations.js'
import './Tickets.css'

const priorities = ['low', 'medium', 'high', 'urgent']
const statusTransitions = {
  open: ['in_progress'],
  in_progress: ['resolved'],
  resolved: ['closed'],
  closed: [],
}

function formatDate(value, language) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString(language)
}

function TicketDetails() {
  const { ticketId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [user] = useState(getCurrentUser)
  const [language, setLanguage] = useState(getLanguagePreference)
  const isAdmin = user.role === 'admin'
  const [initialTicket] = useState(() => {
    try {
      return { ticket: getTicket(ticketId), error: '' }
    } catch (error) {
      return { ticket: null, error: error.message }
    }
  })
  const [lookups] = useState(() => ({
    users: getAll('users'),
    categories: getAll('categories'),
    departments: getAll('departments'),
    equipment: getAll('equipment'),
  }))
  const [ticket, setTicket] = useState(initialTicket.ticket)
  const [adminChanges, setAdminChanges] = useState(() => ({
    status: initialTicket.ticket?.status || 'open',
    priority: initialTicket.ticket?.priority || 'medium',
    assignedTo: initialTicket.ticket?.assignedTo || '',
  }))
  const [commentText, setCommentText] = useState('')
  const [internalNote, setInternalNote] = useState(false)
  const [notice, setNotice] = useState(location.state?.notice || '')
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const t = (key) => translate(language, `tickets.${key}`)

  function changeLanguage(nextLanguage) {
    saveLanguagePreference(nextLanguage)
    setLanguage(nextLanguage)
  }
  const userNames = Object.fromEntries(lookups.users.map((item) => [item.id, item.name]))
  const categoryNames = Object.fromEntries(
    lookups.categories.map((item) => [item.id, item.name]),
  )
  const departmentNames = Object.fromEntries(
    lookups.departments.map((item) => [item.id, item.name]),
  )
  const equipmentNames = Object.fromEntries(
    lookups.equipment.map((item) => [item.id, item.name]),
  )
  const isEmployeeReadOnly = user.role === 'employee' && ticket?.status === 'closed'
  const comments = (ticket?.comments || []).filter(
    (comment) => isAdmin || !comment.internal,
  )

  function updateAdminField(event) {
    const { name, value } = event.target
    setAdminChanges((current) => ({ ...current, [name]: value }))
  }

  function saveAdminChanges(event) {
    event.preventDefault()
    try {
      const savedTicket = updateTicket(ticket.id, adminChanges)
      setTicket(savedTicket)
      setNotice(t('updated'))
      setError('')
    } catch (saveError) {
      setError(saveError.message)
      setNotice('')
    }
  }

  function submitComment(event) {
    event.preventDefault()
    try {
      const updatedTicket = addTicketComment(
        ticket.id,
        commentText,
        isAdmin && internalNote,
      )
      setTicket(updatedTicket)
      setCommentText('')
      setInternalNote(false)
      setNotice('')
      setError('')
    } catch (commentError) {
      setError(commentError.message)
    }
  }

  function removeTicket() {
    try {
      deleteTicket(ticket.id)
      navigate('/tickets', { state: { notice: t('deleted') } })
    } catch (deleteError) {
      setError(deleteError.message)
      setConfirmDelete(false)
    }
  }

  if (!ticket) {
    return (
      <TicketPageFrame
        language={language}
        onLanguageChange={changeLanguage}
        title={t('detailsTitle')}
        user={user}
      >
        <div className="ticket-form-error" role="alert">
          <p>{initialTicket.error || t('notFound')}</p>
          <Link className="ticket-secondary-button" to="/tickets">{t('back')}</Link>
        </div>
      </TicketPageFrame>
    )
  }

  const canEdit = isAdmin || (user.role === 'employee' && ticket.status === 'open')

  return (
    <TicketPageFrame
      action={
        <div className="ticket-detail-actions">
          <Link className="ticket-secondary-button" to="/tickets">{t('back')}</Link>
          <button
            className="ticket-secondary-button"
            onClick={() => window.print()}
            type="button"
          >
            {t('exportPdf')}
          </button>
          {canEdit && (
            <Link className="ticket-primary-button" to={`/tickets/${ticket.id}/edit`}>
              {t('edit')}
            </Link>
          )}
          {isAdmin && (
            <button
              className="ticket-danger-button"
              onClick={() => setConfirmDelete(true)}
              type="button"
            >
              {t('delete')}
            </button>
          )}
        </div>
      }
      subtitle={ticket.id}
      title={t('detailsTitle')}
      user={user}
      language={language}
      onLanguageChange={changeLanguage}
    >
      {(notice || error) && (
        <p className={error ? 'ticket-alert ticket-alert-error' : 'ticket-alert'} role={error ? 'alert' : 'status'}>
          {error || notice}
        </p>
      )}

      <section className="ticket-details-grid">
        <article className="ticket-detail-card ticket-primary-detail">
          <div className="ticket-detail-title">
            <div>
              <span className="ticket-number">{ticket.id}</span>
              <h2>{ticket.title}</h2>
            </div>
            <div className="ticket-badges">
              <span className={`status-pill status-${ticket.status}`}>
                {translate(language, `dashboard.status.${ticket.status}`)}
              </span>
              <span className={`priority-pill priority-${ticket.priority}`}>
                {translate(language, `dashboard.priority.${ticket.priority}`)}
              </span>
            </div>
          </div>
          <p className="ticket-description">{ticket.description}</p>
          <dl className="ticket-detail-fields">
            <div>
              <dt>{t('categoryLabel')}</dt>
              <dd>{categoryNames[ticket.category] || '—'}</dd>
            </div>
            <div>
              <dt>{t('requesterLabel')}</dt>
              <dd>{userNames[ticket.createdBy] || '—'}</dd>
            </div>
            <div>
              <dt>{t('assignedAgent')}</dt>
              <dd>{userNames[ticket.assignedTo] || t('noAssignee')}</dd>
            </div>
            <div>
              <dt>{t('departmentLabel')}</dt>
              <dd>{departmentNames[ticket.department] || '—'}</dd>
            </div>
            <div>
              <dt>{t('equipmentLabel')}</dt>
              <dd>{equipmentNames[ticket.equipmentId] || t('noEquipment')}</dd>
            </div>
            <div>
              <dt>{t('createdAt')}</dt>
              <dd>{formatDate(ticket.createdAt, language)}</dd>
            </div>
            <div>
              <dt>{t('updatedAt')}</dt>
              <dd>{formatDate(ticket.updatedAt, language)}</dd>
            </div>
            <div>
              <dt>{t('resolvedAt')}</dt>
              <dd>{formatDate(ticket.resolvedAt, language)}</dd>
            </div>
          </dl>
        </article>

        {isAdmin && (
          <form className="ticket-detail-card ticket-admin-controls" onSubmit={saveAdminChanges}>
            <h2>{t('details')}</h2>
            <label className="ticket-form-field">
              <span>{t('statusLabel')}</span>
              <select
                name="status"
                onChange={updateAdminField}
                value={adminChanges.status}
              >
                {[ticket.status, ...(statusTransitions[ticket.status] || [])].map((status) => (
                  <option key={status} value={status}>
                    {translate(language, `dashboard.status.${status}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="ticket-form-field">
              <span>{t('priorityLabel')}</span>
              <select
                name="priority"
                onChange={updateAdminField}
                value={adminChanges.priority}
              >
                {priorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {translate(language, `dashboard.priority.${priority}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="ticket-form-field">
              <span>{t('assignedLabel')}</span>
              <select
                name="assignedTo"
                onChange={updateAdminField}
                value={adminChanges.assignedTo}
              >
                <option value="">{t('noAssignee')}</option>
                {lookups.users
                  .filter((item) => ['admin', 'agent'].includes(item.role))
                  .map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
              </select>
            </label>
            <button className="ticket-primary-button" type="submit">{t('save')}</button>
          </form>
        )}

        <section className="ticket-detail-card ticket-timeline-card">
          <h2>{t('timeline')}</h2>
          <ol className="ticket-timeline">
            {(ticket.statusHistory || []).map((entry, index) => (
              <li key={`${entry.status}-${entry.date}-${index}`}>
                <span className="timeline-dot" aria-hidden="true" />
                <div>
                  <strong>{translate(language, `dashboard.status.${entry.status}`)}</strong>
                  <small>{formatDate(entry.date, language)} · {userNames[entry.actorId] || '—'}</small>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="ticket-detail-card ticket-comments-card">
          <h2>{t('comments')}</h2>
          {comments.length === 0 ? (
            <p className="ticket-muted">{t('noComments')}</p>
          ) : (
            <div className="ticket-comments">
              {comments.map((comment) => (
                <article className={`ticket-comment ${comment.internal ? 'ticket-comment-internal' : ''}`} key={comment.id}>
                  <div className="ticket-comment-heading">
                    <strong>{userNames[comment.authorId] || t('guest')}</strong>
                    <time dateTime={comment.date}>{formatDate(comment.date, language)}</time>
                    {comment.internal && <span>{t('internalNote')}</span>}
                  </div>
                  <p>{comment.text}</p>
                </article>
              ))}
            </div>
          )}

          {!isEmployeeReadOnly && (
            <form className="ticket-comment-form" onSubmit={submitComment}>
              <label className="ticket-form-field">
                <span>{t('addComment')}</span>
                <textarea
                  onChange={(event) => setCommentText(event.target.value)}
                  placeholder={t('commentPlaceholder')}
                  rows="3"
                  value={commentText}
                />
              </label>
              {isAdmin && (
                <label className="ticket-checkbox">
                  <input
                    checked={internalNote}
                    onChange={(event) => setInternalNote(event.target.checked)}
                    type="checkbox"
                  />
                  <span>{t('internalNote')}</span>
                </label>
              )}
              <button className="ticket-primary-button" type="submit">{t('sendComment')}</button>
            </form>
          )}
          {isEmployeeReadOnly && <p className="ticket-muted">{t('editNotAllowed')}</p>}
        </section>
      </section>

      {confirmDelete && (
        <div className="ticket-modal-backdrop">
          <section aria-labelledby="delete-ticket-title" aria-modal="true" className="ticket-modal" role="dialog">
            <span className="ticket-modal-icon" aria-hidden="true">!</span>
            <h2 id="delete-ticket-title">{t('deleteConfirm')}</h2>
            <p>{t('deleteMessage')}</p>
            <strong>{ticket.title}</strong>
            <div className="ticket-modal-actions">
              <button onClick={() => setConfirmDelete(false)} type="button">{t('deleteCancel')}</button>
              <button className="ticket-danger-button" onClick={removeTicket} type="button">{t('delete')}</button>
            </div>
          </section>
        </div>
      )}
    </TicketPageFrame>
  )
}

export default TicketDetails

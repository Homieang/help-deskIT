import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import TicketPageFrame from '../components/TicketPageFrame.jsx'
import { getAll } from '../services/helpdeskStorage.js'
import {
  createTicket,
  getTicket,
  updateTicket,
} from '../services/ticketService.js'
import { getCurrentUser } from '../services/sessionService.js'
import { translate } from '../i18n/translations.js'
import { useDashboardSettings } from '../contexts/DashboardSettingsContext.jsx'
import './Tickets.css'

const priorities = ['low', 'medium', 'high', 'urgent']
const statuses = ['open', 'in_progress', 'resolved', 'closed']

function loadLookups() {
  return {
    users: getAll('users'),
    categories: getAll('categories'),
    departments: getAll('departments'),
    equipment: getAll('equipment'),
  }
}

function TicketForm() {
  const { ticketId } = useParams()
  const isEditing = Boolean(ticketId)
  const navigate = useNavigate()
  const [user] = useState(getCurrentUser)
  const { language } = useDashboardSettings()
  const isAdmin = user.role === 'admin'
  const isAgent = user.role === 'agent'
  const canManageTickets = isAdmin || isAgent
  const canSetManagementFields = isAdmin || (isAgent && isEditing)
  const [lookups] = useState(loadLookups)
  const [initialTicket] = useState(() => {
    if (!isEditing) return { ticket: null, error: '' }
    try {
      const ticket = getTicket(ticketId)
      if (!canManageTickets && ticket.status !== 'open') {
        return { ticket: null, error: translate(language, 'tickets.editNotAllowed') }
      }
      return { ticket, error: '' }
    } catch (error) {
      return { ticket: null, error: error.message }
    }
  })
  const firstEmployee = lookups.users.find((item) => item.role === 'employee')
  const activeDepartments = lookups.departments.filter(
    (item) => item.status === 'active',
  )
  const firstActiveDepartment = activeDepartments[0]
  const initialRequester = lookups.users.find(
    (item) =>
      item.id ===
      (initialTicket.ticket?.createdBy ||
        (isAdmin ? firstEmployee?.id : user.id)),
  )
  const [form, setForm] = useState(() => ({
    title: initialTicket.ticket?.title || '',
    description: initialTicket.ticket?.description || '',
    category: initialTicket.ticket?.category || '',
    priority: initialTicket.ticket?.priority || 'medium',
    status: initialTicket.ticket?.status || 'open',
    createdBy:
      initialTicket.ticket?.createdBy ||
      (isAdmin ? firstEmployee?.id || '' : user.id),
    assignedTo: initialTicket.ticket?.assignedTo || '',
    department:
      initialTicket.ticket?.department ||
      (isAdmin
        ? activeDepartments.some(
            (item) => item.id === initialRequester?.departmentId,
          )
          ? initialRequester.departmentId
          : firstActiveDepartment?.id
        : user.departmentId) ||
      '',
    equipmentId: initialTicket.ticket?.equipmentId || '',
  }))
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const t = (key) => translate(language, `tickets.${key}`)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'createdBy'
        ? {
            department: (() => {
              const nextDepartmentId =
                lookups.users.find((item) => item.id === value)?.departmentId
              return activeDepartments.some((item) => item.id === nextDepartmentId)
                ? nextDepartmentId
                : firstActiveDepartment?.id || ''
            })(),
          }
        : {}),
    }))
    setFieldErrors((current) => ({ ...current, [name]: '' }))
  }

  function validate() {
    const errors = {}
    if (form.title.trim().length < 5) errors.title = t('requiredTitle')
    if (!form.description.trim()) errors.description = t('requiredDescription')
    if (!form.category) errors.category = t('requiredCategory')
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    if (!validate()) return

    try {
      const savedTicket = isEditing
        ? updateTicket(ticketId, {
            title: form.title,
            description: form.description,
            category: form.category,
            priority: form.priority,
            ...(canManageTickets
              ? {
                  status: form.status,
                  assignedTo: form.assignedTo,
                  department: form.department,
                  equipmentId: form.equipmentId,
                }
              : { equipmentId: form.equipmentId }),
            ...(isAdmin ? { createdBy: form.createdBy } : {}),
          })
        : createTicket(form)
      navigate(`/tickets/${savedTicket.id}`, {
        state: { notice: t(isEditing ? 'updated' : 'created') },
      })
    } catch (error) {
      setFormError(error.message)
    }
  }

  const pageTitle = isEditing ? t('editTitle') : t('createTitle')
  const employeeRequesters = lookups.users.filter(
    (item) => item.role === 'employee' || item.id === form.createdBy,
  )
  const departmentOptions = [...activeDepartments]
  if (
    isEditing &&
    form.department &&
    !departmentOptions.some((item) => item.id === form.department)
  ) {
    const existingInactiveDepartment = lookups.departments.find(
      (item) => item.id === form.department,
    )
    if (existingInactiveDepartment) departmentOptions.push(existingInactiveDepartment)
  }
  const userDepartment = lookups.departments.find(
    (item) => item.id === user.departmentId,
  )

  if (isEditing && !initialTicket.ticket) {
    return (
      <TicketPageFrame
        title={pageTitle}
      >
        <div className="ticket-form-error" role="alert">
          <p>{initialTicket.error || t('notFound')}</p>
          <Link className="ticket-secondary-button" to="/tickets">{t('back')}</Link>
        </div>
      </TicketPageFrame>
    )
  }

  return (
    <TicketPageFrame
      action={
        <Link className="ticket-secondary-button" to="/tickets">
          {t('back')}
        </Link>
      }
      subtitle={isEditing ? initialTicket.ticket.id : t('subtitle')}
      title={pageTitle}
    >
      <form className="ticket-form-card" onSubmit={handleSubmit}>
        {formError && <p className="ticket-alert ticket-alert-error" role="alert">{formError}</p>}

        <div className="ticket-form-grid">
          <label className="ticket-form-field ticket-form-wide">
            <span>{t('titleLabel')} <i>*</i></span>
            <input
              aria-invalid={Boolean(fieldErrors.title)}
              maxLength={140}
              name="title"
              onChange={updateField}
              value={form.title}
            />
            {fieldErrors.title && <small>{fieldErrors.title}</small>}
          </label>

          <label className="ticket-form-field ticket-form-wide">
            <span>{t('description')} <i>*</i></span>
            <textarea
              aria-invalid={Boolean(fieldErrors.description)}
              name="description"
              onChange={updateField}
              rows="5"
              value={form.description}
            />
            {fieldErrors.description && <small>{fieldErrors.description}</small>}
          </label>

          <label className="ticket-form-field">
            <span>{t('categoryLabel')} <i>*</i></span>
            <select
              aria-invalid={Boolean(fieldErrors.category)}
              name="category"
              onChange={updateField}
              value={form.category}
            >
              <option value="">{t('allCategories')}</option>
              {lookups.categories.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
            {fieldErrors.category && <small>{fieldErrors.category}</small>}
          </label>

          <label className="ticket-form-field">
            <span>{t('priorityLabel')}</span>
            <select name="priority" onChange={updateField} value={form.priority}>
              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {translate(language, `dashboard.priority.${priority}`)}
                </option>
              ))}
            </select>
          </label>

          {isAdmin && (
            <label className="ticket-form-field">
              <span>{t('requesterLabel')}</span>
              <select name="createdBy" onChange={updateField} value={form.createdBy}>
                {employeeRequesters.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
          )}

          {canSetManagementFields && (
            <label className="ticket-form-field">
              <span>{t('assignedLabel')}</span>
              <select name="assignedTo" onChange={updateField} value={form.assignedTo}>
                <option value="">{t('noAssignee')}</option>
                {lookups.users
                  .filter((item) => ['admin', 'agent'].includes(item.role))
                  .map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
              </select>
            </label>
          )}

          {canSetManagementFields && (
            <label className="ticket-form-field">
              <span>{t('departmentLabel')}</span>
              <select name="department" onChange={updateField} value={form.department}>
                <option value="">{t('allDepartments')}</option>
                {departmentOptions.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
          )}
          {!canSetManagementFields && (
            <label className="ticket-form-field">
              <span>{translate(language, 'departments.ticketDepartmentReadOnly')}</span>
              <input
                readOnly
                value={
                  userDepartment?.name ||
                  translate(language, 'departments.noDepartment')
                }
              />
            </label>
          )}

          <label className="ticket-form-field">
            <span>{t('equipmentLabel')}</span>
            <select name="equipmentId" onChange={updateField} value={form.equipmentId}>
              <option value="">{t('noEquipment')}</option>
              {lookups.equipment.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.assetTag}
                </option>
              ))}
            </select>
          </label>

          {canSetManagementFields && (
            <label className="ticket-form-field">
              <span>{t('statusLabel')}</span>
              <select
                disabled={!isEditing}
                name="status"
                onChange={updateField}
                value={form.status}
              >
                {(isEditing
                  ? statuses.filter((status) =>
                      status === initialTicket.ticket.status ||
                      {
                        open: ['in_progress'],
                        in_progress: ['resolved'],
                        resolved: ['closed'],
                        closed: [],
                      }[initialTicket.ticket.status].includes(status),
                    )
                  : ['open']
                ).map((status) => (
                  <option key={status} value={status}>
                    {translate(language, `dashboard.status.${status}`)}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="ticket-form-actions">
          <Link className="ticket-secondary-button" to="/tickets">{t('cancel')}</Link>
          <button className="ticket-primary-button" type="submit">{t('save')}</button>
        </div>
      </form>
    </TicketPageFrame>
  )
}

export default TicketForm

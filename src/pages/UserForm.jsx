import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import TicketPageFrame from '../components/TicketPageFrame.jsx'
import { useDashboardSettings } from '../contexts/DashboardSettingsContext.jsx'
import { translate } from '../i18n/translations.js'
import { getAll } from '../services/helpdeskStorage.js'
import {
  createUser,
  getUsers,
  updateUser,
} from '../services/userService.js'
import { errorMessage } from '../utils/managementCsv.js'
import './Management.css'

const roles = ['admin', 'agent', 'employee']

function UserForm() {
  const { userId } = useParams()
  const isEditing = Boolean(userId)
  const navigate = useNavigate()
  const { language } = useDashboardSettings()
  const t = (key) => translate(language, `adminPages.users.${key}`)
  const [initialData] = useState(() => {
    try {
      const users = getUsers()
      return {
        user: users.find((item) => item.id === userId) || null,
        departments: getAll('departments'),
        error: '',
      }
    } catch (error) {
      return { user: null, departments: [], error: error.message }
    }
  })
  const [form, setForm] = useState(() => ({
    name: initialData.user?.name || '',
    email: initialData.user?.email || '',
    role: initialData.user?.role || 'employee',
    departmentId: initialData.user?.departmentId || '',
    password: '',
  }))
  const [formError, setFormError] = useState('')
  const pageTitle = isEditing ? t('editTitle') : t('createTitle')

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function submitForm(event) {
    event.preventDefault()
    setFormError('')
    try {
      if (isEditing) {
        updateUser(userId, form)
      } else {
        await createUser(form)
      }
      navigate('/users', {
        state: { noticeKey: isEditing ? 'updated' : 'created' },
      })
    } catch (error) {
      setFormError(errorMessage(error, t))
    }
  }

  if (isEditing && !initialData.user) {
    return (
      <TicketPageFrame title={pageTitle}>
        <div className="ticket-form-error" role="alert">
          <p>{initialData.error || t('notFound')}</p>
          <Link className="ticket-secondary-button" to="/users">{t('back')}</Link>
        </div>
      </TicketPageFrame>
    )
  }

  const activeDepartments = initialData.departments.filter(
    (department) =>
      department.status === 'active' ||
      department.id === initialData.user?.departmentId,
  )

  return (
    <TicketPageFrame
      action={<Link className="ticket-secondary-button" to="/users">{t('back')}</Link>}
      subtitle={isEditing ? initialData.user.email : t('subtitle')}
      title={pageTitle}
    >
      <form className="ticket-form-card management-form-card" onSubmit={submitForm}>
        {formError && <p className="ticket-alert ticket-alert-error" role="alert">{formError}</p>}
        <div className="ticket-form-grid">
          <label className="ticket-form-field">
            <span>{t('name')} <i>*</i></span>
            <input
              autoComplete="name"
              maxLength="100"
              name="name"
              onChange={updateField}
              required
              value={form.name}
            />
          </label>
          <label className="ticket-form-field">
            <span>{t('email')} <i>*</i></span>
            <input
              autoComplete="email"
              maxLength="160"
              name="email"
              onChange={updateField}
              required
              type="email"
              value={form.email}
            />
          </label>
          {!isEditing && (
            <label className="ticket-form-field">
              <span>{t('password')} <i>*</i></span>
              <input
                autoComplete="new-password"
                minLength="8"
                name="password"
                onChange={updateField}
                required
                type="password"
                value={form.password}
              />
              <small>{t('passwordHint')}</small>
            </label>
          )}
          <label className="ticket-form-field">
            <span>{t('role')} <i>*</i></span>
            <select name="role" onChange={updateField} value={form.role}>
              {roles.map((role) => (
                <option key={role} value={role}>{t(`roles.${role}`)}</option>
              ))}
            </select>
          </label>
          <label className="ticket-form-field">
            <span>{t('department')}</span>
            <select name="departmentId" onChange={updateField} value={form.departmentId}>
              <option value="">{t('noDepartment')}</option>
              {activeDepartments.map((department) => (
                <option key={department.id} value={department.id}>{department.name}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="ticket-form-actions">
          <Link className="ticket-secondary-button" to="/users">{t('cancel')}</Link>
          <button className="ticket-primary-button" type="submit">{t('save')}</button>
        </div>
      </form>
    </TicketPageFrame>
  )
}

export default UserForm

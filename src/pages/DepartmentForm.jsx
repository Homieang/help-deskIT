import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import TicketPageFrame from '../components/TicketPageFrame.jsx'
import { getAll } from '../services/helpdeskStorage.js'
import {
  createDepartment,
  DEPARTMENT_DESCRIPTION_LIMIT,
  getDepartment,
  updateDepartment,
} from '../services/departmentService.js'
import { getCurrentUser } from '../services/sessionService.js'
import {
  getLanguagePreference,
  saveLanguagePreference,
  translate,
} from '../i18n/translations.js'
import './Departments.css'

function DepartmentForm() {
  const { departmentId } = useParams()
  const isEditing = Boolean(departmentId)
  const navigate = useNavigate()
  const [user] = useState(getCurrentUser)
  const [language, setLanguage] = useState(getLanguagePreference)
  const [initialData] = useState(() => {
    try {
      return {
        department: isEditing ? getDepartment(departmentId) : null,
        users: getAll('users'),
        error: '',
      }
    } catch (error) {
      return { department: null, users: [], error: error.message }
    }
  })
  const [form, setForm] = useState(() => ({
    name: initialData.department?.name || '',
    description: initialData.department?.description || '',
    managerId: initialData.department?.managerId || '',
    location: initialData.department?.location || '',
    email: initialData.department?.email || '',
    phone: initialData.department?.phone || '',
    status: initialData.department?.status || 'active',
  }))
  const [formError, setFormError] = useState('')
  const t = (key) => translate(language, `departments.${key}`)
  const pageTitle = isEditing ? t('editTitle') : t('createTitle')

  function changeLanguage(nextLanguage) {
    saveLanguagePreference(nextLanguage)
    setLanguage(nextLanguage)
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function submitForm(event) {
    event.preventDefault()
    setFormError('')
    try {
      const savedDepartment = isEditing
        ? updateDepartment(departmentId, form)
        : createDepartment(form)
      navigate(`/departments/${savedDepartment.id}`, {
        state: { noticeKey: isEditing ? 'updated' : 'created' },
      })
    } catch (error) {
      setFormError(error.message)
    }
  }

  if (isEditing && !initialData.department) {
    return (
      <TicketPageFrame
        language={language}
        onLanguageChange={changeLanguage}
        title={pageTitle}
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
      action={<Link className="ticket-secondary-button" to="/departments">{t('back')}</Link>}
      language={language}
      onLanguageChange={changeLanguage}
      subtitle={isEditing ? initialData.department.id : t('subtitle')}
      title={pageTitle}
      user={user}
    >
      <form className="ticket-form-card department-form-card" onSubmit={submitForm}>
        {formError && <p className="ticket-alert ticket-alert-error" role="alert">{formError}</p>}

        <div className="ticket-form-grid">
          <label className="ticket-form-field">
            <span>{t('name')} <i>*</i></span>
            <input
              aria-invalid={Boolean(formError && !form.name.trim())}
              autoComplete="organization"
              maxLength="100"
              name="name"
              onChange={updateField}
              required
              value={form.name}
            />
          </label>

          <label className="ticket-form-field">
            <span>{t('manager')} <i>*</i></span>
            <select
              aria-invalid={Boolean(formError && !form.managerId)}
              name="managerId"
              onChange={updateField}
              required
              value={form.managerId}
            >
              <option value="">{t('managerRequired')}</option>
              {initialData.users.map((item) => (
                <option key={item.id} value={item.id}>{item.name} · {item.email}</option>
              ))}
            </select>
          </label>

          <label className="ticket-form-field ticket-form-wide">
            <span>{t('description')}</span>
            <textarea
              maxLength={DEPARTMENT_DESCRIPTION_LIMIT}
              name="description"
              onChange={updateField}
              rows="4"
              value={form.description}
            />
            <small className="department-character-count">
              {form.description.length} / {DEPARTMENT_DESCRIPTION_LIMIT}
            </small>
          </label>

          <label className="ticket-form-field">
            <span>{t('location')}</span>
            <input maxLength="120" name="location" onChange={updateField} value={form.location} />
          </label>

          <label className="ticket-form-field">
            <span>{t('email')}</span>
            <input maxLength="160" name="email" onChange={updateField} type="email" value={form.email} />
          </label>

          <label className="ticket-form-field">
            <span>{t('phone')}</span>
            <input maxLength="40" name="phone" onChange={updateField} type="tel" value={form.phone} />
          </label>

          <label className="ticket-form-field">
            <span>{t('status')}</span>
            <select name="status" onChange={updateField} value={form.status}>
              <option value="active">{t('active')}</option>
              <option value="inactive">{t('inactive')}</option>
            </select>
          </label>
        </div>

        <div className="ticket-form-actions">
          <Link className="ticket-secondary-button" to="/departments">{t('cancel')}</Link>
          <button className="ticket-primary-button" type="submit">{t('save')}</button>
        </div>
      </form>
    </TicketPageFrame>
  )
}

export default DepartmentForm

import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import TicketPageFrame from '../components/TicketPageFrame.jsx'
import { useDashboardSettings } from '../contexts/DashboardSettingsContext.jsx'
import { translate } from '../i18n/translations.js'
import {
  createEquipment,
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  getEquipment,
  updateEquipment,
} from '../services/equipmentService.js'
import { getAll } from '../services/helpdeskStorage.js'
import { errorMessage } from '../utils/managementCsv.js'
import './Management.css'

function EquipmentForm() {
  const { equipmentId } = useParams()
  const isEditing = Boolean(equipmentId)
  const navigate = useNavigate()
  const { language } = useDashboardSettings()
  const t = (key) => translate(language, `adminPages.equipment.${key}`)
  const [initialData] = useState(() => {
    try {
      const equipment = getEquipment()
      return {
        equipment: equipment.find((item) => item.id === equipmentId) || null,
        users: getAll('users'),
        error: '',
      }
    } catch (error) {
      return { equipment: null, users: [], error: error.message }
    }
  })
  const [form, setForm] = useState(() => ({
    name: initialData.equipment?.name || '',
    assetTag: initialData.equipment?.assetTag || '',
    type: initialData.equipment?.type || EQUIPMENT_TYPES[0],
    status: initialData.equipment?.status || 'available',
    assignedToId: initialData.equipment?.assignedToId || '',
  }))
  const [formError, setFormError] = useState('')
  const pageTitle = isEditing ? t('editTitle') : t('createTitle')

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => {
      if (name === 'status' && value !== 'assigned') {
        return { ...current, status: value, assignedToId: '' }
      }
      if (name === 'assignedToId') {
        return {
          ...current,
          assignedToId: value,
          status: value ? 'assigned' : current.status === 'assigned' ? 'available' : current.status,
        }
      }
      return { ...current, [name]: value }
    })
  }

  function submitForm(event) {
    event.preventDefault()
    setFormError('')
    try {
      if (isEditing) updateEquipment(equipmentId, form)
      else createEquipment(form)
      navigate('/equipment', {
        state: { noticeKey: isEditing ? 'updated' : 'created' },
      })
    } catch (error) {
      setFormError(errorMessage(error, t))
    }
  }

  if (isEditing && !initialData.equipment) {
    return (
      <TicketPageFrame title={pageTitle}>
        <div className="ticket-form-error" role="alert">
          <p>{initialData.error || t('notFound')}</p>
          <Link className="ticket-secondary-button" to="/equipment">{t('back')}</Link>
        </div>
      </TicketPageFrame>
    )
  }

  return (
    <TicketPageFrame
      action={<Link className="ticket-secondary-button" to="/equipment">{t('back')}</Link>}
      subtitle={isEditing ? initialData.equipment.assetTag : t('subtitle')}
      title={pageTitle}
    >
      <form className="ticket-form-card management-form-card" onSubmit={submitForm}>
        {formError && <p className="ticket-alert ticket-alert-error" role="alert">{formError}</p>}
        <div className="ticket-form-grid">
          <label className="ticket-form-field">
            <span>{t('name')} <i>*</i></span>
            <input
              maxLength="100"
              name="name"
              onChange={updateField}
              required
              value={form.name}
            />
          </label>
          <label className="ticket-form-field">
            <span>{t('assetTag')} <i>*</i></span>
            <input
              autoCapitalize="characters"
              maxLength="40"
              name="assetTag"
              onChange={updateField}
              required
              value={form.assetTag}
            />
          </label>
          <label className="ticket-form-field">
            <span>{t('type')} <i>*</i></span>
            <select name="type" onChange={updateField} value={form.type}>
              {EQUIPMENT_TYPES.map((type) => (
                <option key={type} value={type}>{t(`types.${type}`)}</option>
              ))}
            </select>
          </label>
          <label className="ticket-form-field">
            <span>{t('status')} <i>*</i></span>
            <select name="status" onChange={updateField} value={form.status}>
              {EQUIPMENT_STATUSES.map((status) => (
                <option key={status} value={status}>{t(`statuses.${status}`)}</option>
              ))}
            </select>
          </label>
          <label className="ticket-form-field ticket-form-wide">
            <span>{t('assignedTo')}{form.status === 'assigned' && <i> *</i>}</span>
            <select
              name="assignedToId"
              onChange={updateField}
              required={form.status === 'assigned'}
              value={form.assignedToId}
            >
              <option value="">{t('unassigned')}</option>
              {initialData.users.map((user) => (
                <option key={user.id} value={user.id}>{user.name} · {user.email}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="ticket-form-actions">
          <Link className="ticket-secondary-button" to="/equipment">{t('cancel')}</Link>
          <button className="ticket-primary-button" type="submit">{t('save')}</button>
        </div>
      </form>
    </TicketPageFrame>
  )
}

export default EquipmentForm

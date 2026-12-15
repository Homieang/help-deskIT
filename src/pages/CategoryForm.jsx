import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import TicketPageFrame from '../components/TicketPageFrame.jsx'
import { useDashboardSettings } from '../contexts/DashboardSettingsContext.jsx'
import { translate } from '../i18n/translations.js'
import {
  createCategory,
  getCategories,
  updateCategory,
} from '../services/categoryService.js'
import { errorMessage } from '../utils/managementCsv.js'
import './Management.css'

function CategoryForm() {
  const { categoryId } = useParams()
  const isEditing = Boolean(categoryId)
  const navigate = useNavigate()
  const { language } = useDashboardSettings()
  const t = (key) => translate(language, `adminPages.categories.${key}`)
  const [initialData] = useState(() => {
    try {
      const categories = getCategories()
      return {
        category: categories.find((item) => item.id === categoryId) || null,
        error: '',
      }
    } catch (error) {
      return { category: null, error: error.message }
    }
  })
  const [name, setName] = useState(initialData.category?.name || '')
  const [formError, setFormError] = useState('')
  const pageTitle = isEditing ? t('editTitle') : t('createTitle')

  function submitForm(event) {
    event.preventDefault()
    setFormError('')
    try {
      if (isEditing) updateCategory(categoryId, { name })
      else createCategory({ name })
      navigate('/categories', {
        state: { noticeKey: isEditing ? 'updated' : 'created' },
      })
    } catch (error) {
      setFormError(errorMessage(error, t))
    }
  }

  if (isEditing && !initialData.category) {
    return (
      <TicketPageFrame title={pageTitle}>
        <div className="ticket-form-error" role="alert">
          <p>{initialData.error || t('notFound')}</p>
          <Link className="ticket-secondary-button" to="/categories">{t('back')}</Link>
        </div>
      </TicketPageFrame>
    )
  }

  return (
    <TicketPageFrame
      action={<Link className="ticket-secondary-button" to="/categories">{t('back')}</Link>}
      subtitle={t('subtitle')}
      title={pageTitle}
    >
      <form className="ticket-form-card management-form-card" onSubmit={submitForm}>
        {formError && <p className="ticket-alert ticket-alert-error" role="alert">{formError}</p>}
        <div className="ticket-form-grid">
          <label className="ticket-form-field ticket-form-wide">
            <span>{t('name')} <i>*</i></span>
            <input
              autoComplete="off"
              maxLength="80"
              name="name"
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </label>
        </div>
        <div className="ticket-form-actions">
          <Link className="ticket-secondary-button" to="/categories">{t('cancel')}</Link>
          <button className="ticket-primary-button" type="submit">{t('save')}</button>
        </div>
      </form>
    </TicketPageFrame>
  )
}

export default CategoryForm

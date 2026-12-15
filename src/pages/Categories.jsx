import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import TicketPageFrame from '../components/TicketPageFrame.jsx'
import { useDashboardSettings } from '../contexts/DashboardSettingsContext.jsx'
import { translate } from '../i18n/translations.js'
import { deleteCategory, getCategories } from '../services/categoryService.js'
import { getAll } from '../services/helpdeskStorage.js'
import { downloadCsv, errorMessage } from '../utils/managementCsv.js'
import './Management.css'

const pageSizes = [10, 25, 50]

function Categories() {
  const location = useLocation()
  const { language } = useDashboardSettings()
  const t = (key) => translate(language, `adminPages.categories.${key}`)
  const [initialData] = useState(() => {
    try {
      return {
        categories: getCategories(),
        tickets: getAll('tickets'),
        error: '',
      }
    } catch (error) {
      return { categories: [], tickets: [], error: error.message }
    }
  })
  const [categories, setCategories] = useState(initialData.categories)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [categoryToDelete, setCategoryToDelete] = useState(null)
  const [notice, setNotice] = useState(location.state?.noticeKey || '')
  const [error, setError] = useState(initialData.error)

  const categoryRows = useMemo(
    () =>
      categories.map((category) => ({
        ...category,
        ticketCount: initialData.tickets.filter(
          (ticket) => ticket.category === category.id,
        ).length,
      })),
    [categories, initialData.tickets],
  )
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return categoryRows
      .filter((category) => !query || category.name.toLocaleLowerCase().includes(query))
      .sort((first, second) =>
        sortBy === 'tickets'
          ? second.ticketCount - first.ticketCount
          : first.name.localeCompare(second.name),
      )
  }, [categoryRows, search, sortBy])
  const pageCount = Math.max(1, Math.ceil(filteredCategories.length / pageSize))
  const visibleCategories = filteredCategories.slice(
    (page - 1) * pageSize,
    page * pageSize,
  )

  function updateSearch(value) {
    setSearch(value)
    setPage(1)
    setNotice('')
  }

  function exportCsv() {
    downloadCsv(
      'helpdesk-categories.csv',
      [t('name'), t('tickets')],
      filteredCategories.map((category) => [category.name, category.ticketCount]),
    )
  }

  function confirmDelete() {
    try {
      deleteCategory(categoryToDelete.id)
      setCategories((current) =>
        current.filter((category) => category.id !== categoryToDelete.id),
      )
      setNotice('deleted')
      setError('')
    } catch (deleteError) {
      setError(errorMessage(deleteError, t))
    } finally {
      setCategoryToDelete(null)
    }
  }

  return (
    <TicketPageFrame
      action={
        <Link className="ticket-primary-button" to="/categories/new">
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
              onChange={(event) => updateSearch(event.target.value)}
              placeholder={t('searchPlaceholder')}
              type="search"
              value={search}
            />
          </label>
        </div>

        <div className="ticket-table-tools">
          <label>
            <span>{t('sortBy')}</span>
            <select onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
              <option value="name">{t('sortName')}</option>
              <option value="tickets">{t('sortTickets')}</option>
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
                <th>{t('tickets')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {visibleCategories.map((category) => (
                <tr key={category.id}>
                  <td className="ticket-title-cell">
                    <strong>{category.name}</strong>
                    <small>{category.id}</small>
                  </td>
                  <td>{category.ticketCount}</td>
                  <td>
                    <div className="ticket-row-actions">
                      <Link className="ticket-row-action" to={`/categories/${category.id}/edit`}>
                        {t('edit')}
                      </Link>
                      <button
                        className="ticket-row-action ticket-delete-action"
                        onClick={() => setCategoryToDelete(category)}
                        type="button"
                      >
                        {t('delete')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleCategories.length === 0 && (
                <tr>
                  <td className="ticket-empty-cell" colSpan="3">{t('empty')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="ticket-pagination">
          <p>
            {t('showing')} {filteredCategories.length === 0 ? 0 : (page - 1) * pageSize + 1}
            –{Math.min(page * pageSize, filteredCategories.length)} {t('of')} {filteredCategories.length}
          </p>
          <div>
            <button disabled={page <= 1} onClick={() => setPage((current) => current - 1)} type="button">{t('previous')}</button>
            <span>{page} / {pageCount}</span>
            <button disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} type="button">{t('next')}</button>
          </div>
        </div>
      </section>

      {categoryToDelete && (
        <div className="ticket-modal-backdrop">
          <section aria-labelledby="delete-category-title" aria-modal="true" className="ticket-modal" role="dialog">
            <span className="ticket-modal-icon" aria-hidden="true">!</span>
            <h2 id="delete-category-title">{t('deleteConfirm')}</h2>
            <p>{t('deleteMessage')}</p>
            <strong>{categoryToDelete.name}</strong>
            <p className="management-delete-warning">{t('deleteBlocked')}</p>
            <div className="ticket-modal-actions">
              <button onClick={() => setCategoryToDelete(null)} type="button">{t('cancel')}</button>
              <button className="ticket-danger-button" onClick={confirmDelete} type="button">{t('delete')}</button>
            </div>
          </section>
        </div>
      )}
    </TicketPageFrame>
  )
}

export default Categories

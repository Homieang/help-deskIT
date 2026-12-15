import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import TicketPageFrame from '../components/TicketPageFrame.jsx'
import { useDashboardSettings } from '../contexts/DashboardSettingsContext.jsx'
import { translate } from '../i18n/translations.js'
import {
  deleteEquipment,
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  getEquipment,
} from '../services/equipmentService.js'
import { getAll } from '../services/helpdeskStorage.js'
import { downloadCsv, errorMessage } from '../utils/managementCsv.js'
import './Management.css'

const pageSizes = [10, 25, 50]

function Equipment() {
  const location = useLocation()
  const { language } = useDashboardSettings()
  const t = (key) => translate(language, `adminPages.equipment.${key}`)
  const [initialData] = useState(() => {
    try {
      return {
        equipment: getEquipment(),
        users: getAll('users'),
        error: '',
      }
    } catch (error) {
      return { equipment: [], users: [], error: error.message }
    }
  })
  const [equipment, setEquipment] = useState(initialData.equipment)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const [equipmentToDelete, setEquipmentToDelete] = useState(null)
  const [notice, setNotice] = useState(location.state?.noticeKey || '')
  const [error, setError] = useState(initialData.error)
  const userNames = useMemo(
    () => Object.fromEntries(initialData.users.map((user) => [user.id, user.name])),
    [initialData.users],
  )

  const filteredEquipment = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    const filtered = equipment.filter((item) => {
      const assignee = userNames[item.assignedToId] || ''
      return (
        (!query || [item.name, item.assetTag, item.type, assignee]
          .some((value) => String(value || '').toLocaleLowerCase().includes(query))) &&
        (typeFilter === 'all' || item.type === typeFilter) &&
        (statusFilter === 'all' || item.status === statusFilter)
      )
    })
    return filtered.sort((first, second) => {
      if (sortBy === 'tag') return first.assetTag.localeCompare(second.assetTag)
      if (sortBy === 'status') return first.status.localeCompare(second.status)
      return first.name.localeCompare(second.name)
    })
  }, [equipment, search, typeFilter, statusFilter, sortBy, userNames])
  const pageCount = Math.max(1, Math.ceil(filteredEquipment.length / pageSize))
  const visibleEquipment = filteredEquipment.slice(
    (page - 1) * pageSize,
    page * pageSize,
  )

  function updateFilter(setter, value) {
    setter(value)
    setPage(1)
    setNotice('')
  }

  function exportCsv() {
    downloadCsv(
      'helpdesk-equipment.csv',
      [t('assetTag'), t('name'), t('type'), t('status'), t('assignedTo')],
      filteredEquipment.map((item) => [
        item.assetTag,
        item.name,
        t(`types.${item.type}`),
        t(`statuses.${item.status}`),
        userNames[item.assignedToId] || t('unassigned'),
      ]),
    )
  }

  function confirmDelete() {
    try {
      deleteEquipment(equipmentToDelete.id)
      setEquipment((current) =>
        current.filter((item) => item.id !== equipmentToDelete.id),
      )
      setNotice('deleted')
      setError('')
    } catch (deleteError) {
      setError(errorMessage(deleteError, t))
    } finally {
      setEquipmentToDelete(null)
    }
  }

  return (
    <TicketPageFrame
      action={
        <Link className="ticket-primary-button" to="/equipment/new">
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
            <span className="visually-hidden">{t('typeFilter')}</span>
            <select onChange={(event) => updateFilter(setTypeFilter, event.target.value)} value={typeFilter}>
              <option value="all">{t('allTypes')}</option>
              {EQUIPMENT_TYPES.map((type) => (
                <option key={type} value={type}>{t(`types.${type}`)}</option>
              ))}
            </select>
          </label>
          <label className="ticket-select">
            <span className="visually-hidden">{t('statusFilter')}</span>
            <select onChange={(event) => updateFilter(setStatusFilter, event.target.value)} value={statusFilter}>
              <option value="all">{t('allStatuses')}</option>
              {EQUIPMENT_STATUSES.map((status) => (
                <option key={status} value={status}>{t(`statuses.${status}`)}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="ticket-table-tools">
          <label>
            <span>{t('sortBy')}</span>
            <select onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
              <option value="name">{t('sortName')}</option>
              <option value="tag">{t('sortTag')}</option>
              <option value="status">{t('sortStatus')}</option>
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
                <th>{t('assetTag')}</th>
                <th>{t('name')}</th>
                <th>{t('type')}</th>
                <th>{t('status')}</th>
                <th>{t('assignedTo')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {visibleEquipment.map((item) => (
                <tr key={item.id}>
                  <td className="ticket-title-cell">
                    <strong>{item.assetTag}</strong>
                    <small>{item.id}</small>
                  </td>
                  <td>{item.name}</td>
                  <td>{t(`types.${item.type}`)}</td>
                  <td>
                    <span className={`management-status management-status-${item.status}`}>
                      {t(`statuses.${item.status}`)}
                    </span>
                  </td>
                  <td>{userNames[item.assignedToId] || t('unassigned')}</td>
                  <td>
                    <div className="ticket-row-actions">
                      <Link className="ticket-row-action" to={`/equipment/${item.id}/edit`}>
                        {t('edit')}
                      </Link>
                      <button
                        className="ticket-row-action ticket-delete-action"
                        onClick={() => setEquipmentToDelete(item)}
                        type="button"
                      >
                        {t('delete')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleEquipment.length === 0 && (
                <tr>
                  <td className="ticket-empty-cell" colSpan="6">{t('empty')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="ticket-pagination">
          <p>
            {t('showing')} {filteredEquipment.length === 0 ? 0 : (page - 1) * pageSize + 1}
            –{Math.min(page * pageSize, filteredEquipment.length)} {t('of')} {filteredEquipment.length}
          </p>
          <div>
            <button disabled={page <= 1} onClick={() => setPage((current) => current - 1)} type="button">{t('previous')}</button>
            <span>{page} / {pageCount}</span>
            <button disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} type="button">{t('next')}</button>
          </div>
        </div>
      </section>

      {equipmentToDelete && (
        <div className="ticket-modal-backdrop">
          <section aria-labelledby="delete-equipment-title" aria-modal="true" className="ticket-modal" role="dialog">
            <span className="ticket-modal-icon" aria-hidden="true">!</span>
            <h2 id="delete-equipment-title">{t('deleteConfirm')}</h2>
            <p>{t('deleteMessage')}</p>
            <strong>{equipmentToDelete.name} · {equipmentToDelete.assetTag}</strong>
            <p className="management-delete-warning">{t('deleteBlocked')}</p>
            <div className="ticket-modal-actions">
              <button onClick={() => setEquipmentToDelete(null)} type="button">{t('cancel')}</button>
              <button className="ticket-danger-button" onClick={confirmDelete} type="button">{t('delete')}</button>
            </div>
          </section>
        </div>
      )}
    </TicketPageFrame>
  )
}

export default Equipment

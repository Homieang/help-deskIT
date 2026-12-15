import {
  addItem,
  deleteItem,
  getAll,
  getById,
  updateItem,
} from './helpdeskStorage.js'
import { getCurrentUser } from './sessionService.js'

export const EQUIPMENT_TYPES = ['laptop', 'monitor', 'mobile', 'accessory']
export const EQUIPMENT_STATUSES = ['available', 'assigned', 'maintenance']

function requireAdmin() {
  const currentUser = getCurrentUser()
  if (!currentUser || currentUser.role !== 'admin') {
    throw new Error('admin_only')
  }
}

function validateEquipment(fields, currentId) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
    throw new TypeError('equipment_fields_invalid')
  }

  const name = typeof fields.name === 'string' ? fields.name.trim() : ''
  const assetTag =
    typeof fields.assetTag === 'string'
      ? fields.assetTag.trim().toUpperCase()
      : ''
  const type = typeof fields.type === 'string' ? fields.type : ''
  const status = typeof fields.status === 'string' ? fields.status : ''
  const assignedToId =
    typeof fields.assignedToId === 'string' ? fields.assignedToId.trim() : ''

  if (!name || name.length > 100) throw new Error('equipment_name_invalid')
  if (!assetTag || assetTag.length > 40) {
    throw new Error('equipment_tag_invalid')
  }
  if (!EQUIPMENT_TYPES.includes(type)) throw new Error('equipment_type_invalid')
  if (!EQUIPMENT_STATUSES.includes(status)) {
    throw new Error('equipment_status_invalid')
  }

  const equipment = getAll('equipment')
  if (
    equipment.some(
      (item) =>
        item.id !== currentId &&
        String(item.assetTag || '').trim().toUpperCase() === assetTag,
    )
  ) {
    throw new Error('equipment_tag_exists')
  }

  if (
    assignedToId &&
    !getAll('users').some((user) => user.id === assignedToId)
  ) {
    throw new Error('equipment_user_invalid')
  }
  if (status === 'assigned' && !assignedToId) {
    throw new Error('equipment_assignee_required')
  }
  if (status !== 'assigned' && assignedToId) {
    throw new Error('equipment_assignee_status')
  }

  return { name, assetTag, type, status, assignedToId: assignedToId || null }
}

export function getEquipment() {
  requireAdmin()
  return getAll('equipment')
}

export function createEquipment(fields) {
  requireAdmin()
  return addItem('equipment', validateEquipment(fields))
}

export function updateEquipment(id, fields) {
  requireAdmin()
  if (!getById('equipment', id)) throw new Error('equipment_not_found')
  const updated = updateItem('equipment', id, validateEquipment(fields, id))
  if (!updated) throw new Error('equipment_not_found')
  return updated
}

export function deleteEquipment(id) {
  requireAdmin()
  if (!getById('equipment', id)) throw new Error('equipment_not_found')
  if (getAll('tickets').some((ticket) => ticket.equipmentId === id)) {
    throw new Error('equipment_linked_tickets')
  }
  return deleteItem('equipment', id)
}

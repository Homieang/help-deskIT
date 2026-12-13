import {
  addItem,
  deleteItem,
  getAll,
  getById,
  updateItem,
} from './helpdeskStorage.js'
import { getCurrentUser } from './sessionService.js'

export const DEPARTMENT_DESCRIPTION_LIMIT = 500

function requireAdmin() {
  const user = getCurrentUser()
  if (!user || user.role !== 'admin') {
    throw new Error('Only administrators can manage departments.')
  }
}

function validateDepartment(fields, currentId) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
    throw new TypeError('Department fields must be an object.')
  }
  if (typeof fields.name !== 'string' || !fields.name.trim()) {
    throw new Error('Department name is required.')
  }
  if (fields.name.trim().length > 100) {
    throw new Error('Department name cannot exceed 100 characters.')
  }
  if (
    typeof fields.description !== 'string' ||
    fields.description.length > DEPARTMENT_DESCRIPTION_LIMIT
  ) {
    throw new Error(
      `Department description cannot exceed ${DEPARTMENT_DESCRIPTION_LIMIT} characters.`,
    )
  }
  if (typeof fields.managerId !== 'string' || !getById('users', fields.managerId)) {
    throw new Error('Select an existing department manager.')
  }
  if (!['active', 'inactive'].includes(fields.status)) {
    throw new Error('Select a valid department status.')
  }
  const normalizedName = fields.name.trim().toLocaleLowerCase()
  const duplicate = getAll('departments').some(
    (department) =>
      department.id !== currentId &&
      department.name.trim().toLocaleLowerCase() === normalizedName,
  )
  if (duplicate) throw new Error('A department with this name already exists.')
}

export function getDepartments() {
  requireAdmin()
  return getAll('departments')
}

export function getDepartment(id) {
  requireAdmin()
  const department = getById('departments', id)
  if (!department) throw new Error('Department not found.')
  return department
}

export function createDepartment(fields) {
  requireAdmin()
  validateDepartment(fields)
  const now = new Date().toISOString()
  return addItem('departments', {
    name: fields.name.trim(),
    description: fields.description.trim(),
    managerId: fields.managerId,
    location: fields.location.trim(),
    email: fields.email.trim(),
    phone: fields.phone.trim(),
    status: fields.status,
    createdAt: now,
  })
}

export function updateDepartment(id, fields) {
  requireAdmin()
  const existing = getById('departments', id)
  if (!existing) throw new Error('Department not found.')
  validateDepartment(fields, id)
  return updateItem('departments', id, {
    name: fields.name.trim(),
    description: fields.description.trim(),
    managerId: fields.managerId,
    location: fields.location.trim(),
    email: fields.email.trim(),
    phone: fields.phone.trim(),
    status: fields.status,
  })
}

export function deleteDepartment(id) {
  requireAdmin()
  const department = getById('departments', id)
  if (!department) throw new Error('Department not found.')

  const users = getAll('users').filter((user) => user.departmentId === id)
  const tickets = getAll('tickets').filter((ticket) => ticket.department === id)
  if (users.length || tickets.length) {
    const linkedRecords = [
      users.length ? `${users.length} user${users.length === 1 ? '' : 's'}` : '',
      tickets.length ? `${tickets.length} ticket${tickets.length === 1 ? '' : 's'}` : '',
    ].filter(Boolean).join(' and ')
    throw new Error(`Cannot delete department: ${linkedRecords} still reference it.`)
  }

  return deleteItem('departments', id)
}

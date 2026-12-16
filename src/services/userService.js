import { registerAccount } from './accountService.js'
import {
  deleteItem,
  getAll,
  getById,
  updateItem,
} from './helpdeskStorage.js'
import { getCurrentUser } from './sessionService.js'

const allowedRoles = ['admin', 'agent', 'employee']

function requireAdmin() {
  const currentUser = getCurrentUser()
  if (!currentUser || currentUser.role !== 'admin') {
    throw new Error('admin_only')
  }
  return currentUser
}

function normalizeUserFields(fields, currentId) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
    throw new TypeError('user_fields_invalid')
  }

  const name = typeof fields.name === 'string' ? fields.name.trim() : ''
  const email =
    typeof fields.email === 'string' ? fields.email.trim().toLowerCase() : ''
  const role = typeof fields.role === 'string' ? fields.role : ''
  const departmentId =
    typeof fields.departmentId === 'string' ? fields.departmentId.trim() : ''

  if (name.length < 2 || name.length > 100) throw new Error('user_name_invalid')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('user_email_invalid')
  }
  if (!allowedRoles.includes(role)) throw new Error('user_role_invalid')

  const users = getAll('users')
  if (
    users.some(
      (user) =>
        user.id !== currentId &&
        String(user.email || '').trim().toLowerCase() === email,
    )
  ) {
    throw new Error('user_email_exists')
  }

  if (departmentId) {
    const department = getAll('departments').find(
      (item) => item.id === departmentId,
    )
    const existingUser = currentId
      ? users.find((user) => user.id === currentId)
      : null
    const isExistingInactiveAssignment =
      department?.status === 'inactive' &&
      existingUser?.departmentId === departmentId
    if (!department || (department.status !== 'active' && !isExistingInactiveAssignment)) {
      throw new Error('user_department_invalid')
    }
  }

  return { name, email, role, departmentId }
}

export function getUsers() {
  requireAdmin()
  return getAll('users')
}

export async function createUser(fields) {
  requireAdmin()
  const normalized = normalizeUserFields(fields)
  return registerAccount({
    ...normalized,
    password: fields.password,
  })
} 

export function updateUser(id, fields) {
  requireAdmin()
  const existing = getById('users', id)
  if (!existing) throw new Error('user_not_found')
  const normalized = normalizeUserFields(fields, id)
  const updated = updateItem('users', id, normalized)
  if (!updated) throw new Error('user_not_found')
  return updated
}

export function deleteUser(id) {
  const currentUser = requireAdmin()
  const user = getById('users', id)
  if (!user) throw new Error('user_not_found')
  if (user.id === currentUser.id) throw new Error('user_current_account')

  const linkedToTickets = getAll('tickets').some(
    (ticket) =>
      ticket.createdBy === id ||
      ticket.assignedTo === id ||
      ticket.statusHistory?.some((entry) => entry.actorId === id) ||
      ticket.comments?.some(
        (comment) =>
          comment.authorId === id ||
          comment.author === id,
      ),
  )
  const linkedToEquipment = getAll('equipment').some(
    (equipment) => equipment.assignedToId === id,
  )
  const linkedToDepartment = getAll('departments').some(
    (department) => department.managerId === id,
  )

  if (linkedToTickets || linkedToEquipment || linkedToDepartment) {
    throw new Error('user_linked_records')
  }

  return deleteItem('users', id)
}

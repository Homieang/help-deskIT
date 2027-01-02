import {
  addItem,
  deleteItem,
  getAll,
  getById,
  updateItem,
} from './helpdeskStorage.js'
import { getCurrentUser } from './sessionService.js'

const priorities = ['low', 'medium', 'high', 'urgent']
const statuses = ['open', 'in_progress', 'resolved', 'closed']
const nextStatuses = {
  open: ['in_progress'],
  in_progress: ['resolved'],
  resolved: ['closed'],
  closed: [],
}

function requireUser() {
  const user = getCurrentUser()
  if (!user || !['admin', 'agent', 'employee'].includes(user.role)) {
    throw new Error('You must be signed in to access tickets.')
  }
  return user
}

function canManageTickets(user) {
  return user.role === 'admin' || user.role === 'agent'
}

function hideInternalNotes(ticket, user) {
  if (canManageTickets(user)) return ticket
  return {
    ...ticket,
    comments: (ticket.comments || []).filter((comment) => !comment.internal),
  }
}

function getAccessibleTicket(id, user) {
  const ticket = getById('tickets', id)
  if (!ticket || (!canManageTickets(user) && ticket.createdBy !== user.id)) {
    throw new Error('Ticket not found.')
  }
  return ticket
}

function validateTicketFields(ticket) {
  if (typeof ticket.title !== 'string' || ticket.title.trim().length < 5) {
    throw new Error('Ticket title must be at least 5 characters long.')
  }
  if (typeof ticket.description !== 'string' || !ticket.description.trim()) {
    throw new Error('Ticket description is required.')
  }
  if (!ticket.category || !getById('categories', ticket.category)) {
    throw new Error('Select a valid ticket category.')
  }
  if (!priorities.includes(ticket.priority)) {
    throw new Error('Select a valid ticket priority.')
  }
}

function validateAssignment(ticket, allowedInactiveDepartmentId = '') {
  if (ticket.assignedTo) {
    const assignee = getById('users', ticket.assignedTo)
    if (!assignee || !['admin', 'agent'].includes(assignee.role)) {
      throw new Error('Assigned user must be an administrator or agent.')
    }
  }

  if (ticket.department) {
    const department = getById('departments', ticket.department)
    if (!department) throw new Error('Select a valid department.')
    if (
      department.status === 'inactive' &&
      ticket.department !== allowedInactiveDepartmentId
    ) {
      throw new Error('Select an active department.')
    }
  }
  if (ticket.equipmentId && !getById('equipment', ticket.equipmentId)) {
    throw new Error('Select valid equipment or leave this field empty.')
  }
}

export function getTickets(scope = 'all') {
  const user = requireUser()
  const tickets = getAll('tickets')

  if (!canManageTickets(user) || scope === 'mine') {
    const ownedTickets = tickets.filter((ticket) => ticket.createdBy === user.id)
    if (canManageTickets(user)) return ownedTickets
    return ownedTickets.map((ticket) => hideInternalNotes(ticket, user))
  }
  return tickets
}

export function getTicket(id) {
  const user = requireUser()
  const ticket = getAccessibleTicket(id, user)
  return hideInternalNotes(ticket, user)
}

export function createTicket(fields) {
  const user = requireUser()
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
    throw new TypeError('Ticket fields must be an object.')
  }
  const isAdmin = user.role === 'admin'
  const createdBy = isAdmin ? fields.createdBy : user.id
  const requester = getById('users', createdBy)
  if (!requester) throw new Error('Select a valid ticket requester.')
  if (isAdmin && requester.role !== 'employee') {
    throw new Error('Tickets can only be created on behalf of an employee.')
  }

  const ticket = {
    id: `TCK-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: typeof fields.title === 'string' ? fields.title.trim() : '',
    description:
      typeof fields.description === 'string' ? fields.description.trim() : '',
    category: fields.category,
    priority: isAdmin ? fields.priority : fields.priority || 'medium',
    status: 'open',
    createdBy,
    assignedTo: isAdmin ? fields.assignedTo || '' : '',
    department: isAdmin
      ? fields.department || requester.departmentId || ''
      : user.departmentId || '',
    equipmentId: fields.equipmentId || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    resolvedAt: '',
    comments: [],
    statusHistory: [],
  }

  validateTicketFields(ticket)
  validateAssignment(
    ticket,
    user.role === 'employee' ? user.departmentId || '' : '',
  )
  ticket.statusHistory.push({
    status: 'open',
    date: ticket.createdAt,
    actorId: user.id,
  })

  return addItem('tickets', ticket)
}

export function updateTicket(id, changes) {
  const user = requireUser()
  const managesTickets = canManageTickets(user)
  const ticket = getAccessibleTicket(id, user)
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)) {
    throw new TypeError('Ticket updates must be an object.')
  }

  if (!managesTickets && ticket.status !== 'open') {
    throw new Error('Only open tickets can be edited by employees.')
  }

  const allowedFields =
    managesTickets
      ? [
          'title',
          'description',
          'category',
          'priority',
          'status',
          'assignedTo',
          'department',
          'equipmentId',
        ]
      : ['title', 'description', 'category', 'priority', 'equipmentId']
  if (user.role === 'admin') allowedFields.push('createdBy')
  const forbiddenFields = Object.keys(changes).filter(
    (field) => !allowedFields.includes(field),
  )

  if (forbiddenFields.length > 0) {
    throw new Error('You are not allowed to change these ticket fields.')
  }

  const updatedTicket = { ...ticket, ...changes }
  validateTicketFields(updatedTicket)
  validateAssignment(updatedTicket, ticket.department)

  const now = new Date().toISOString()
  if (changes.createdBy && changes.createdBy !== ticket.createdBy) {
    const requester = getById('users', changes.createdBy)
    if (!requester || requester.role !== 'employee') {
      throw new Error('Select a valid employee requester.')
    }
    if (!changes.department) updatedTicket.department = requester.departmentId || ''
  }

  if (changes.status && changes.status !== ticket.status) {
    if (!statuses.includes(changes.status)) {
      throw new Error('Select a valid ticket status.')
    }
    if (!nextStatuses[ticket.status]?.includes(changes.status)) {
      throw new Error(`Ticket status cannot move from ${ticket.status} to ${changes.status}.`)
    }
    updatedTicket.statusHistory = [
      ...(ticket.statusHistory || []),
      { status: changes.status, date: now, actorId: user.id },
    ]
    if (changes.status === 'resolved') updatedTicket.resolvedAt = now
  }

  updatedTicket.updatedAt = now
  return hideInternalNotes(updateItem('tickets', id, updatedTicket), user)
}

export function deleteTicket(id) {
  const user = requireUser()
  if (!canManageTickets(user)) {
    throw new Error('Only support agents and administrators can delete tickets.')
  }
  getAccessibleTicket(id, user)
  return deleteItem('tickets', id)
}

export function addTicketComment(id, text, internal = false) {
  const user = requireUser()
  const ticket = getAccessibleTicket(id, user)
  const managesTickets = canManageTickets(user)
  if (typeof text !== 'string') throw new TypeError('Comment must be text.')
  if (!managesTickets && ticket.status === 'closed') {
    throw new Error('Closed tickets are read-only for employees.')
  }
  const commentText = text.trim()
  if (!commentText) throw new Error('Comment cannot be empty.')
  if (internal && !managesTickets) {
    throw new Error('Only support agents and administrators can add internal notes.')
  }

  const comment = {
    id: `comment-${Date.now()}`,
    authorId: user.id,
    text: commentText,
    date: new Date().toISOString(),
    internal,
  }
  const updatedTicket = updateItem('tickets', id, {
    comments: [...(ticket.comments || []), comment],
    updatedAt: comment.date,
  })
  return hideInternalNotes(updatedTicket, user)
}

import seedData from '../data/seedData.js'

export const STORAGE_KEY = 'helpdesk-it-data'

function copy(value) {
  return JSON.parse(JSON.stringify(value))
}

function getStorage() {
  try {
    return window.localStorage
  } catch {
    throw new Error('Local storage is unavailable in this browser.')
  }
}

function validateCollection(collection) {
  if (typeof collection !== 'string' || !collection.trim()) {
    throw new TypeError('Collection name must be a non-empty string.')
  }
}

function validateId(id) {
  if (id === undefined || id === null) {
    throw new TypeError('A record ID is required.')
  }
}

function validateRecord(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    throw new TypeError('A record must be an object.')
  }
}

function normalizeTicket(ticket, index, data) {
  const defaultTicket = seedData.tickets[index % seedData.tickets.length]
  const createdBy = ticket.createdBy || ticket.requesterId || defaultTicket.createdBy
  const requester = data.users.find((user) => user.id === createdBy)
  const status = String(ticket.status || 'open')
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
  const priority = String(ticket.priority || 'medium').toLowerCase()
  const createdAt = ticket.createdAt || new Date().toISOString()
  const updatedAt = ticket.updatedAt || ticket.resolvedAt || createdAt
  const category =
    ticket.category || ticket.categoryId || defaultTicket.category
  const department =
    ticket.department ||
    ticket.departmentId ||
    requester?.departmentId ||
    data.departments.find((item) => item.name === requester?.department)?.id ||
    data.departments[0]?.id ||
    ''
  const assignedTo = ticket.assignedTo ?? ticket.assigneeId ?? ''
  const resolvedAt =
    ticket.resolvedAt ||
    (['resolved', 'closed'].includes(status) ? updatedAt : '')
  const comments = Array.isArray(ticket.comments)
    ? ticket.comments.map((comment) => ({
        id: comment.id || createId(),
        authorId: comment.authorId || comment.author || createdBy,
        text: comment.text || '',
        date: comment.date || comment.createdAt || createdAt,
        internal: Boolean(comment.internal),
      }))
    : []
  const statusHistory = Array.isArray(ticket.statusHistory)
    ? ticket.statusHistory
    : createStatusHistory(status, createdAt, updatedAt, resolvedAt, createdBy)
  const {
    subject,
    requesterId,
    assigneeId,
    categoryId,
    departmentId,
    ...remainingFields
  } = ticket
  const normalized = {
    ...remainingFields,
    id: ticket.id || `TCK-${String(index + 1).padStart(3, '0')}`,
    title: ticket.title || subject || '',
    description: ticket.description || '',
    category,
    priority: priority === 'normal' ? 'medium' : priority,
    status,
    createdBy,
    assignedTo,
    department,
    equipmentId: ticket.equipmentId || '',
    createdAt,
    updatedAt,
    resolvedAt,
    comments,
    statusHistory,
  }
  const changed =
    Boolean(subject || requesterId || assigneeId || categoryId || departmentId) ||
    !ticket.title ||
    !ticket.category ||
    priority === 'normal' ||
    !ticket.createdBy ||
    ticket.assignedTo === undefined ||
    !ticket.department ||
    !ticket.updatedAt ||
    !ticket.comments ||
    !ticket.statusHistory

  return { ticket: normalized, changed }
}

function createStatusHistory(status, createdAt, updatedAt, resolvedAt, actorId) {
  const history = [{ status: 'open', date: createdAt, actorId }]

  if (status !== 'open') {
    history.push({ status: 'in_progress', date: updatedAt, actorId })
  }
  if (status === 'resolved' || status === 'closed') {
    history.push({ status: 'resolved', date: resolvedAt, actorId })
  }
  if (status === 'closed') {
    history.push({ status: 'closed', date: updatedAt, actorId })
  }

  return history
}

function readData() {
  const storage = getStorage()
  const savedData = storage.getItem(STORAGE_KEY)

  if (savedData === null) {
    const initialData = copy(seedData)
    storage.setItem(STORAGE_KEY, JSON.stringify(initialData))
    return initialData
  }

  let data
  try {
    data = JSON.parse(savedData)
  } catch (error) {
    throw new Error('Helpdesk data in local storage is not valid JSON.', {
      cause: error,
    })
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new TypeError('Helpdesk data must contain collections.')
  }

  for (const [name, records] of Object.entries(data)) {
    if (!Array.isArray(records)) {
      throw new TypeError(`The "${name}" collection must be an array.`)
    }
  }

  let updated = false
  for (const [name, records] of Object.entries(seedData)) {
    if (!(name in data)) {
      data[name] =
        name === 'equipment' && Array.isArray(data.assets)
          ? data.assets
          : copy(records)
      updated = true
    }
  }

  data.users = data.users.map((user) => {
    let normalized = user
    if (user.role === 'user') {
      updated = true
      normalized = { ...normalized, role: 'employee' }
    }
    if (user.id === 'user-001' && user.email === 'alex.morgan@example.com') {
      updated = true
      normalized = { ...normalized, email: 'admin@app.com' }
    }
    if (user.id === 'user-003' && user.email === 'jamie.chen@example.com') {
      updated = true
      normalized = { ...normalized, email: 'user@app.com' }
    }
    return normalized
  })

  data.tickets = data.tickets.map((ticket, index) => {
    const result = normalizeTicket(ticket, index, data)
    updated = updated || result.changed
    return result.ticket
  })

  if (updated) writeData(data)
  return data
}

function writeData(data) {
  getStorage().setItem(STORAGE_KEY, JSON.stringify(data))
}

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function initializeData() {
  return copy(readData())
}

export function getAll(collection) {
  validateCollection(collection)
  return copy(readData()[collection] || [])
}

export function getById(collection, id) {
  validateCollection(collection)
  validateId(id)
  return getAll(collection).find((record) => record.id === id) || null
}

export function addItem(collection, record) {
  validateCollection(collection)
  validateRecord(record)

  const data = readData()
  const records = data[collection] || []
  const newRecord = { ...record, id: record.id ?? createId() }

  if (typeof newRecord.id !== 'string' || !newRecord.id.trim()) {
    throw new TypeError('Record ID must be a non-empty string.')
  }
  if (records.some((item) => item.id === newRecord.id)) {
    throw new Error(`Record "${newRecord.id}" already exists in "${collection}".`)
  }

  data[collection] = [...records, newRecord]
  writeData(data)
  return copy(newRecord)
}

export function updateItem(collection, id, updates) {
  validateCollection(collection)
  validateId(id)
  validateRecord(updates)
  if (updates.id !== undefined && updates.id !== id) {
    throw new TypeError('Record IDs cannot be changed.')
  }

  const data = readData()
  const records = data[collection] || []
  const currentRecord = records.find((record) => record.id === id)
  if (!currentRecord) return null

  const updatedRecord = { ...currentRecord, ...updates, id }
  data[collection] = records.map((record) =>
    record.id === id ? updatedRecord : record,
  )

  writeData(data)
  return copy(updatedRecord)
}

export function deleteItem(collection, id) {
  validateCollection(collection)
  validateId(id)

  const data = readData()
  const records = data[collection] || []
  const remainingRecords = records.filter((record) => record.id !== id)
  if (remainingRecords.length === records.length) return false

  data[collection] = remainingRecords
  writeData(data)
  return true
}

export function resetData() {
  const initialData = copy(seedData)
  writeData(initialData)
  return copy(initialData)
}

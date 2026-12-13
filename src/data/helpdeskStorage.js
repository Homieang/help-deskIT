import seedData from './seedData.js'

export const STORAGE_KEY = 'helpdesk-it-data'

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function getStorage() {
  try {
    return window.localStorage
  } catch (error) {
    throw new Error(`Local storage is unavailable: ${error.message}`, { cause: error })
  }
}

function validateCollectionName(collection) {
  if (typeof collection !== 'string' || collection.trim() === '') {
    throw new TypeError('Collection name must be a non-empty string.')
  }
}

function validateRecord(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    throw new TypeError('Data must be a plain object.')
  }
}

function readData() {
  const storage = getStorage()
  const storedValue = storage.getItem(STORAGE_KEY)

  if (storedValue === null) {
    const initialData = clone(seedData)
    storage.setItem(STORAGE_KEY, JSON.stringify(initialData))
    return initialData
  }

  let data
  try {
    data = JSON.parse(storedValue)
  } catch (error) {
    throw new Error(`Helpdesk data could not be parsed: ${error.message}`, { cause: error })
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new TypeError('Stored Helpdesk data must be an object of collections.')
  }

  for (const [collection, records] of Object.entries(data)) {
    if (!Array.isArray(records)) {
      throw new TypeError(`Stored collection "${collection}" must be an array.`)
    }
  }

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
  return clone(readData())
}

export function getAll(collection) {
  validateCollectionName(collection)
  const data = readData()
  return clone(data[collection] || [])
}

export function getById(collection, id) {
  validateCollectionName(collection)
  if (id === undefined || id === null) {
    throw new TypeError('A record ID is required.')
  }

  const record = readData()[collection]?.find((item) => item.id === id)
  return record ? clone(record) : null
}

export function addItem(collection, record) {
  validateCollectionName(collection)
  validateRecord(record)

  const data = readData()
  const records = data[collection] || []
  const newRecord = { ...record, id: record.id ?? createId() }

  if (typeof newRecord.id !== 'string' || newRecord.id.trim() === '') {
    throw new TypeError('Record ID must be a non-empty string.')
  }
  if (records.some((item) => item.id === newRecord.id)) {
    throw new Error(`Record "${newRecord.id}" already exists in "${collection}".`)
  }

  data[collection] = [...records, newRecord]
  writeData(data)
  return clone(newRecord)
}

export function updateItem(collection, id, updates) {
  validateCollectionName(collection)
  if (id === undefined || id === null) {
    throw new TypeError('A record ID is required.')
  }
  validateRecord(updates)
  if (updates.id !== undefined && updates.id !== id) {
    throw new TypeError('Record IDs cannot be changed.')
  }

  const data = readData()
  const records = data[collection] || []
  const recordIndex = records.findIndex((item) => item.id === id)
  if (recordIndex === -1) return null

  const updatedRecord = { ...records[recordIndex], ...updates, id }
  data[collection] = records.map((item, index) =>
    index === recordIndex ? updatedRecord : item,
  )
  writeData(data)
  return clone(updatedRecord)
}

export function deleteItem(collection, id) {
  validateCollectionName(collection)
  if (id === undefined || id === null) {
    throw new TypeError('A record ID is required.')
  }

  const data = readData()
  const records = data[collection] || []
  const remainingRecords = records.filter((item) => item.id !== id)
  if (remainingRecords.length === records.length) return false

  data[collection] = remainingRecords
  writeData(data)
  return true
}

export function resetData() {
  const initialData = clone(seedData)
  writeData(initialData)
  return clone(initialData)
}

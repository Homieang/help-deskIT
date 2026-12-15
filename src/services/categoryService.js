import {
  addItem,
  deleteItem,
  getAll,
  getById,
  updateItem,
} from './helpdeskStorage.js'
import { getCurrentUser } from './sessionService.js'

function requireAdmin() {
  const currentUser = getCurrentUser()
  if (!currentUser || currentUser.role !== 'admin') {
    throw new Error('admin_only')
  }
}

function validateCategory(fields, currentId) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
    throw new TypeError('category_fields_invalid')
  }
  const name = typeof fields.name === 'string' ? fields.name.trim() : ''
  if (!name || name.length > 80) throw new Error('category_name_invalid')

  const categories = getAll('categories')
  if (
    categories.some(
      (category) =>
        category.id !== currentId &&
        String(category.name || '').trim().toLocaleLowerCase() ===
          name.toLocaleLowerCase(),
    )
  ) {
    throw new Error('category_name_exists')
  }
  return name
}

function createCategoryId(name, categories) {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const base = `category-${slug || 'custom'}`
  let candidate = base
  let suffix = 2
  while (categories.some((category) => category.id === candidate)) {
    candidate = `${base}-${suffix}`
    suffix += 1
  }
  return candidate
}

export function getCategories() {
  requireAdmin()
  return getAll('categories')
}

export function createCategory(fields) {
  requireAdmin()
  const name = validateCategory(fields)
  const categories = getAll('categories')
  return addItem('categories', {
    id: createCategoryId(name, categories),
    name,
  })
}

export function updateCategory(id, fields) {
  requireAdmin()
  if (!getById('categories', id)) throw new Error('category_not_found')
  const name = validateCategory(fields, id)
  const updated = updateItem('categories', id, { name })
  if (!updated) throw new Error('category_not_found')
  return updated
}

export function deleteCategory(id) {
  requireAdmin()
  if (!getById('categories', id)) throw new Error('category_not_found')
  if (getAll('tickets').some((ticket) => ticket.category === id)) {
    throw new Error('category_linked_tickets')
  }
  return deleteItem('categories', id)
}

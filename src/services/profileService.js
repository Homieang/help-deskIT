import { getAll, updateItem } from './helpdeskStorage.js'
import { getCurrentUser } from './sessionService.js'

const AUTH_STORAGE_KEY = 'helpdesk-it-auth'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function updateCurrentUserProfile(fields) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
    throw new TypeError('profileFieldsInvalid')
  }

  const user = getCurrentUser()
  if (!user) throw new Error('profileUserNotFound')

  const name = typeof fields.name === 'string' ? fields.name.trim() : ''
  const email =
    typeof fields.email === 'string' ? fields.email.trim().toLowerCase() : ''
  const avatar = typeof fields.avatar === 'string' ? fields.avatar : ''

  if (name.length < 2 || name.length > 100) {
    throw new Error('profileNameInvalid')
  }
  if (!EMAIL_PATTERN.test(email)) throw new Error('profileEmailInvalid')
  if (
    getAll('users').some(
      (candidate) =>
        candidate.id !== user.id &&
        String(candidate.email || '').trim().toLowerCase() === email,
    )
  ) {
    throw new Error('profileEmailExists')
  }

  const updatedUser = updateItem('users', user.id, { name, email, avatar })
  if (!updatedUser) throw new Error('profileUserNotFound')

  for (const storage of [window.localStorage, window.sessionStorage]) {
    const savedSession = storage.getItem(AUTH_STORAGE_KEY)
    if (!savedSession) continue

    const session = JSON.parse(savedSession)
    if (session.userId === user.id || session.email === user.email) {
      storage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ ...session, userId: user.id, email }),
      )
    }
  }

  return updatedUser
}

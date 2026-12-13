import { getAll } from './helpdeskStorage.js'

const AUTH_STORAGE_KEY = 'helpdesk-it-auth'

function readSession() {
  const savedSession =
    window.localStorage.getItem(AUTH_STORAGE_KEY) ||
    window.sessionStorage.getItem(AUTH_STORAGE_KEY)
  if (!savedSession) return null

  try {
    return JSON.parse(savedSession)
  } catch (error) {
    throw new Error('The saved sign-in session is invalid.', { cause: error })
  }
}

export function getCurrentUser() {
  const session = readSession()
  if (!session) return null

  const users = getAll('users')
  return (
    users.find(
      (user) =>
        user.id === session.userId ||
        (session.email && user.email === session.email),
    ) || null
  )
}

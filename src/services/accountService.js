import { addItem, getAll } from './helpdeskStorage.js'
import { demoAccounts } from '../data/demoAccounts.js'

const AUTH_STORAGE_KEY = 'helpdesk-it-auth'
const allowedRoles = ['admin', 'agent', 'employee']

function currentSession() {
  try {
    const saved =
      window.localStorage.getItem(AUTH_STORAGE_KEY) ||
      window.sessionStorage.getItem(AUTH_STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

function normalizeEmail(email) {
  return email.trim().toLowerCase()
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(hex) {
  return new Uint8Array(hex.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)))
}

async function hashPassword(password, salt) {
  if (!globalThis.crypto?.subtle || !globalThis.crypto?.getRandomValues) {
    throw new Error('password_encryption_unavailable')
  }
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const hash = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(salt),
      iterations: 120000,
      hash: 'SHA-256',
    },
    key,
    256,
  )
  return bytesToHex(new Uint8Array(hash))
}

function createSalt() {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('password_encryption_unavailable')
  }
  return bytesToHex(globalThis.crypto.getRandomValues(new Uint8Array(16)))
}

export async function registerAccount({
  name,
  email,
  password,
  role,
  departmentId = '',
}) {
  const normalizedName = typeof name === 'string' ? name.trim() : ''
  const normalizedEmail =
    typeof email === 'string' ? normalizeEmail(email) : ''
  if (normalizedName.length < 2) throw new Error('name_invalid')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('email_invalid')
  }
  if (typeof password !== 'string' || password.length < 8) {
    throw new Error('password_too_short')
  }

  const isAdmin = currentSession()?.role === 'admin'
  if (isAdmin && !allowedRoles.includes(role)) {
    throw new Error('role_invalid')
  }
  const selectedDepartmentId =
    isAdmin && typeof departmentId === 'string' ? departmentId.trim() : ''
  if (
    selectedDepartmentId &&
    !getAll('departments').some(
      (department) => department.id === selectedDepartmentId,
    )
  ) {
    throw new Error('department_invalid')
  }
  const accountRole = isAdmin ? role : 'employee'
  const reservedDemoEmail = demoAccounts.some(
    (account) => normalizeEmail(account.email) === normalizedEmail,
  )
  const emailExists = getAll('users').some(
    (user) => normalizeEmail(user.email || '') === normalizedEmail,
  )
  if (reservedDemoEmail || emailExists) throw new Error('email_exists')

  const passwordSalt = createSalt()
  const passwordHash = await hashPassword(password, passwordSalt)
  const user = addItem('users', {
    name: normalizedName,
    email: normalizedEmail,
    role: accountRole,
    departmentId: selectedDepartmentId,
    passwordSalt,
    passwordHash,
  })

  return { id: user.id, name: user.name, email: user.email, role: user.role }
}

export async function authenticateAccount(email, password) {
  const normalizedEmail = normalizeEmail(email)
  const users = getAll('users')
  const demoAccount = demoAccounts.find(
    (account) => {
      const profile = users.find((user) => user.id === account.userId)
      return (
        normalizeEmail(profile?.email || account.email) === normalizedEmail &&
        account.password === password
      )
    },
  )
  if (demoAccount) {
    const profile =
      users.find((user) => user.id === demoAccount.userId) ||
      users.find((user) => normalizeEmail(user.email || '') === normalizedEmail)
    return {
      userId: profile?.id || '',
      email: profile?.email || demoAccount.email,
      role: demoAccount.role,
      signedInAt: new Date().toISOString(),
    }
  }

  const user = getAll('users').find(
    (candidate) => normalizeEmail(candidate.email || '') === normalizedEmail,
  )
  if (!user?.passwordHash || !user.passwordSalt) return null

  const passwordHash = await hashPassword(password, user.passwordSalt)
  if (passwordHash !== user.passwordHash) return null

  return {
    userId: user.id,
    email: user.email,
    role: user.role === 'user' ? 'employee' : user.role,
    signedInAt: new Date().toISOString(),
  }
}

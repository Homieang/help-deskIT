import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Authentification.css'
import { authenticateAccount, registerAccount } from '../services/accountService.js'
import { demoAccounts } from '../data/demoAccounts.js'
import {
  getLanguagePreference,
  saveLanguagePreference,
  translations,
} from '../i18n/translations.js'
import Brand from '../components/Brand.jsx'
import LanguageSwitcher from '../components/LanguageSwitcher.jsx'

const AUTH_STORAGE_KEY = 'helpdesk-it-auth'

function readSavedAccount() {
  try {
    const savedValue =
      window.localStorage.getItem(AUTH_STORAGE_KEY) ||
      window.sessionStorage.getItem(AUTH_STORAGE_KEY)
    if (!savedValue) return { account: null, storageError: false }

    const account = JSON.parse(savedValue)
    if (
      typeof account.email === 'string' &&
      ['admin', 'user', 'employee', 'agent'].includes(account.role)
    ) {
      return { account, storageError: false }
    }

    return { account: null, storageError: false }
  } catch {
    return { account: null, storageError: true }
  }
}

function Authentification() {
  const navigate = useNavigate()
  const [savedAccount] = useState(readSavedAccount)
  const [language, setLanguage] = useState('en')
  const [isRegistering, setIsRegistering] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [registrationRole, setRegistrationRole] = useState('employee')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(() => {
    if (savedAccount.account) {
      return {
        type: 'success',
        text: `${translations.en.signInSuccess} ${savedAccount.account.email}.`,
      }
    }
    if (savedAccount.storageError) {
      return { type: 'error', text: translations.en.storageError }
    }
    return null
  })
  const [signedInAccount, setSignedInAccount] = useState(savedAccount.account)
  const text = translations[language]
  const isRtl = language === 'ar'

  function handleLanguageChange(nextLanguage) {
    saveLanguagePreference(nextLanguage)
    setLanguage(nextLanguage)
    setErrors({})
    setMessage(null)
  }

  function toggleRegistration() {
    setIsRegistering((current) => !current)
    setErrors({})
    setMessage(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {}
    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedEmail) {
      nextErrors.email = text.emailRequired
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = text.emailInvalid
    }

    if (!password) {
      nextErrors.password = text.passwordRequired
    }

    setErrors(nextErrors)
    setMessage(null)

    if (Object.keys(nextErrors).length > 0) return

    let user
    try {
      user = await authenticateAccount(normalizedEmail, password)
    } catch (error) {
      const errorText =
        error.message === 'password_encryption_unavailable'
          ? text.encryptionUnavailable
          : text.authServiceError
      setMessage({ type: 'error', text: errorText })
      return
    }

    if (!user) {
      setMessage({ type: 'error', text: text.credentialsInvalid })
      return
    }

    try {
      const storage = remember ? window.localStorage : window.sessionStorage
      storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
      const otherStorage = remember ? window.sessionStorage : window.localStorage
      otherStorage.removeItem(AUTH_STORAGE_KEY)
      setSignedInAccount(user)
      setMessage({ type: 'success', text: `${text.signInSuccess} ${user.email}.` })
      navigate('/dashboard')
    } catch {
      setMessage({ type: 'error', text: text.storageError })
    }
  }

  async function handleRegistration(event) {
    event.preventDefault()

    const nextErrors = {}
    if (fullName.trim().length < 2) nextErrors.fullName = text.nameRequired
    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail) {
      nextErrors.email = text.emailRequired
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = text.emailInvalid
    }
    if (password.length < 8) nextErrors.password = text.passwordTooShort
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = text.passwordMismatch
    }
    setErrors(nextErrors)
    setMessage(null)
    if (Object.keys(nextErrors).length > 0) return

    try {
      const account = await registerAccount({
        name: fullName,
        email: normalizedEmail,
        password,
        role: registrationRole,
      })
      setEmail(account.email)
      setPassword('')
      setConfirmPassword('')
      setIsRegistering(false)
      setMessage({ type: 'success', text: text.accountCreated })
    } catch (error) {
      const messageKey = {
        email_exists: 'emailExists',
        email_invalid: 'emailInvalid',
        name_invalid: 'nameRequired',
        password_too_short: 'passwordTooShort',
        role_invalid: 'roleInvalid',
        password_encryption_unavailable: 'encryptionUnavailable',
      }[error.message]
      setMessage({
        type: 'error',
        text: messageKey ? text[messageKey] : text.registrationFailed,
      })
    }
  }

  function handleSignOut() {
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY)
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY)
      setSignedInAccount(null)
      setMessage({ type: 'success', text: text.signedOut })
    } catch {
      setMessage({ type: 'error', text: text.storageError })
    }
  }

  return (
    <main className="login-layout" dir={isRtl ? 'rtl' : 'ltr'} lang={language}>
      <section className="form-panel" aria-labelledby="login-title">
        <div className="form-shell">
          <header className="topbar">
            <Brand />
            <LanguageSwitcher
              language={language}
              onChange={handleLanguageChange}
            />
          </header>

          <div className="form-content">
            <div className="heading-block">
              <span className="eyebrow">HELPDESK IT</span>
              <h1 id="login-title">
                {isRegistering ? text.createAccountHeading : text.welcome}
              </h1>
              <p>{isRegistering ? text.createAccountSubtitle : text.subtitle}</p>
            </div>

            <form
              className="login-form"
              noValidate
              onSubmit={isRegistering ? handleRegistration : handleSubmit}
            >
              {isRegistering && (
                <div className="field-group">
                  <label htmlFor="full-name">
                    {text.fullName}<span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    autoComplete="name"
                    aria-describedby={errors.fullName ? 'name-error' : undefined}
                    aria-invalid={Boolean(errors.fullName)}
                    id="full-name"
                    maxLength="100"
                    name="fullName"
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder={text.fullNamePlaceholder}
                    required
                    value={fullName}
                  />
                  <span className="field-error" id="name-error" role="alert">
                    {errors.fullName || ''}
                  </span>
                </div>
              )}

              <div className="field-group">
                <label htmlFor="email">
                  {text.email}<span className="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  autoComplete="email"
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  aria-invalid={Boolean(errors.email)}
                  id="email"
                  name="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={text.emailPlaceholder}
                  type="email"
                  value={email}
                />
                <span className="field-error" id="email-error" role="alert">
                  {errors.email || ''}
                </span>
              </div>

              <div className="field-group">
                <label htmlFor="password">
                  {text.password}<span className="required-mark" aria-hidden="true">*</span>
                </label>
                <div className="password-wrap">
                  <input
                    autoComplete={isRegistering ? 'new-password' : 'current-password'}
                    minLength={isRegistering ? 8 : undefined}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    aria-invalid={Boolean(errors.password)}
                    id="password"
                    name="password"
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={text.passwordPlaceholder}
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                  />
                  <button
                    aria-label={showPassword ? text.hidePassword : text.showPassword}
                    className="visibility-toggle"
                    onClick={() => setShowPassword((visible) => !visible)}
                    type="button"
                  >
                    {showPassword ? (
                      <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                        <path d="M9.9 5.2A10.7 10.7 0 0112 5c5.5 0 9 7 9 7a15.7 15.7 0 01-3 3.7M6.2 6.2C3.9 7.7 2 12 2 12s3.5 7 10 7a9.9 9.9 0 004.1-.9" />
                      </svg>
                    ) : (
                      <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                <span className="field-error" id="password-error" role="alert">
                  {errors.password || ''}
                </span>
              </div>

              {isRegistering && (
                <div className="field-group">
                  <label htmlFor="confirm-password">
                    {text.confirmPassword}<span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    autoComplete="new-password"
                    aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    id="confirm-password"
                    name="confirmPassword"
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder={text.confirmPasswordPlaceholder}
                    required
                    type="password"
                    value={confirmPassword}
                  />
                  <span className="field-error" id="confirm-password-error" role="alert">
                    {errors.confirmPassword || ''}
                  </span>
                </div>
              )}

              {isRegistering && signedInAccount?.role === 'admin' && (
                <div className="field-group">
                  <label htmlFor="account-role">{text.role}</label>
                  <select
                    id="account-role"
                    onChange={(event) => setRegistrationRole(event.target.value)}
                    value={registrationRole}
                  >
                    <option value="employee">{text.roleEmployee}</option>
                    <option value="agent">{text.roleAgent}</option>
                    <option value="admin">{text.roleAdmin}</option>
                  </select>
                  <span className="field-hint">{text.adminRoleHint}</span>
                </div>
              )}
              {isRegistering && signedInAccount?.role !== 'admin' && (
                <p className="field-hint default-role-hint">{text.defaultEmployeeHint}</p>
              )}

              {!isRegistering && (
                <div className="form-options">
                  <label className="remember-option" htmlFor="remember">
                    <input
                      checked={remember}
                      id="remember"
                      onChange={(event) => setRemember(event.target.checked)}
                      type="checkbox"
                    />
                    <span>{text.remember}</span>
                  </label>
                  <button
                    className="text-link"
                    onClick={() => setMessage({ type: 'info', text: text.resetNotice })}
                    type="button"
                  >
                    {text.forgot}
                  </button>
                </div>
              )}

              <button className="submit-button" type="submit">
                {isRegistering ? text.createAccountAction : text.login}
              </button>
              <p className="account-mode-switch">
                {isRegistering ? text.alreadyAccount : text.noAccount}
                {' '}
                <button className="text-link" onClick={toggleRegistration} type="button">
                  {isRegistering ? text.signInLink : text.signUpLink}
                </button>
              </p>
              <div aria-live="polite" className={`form-message ${message ? `message-${message.type}` : ''}`}>
                {message?.text || ''}
                {signedInAccount && message?.type === 'success' && (
                  <button className="sign-out-button" onClick={handleSignOut} type="button">
                    {text.signOut}
                  </button>
                )}
              </div>
            </form>

            {!isRegistering && (
            <aside className="demo-card" aria-label={text.demoTitle}>
              <div className="demo-card-heading">
                <span className="demo-icon" aria-hidden="true">i</span>
                <div>
                  <h2>{text.demoTitle}</h2>
                  <p>{text.demoHint}</p>
                </div>
              </div>
              <div className="demo-accounts">
                {demoAccounts.map((account) => (
                  <div className="demo-account" key={account.role}>
                    <span className="demo-role">{text[account.label]}</span>
                    <code>{account.email}</code>
                    <code>{account.password}</code>
                  </div>
                ))}
              </div>
            </aside>
            )}
          </div>

          <footer className="form-footer">
            <span className="status-dot" aria-hidden="true" />
            <span>IT support portal</span>
            <span className="footer-divider" aria-hidden="true">·</span>
            <span>Secure sign in</span>
          </footer>
        </div>
      </section>

      <section className="art-panel" aria-label="Helpdesk IT illustration">
        <div className="art-grid" aria-hidden="true">
          <span className="shape shape-orbit" />
          <span className="shape shape-sun" />
          <span className="shape shape-triangle" />
          <span className="shape shape-cyan" />
          <span className="shape shape-semicircle" />
          <span className="shape shape-lines" />
          <span className="shape shape-coral" />
          <span className="shape shape-ring" />
          <span className="shape shape-diamond" />
          <span className="shape shape-violet" />
          <span className="shape shape-arc" />
          <span className="shape shape-cross" />
        </div>
        <div className="art-copy">
          <span className="art-kicker">YOUR WORK, IN GOOD HANDS</span>
          <h2>{text.artworkTitle}</h2>
          <p>{text.artworkText}</p>
          <div className="art-pagination" aria-hidden="true">
            <span className="pagination-active" />
            <span />
            <span />
          </div>
        </div>
        <span className="art-caption">HELPDESK IT <span>·</span> TICKET MANAGEMENT</span>
      </section>
    </main>
  )
}

export default Authentification

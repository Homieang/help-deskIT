import { useMemo, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Brand from './Brand.jsx'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import { DashboardSettingsContext } from '../contexts/DashboardSettingsContext.jsx'
import {
  getLanguagePreference,
  saveLanguagePreference,
  translate,
} from '../i18n/translations.js'
import { getAll, resetData } from '../services/helpdeskStorage.js'
import { updateCurrentUserProfile } from '../services/profileService.js'
import '../pages/Dashboard.css'

const THEME_STORAGE_KEY = 'helpdesk-it-theme'
const AUTH_STORAGE_KEY = 'helpdesk-it-auth'
const MAX_PROFILE_PHOTO_SIZE = 5 * 1024 * 1024
const PROFILE_ERROR_KEYS = new Set([
  'profileFieldsInvalid',
  'profileUserNotFound',
  'profileNameInvalid',
  'profileEmailInvalid',
  'profileEmailExists',
  'profilePhotoInvalid',
  'profilePhotoTooLarge',
  'profilePhotoReadFailed',
  'profilePhotoProcessFailed',
])

function createProfilePhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('profilePhotoInvalid')
  }
  if (file.size > MAX_PROFILE_PHOTO_SIZE) {
    throw new Error('profilePhotoTooLarge')
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('profilePhotoReadFailed'))
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('profilePhotoReadFailed'))
        return
      }

      const image = new Image()
      image.onerror = () => reject(new Error('profilePhotoReadFailed'))
      image.onload = () => {
        const size = 256
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('profilePhotoProcessFailed'))
          return
        }

        const scale = Math.max(size / image.naturalWidth, size / image.naturalHeight)
        const width = image.naturalWidth * scale
        const height = image.naturalHeight * scale
        context.fillStyle = '#fff'
        context.fillRect(0, 0, size, size)
        context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height)

        try {
          resolve(canvas.toDataURL('image/jpeg', 0.82))
        } catch {
          reject(new Error('profilePhotoProcessFailed'))
        }
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

function ProfileAvatar({ avatar, className, name }) {
  const initial = name?.trim()?.[0]?.toUpperCase() || 'G'
  return (
    <span className={className}>
      {avatar ? <img alt="" src={avatar} /> : initial}
    </span>
  )
}

function readThemePreference() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
      ? 'dark'
      : 'light'
  } catch {
    return 'light'
  }
}

function readSignedInAccount() {
  try {
    const savedAccount =
      window.localStorage.getItem(AUTH_STORAGE_KEY) ||
      window.sessionStorage.getItem(AUTH_STORAGE_KEY)
    return savedAccount ? JSON.parse(savedAccount) : null
  } catch {
    return null
  }
}

function readProfileData() {
  try {
    return { users: getAll('users'), departments: getAll('departments') }
  } catch {
    return { users: [], departments: [] }
  }
}

function DashboardLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [language, setLanguage] = useState(getLanguagePreference)
  const [theme, setTheme] = useState(readThemePreference)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [dataVersion, setDataVersion] = useState(0)
  const [layoutMessage, setLayoutMessage] = useState(null)
  const [signedInAccount, setSignedInAccount] = useState(readSignedInAccount)
  const [profileData, setProfileData] = useState(readProfileData)
  const [profileForm, setProfileForm] = useState({ name: '', email: '', avatar: '' })
  const [profileError, setProfileError] = useState('')
  const [profileSaved, setProfileSaved] = useState(false)
  const direction = language === 'ar' ? 'rtl' : 'ltr'
  const t = (key) => translate(language, `dashboard.${key}`)
  const profileUser = profileData.users.find(
    (user) =>
      user.id === signedInAccount?.userId ||
      user.email === signedInAccount?.email,
  )
  const profileDepartment = profileData.departments.find(
    (department) => department.id === profileUser?.departmentId,
  )
  const profileName =
    profileUser?.name || signedInAccount?.email?.split('@')[0] || t('guest')
  const profileRole = signedInAccount?.role
    ? translate(language, signedInAccount.role)
    : t('guest')
  const isDashboardActive = location.pathname === '/dashboard'
  const isTicketsActive = location.pathname.startsWith('/tickets')
  const isDepartmentsActive = location.pathname.startsWith('/departments')
  const isUsersActive = location.pathname.startsWith('/users')
  const isCategoriesActive = location.pathname.startsWith('/categories')
  const isEquipmentActive = location.pathname.startsWith('/equipment')

  function changeLanguage(nextLanguage) {
    saveLanguagePreference(nextLanguage)
    setLanguage(nextLanguage)
  }

  function toggleTheme() {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(nextTheme)

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
      setLayoutMessage(null)
    } catch (error) {
      setLayoutMessage({ type: 'error', text: error.message })
    }
  }

  function closeMobileSidebar() {
    setMobileSidebarOpen(false)
  }

  function handleResetData() {
    if (!window.confirm(t('confirmReset'))) return

    try {
      resetData()
      setDataVersion((version) => version + 1)
      setLayoutMessage({ type: 'success', text: t('resetComplete') })
    } catch (error) {
      setLayoutMessage({ type: 'error', text: error.message })
    }
  }

  function handleSignOut() {
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY)
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY)
      navigate('/login')
    } catch (error) {
      setLayoutMessage({ type: 'error', text: error.message })
    }
  }

  function openProfileEditor() {
    setProfileForm({
      name: profileUser?.name || '',
      email: profileUser?.email || signedInAccount?.email || '',
      avatar: profileUser?.avatar || '',
    })
    setProfileError('')
    setProfileSaved(false)
    setProfileOpen(true)
  }

  async function handleProfilePhotoChange(event) {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file) return

    setProfileError('')
    setProfileSaved(false)
    try {
      const avatar = await createProfilePhoto(file)
      setProfileForm((current) => ({ ...current, avatar }))
    } catch (error) {
      setProfileError(error.message)
    }
  }

  function handleProfileFieldChange(event) {
    const { name, value } = event.target
    setProfileForm((current) => ({ ...current, [name]: value }))
    setProfileSaved(false)
  }

  function handleProfileSubmit(event) {
    event.preventDefault()
    setProfileError('')
    setProfileSaved(false)
    try {
      const updatedUser = updateCurrentUserProfile(profileForm)
      setProfileData((current) => ({
        ...current,
        users: current.users.map((user) =>
          user.id === updatedUser.id ? updatedUser : user,
        ),
      }))
      setSignedInAccount((current) => ({
        ...current,
        userId: updatedUser.id,
        email: updatedUser.email,
      }))
      setProfileForm({
        name: updatedUser.name,
        email: updatedUser.email,
        avatar: updatedUser.avatar || '',
      })
      setProfileSaved(true)
    } catch (error) {
      setProfileError(error.message)
    }
  }

  const settings = useMemo(
    () => ({ language, theme, layoutMessage }),
    [language, theme, layoutMessage],
  )
  const collapsed = sidebarCollapsed
  const activeClasses = (isActive) =>
    `sidebar-link${isActive ? ' sidebar-link-active' : ''}`

  return (
    <DashboardSettingsContext.Provider value={settings}>
      <div
        className={`dashboard-layout${collapsed ? ' sidebar-is-collapsed' : ''}${mobileSidebarOpen ? ' mobile-sidebar-open' : ''}`}
        data-theme={theme}
        dir={direction}
        lang={language}
      >
        {mobileSidebarOpen && (
          <button
            aria-label={t('closeMenu')}
            className="sidebar-backdrop"
            onClick={closeMobileSidebar}
            type="button"
          />
        )}
        <aside
          aria-label={t('title')}
          className="dashboard-sidebar"
          id="dashboard-sidebar"
        >
          <div className="sidebar-topbar">
            <Brand
              logoOnly={collapsed}
              src={
                collapsed
                  ? `${import.meta.env.BASE_URL}fixdesk_logo_mark.png`
                  : undefined
              }
              to="/dashboard"
            />
            <button
              aria-expanded={!collapsed}
              aria-label={collapsed ? t('expandSidebar') : t('collapseSidebar')}
              className="sidebar-collapse-toggle"
              onClick={() => setSidebarCollapsed((value) => !value)}
              title={collapsed ? t('expandSidebar') : t('collapseSidebar')}
              type="button"
            >
              <svg aria-hidden="true" className="sidebar-collapse-icon" viewBox="0 0 24 24">
                <path d="m14 5-7 7 7 7" />
              </svg>
            </button>
            <button
              aria-label={t('closeMenu')}
              className="mobile-sidebar-close"
              onClick={closeMobileSidebar}
              type="button"
            >
              
            </button>
          </div>

          <nav className="sidebar-nav" aria-label={t('title')}>
            <div className="sidebar-menu-group">
              <span className="sidebar-section-label">{t('navSection')}</span>
              <Link
                aria-current={isDashboardActive ? 'page' : undefined}
                aria-label={collapsed ? t('dashboardLink') : undefined}
                className={activeClasses(isDashboardActive)}
                onClick={closeMobileSidebar}
                title={collapsed ? t('dashboardLink') : undefined}
                to="/dashboard#dashboard-top"
              >
                <span aria-hidden="true" className="sidebar-link-icon">▦</span>
                <span className="sidebar-link-label">{t('dashboardLink')}</span>
              </Link>
              <Link
                aria-current={isTicketsActive ? 'page' : undefined}
                aria-label={collapsed ? t('ticketsLink') : undefined}
                className={activeClasses(isTicketsActive)}
                onClick={closeMobileSidebar}
                title={collapsed ? t('ticketsLink') : undefined}
                to="/tickets"
              >
                <span aria-hidden="true" className="sidebar-link-icon">◷</span>
                <span className="sidebar-link-label">{t('ticketsLink')}</span>
              </Link>
            </div>

            <div className="sidebar-menu-group">
              <span className="sidebar-section-label">{t('management')}</span>
              {signedInAccount?.role === 'admin' && (
                <>
                  <Link
                    aria-current={isUsersActive ? 'page' : undefined}
                    aria-label={collapsed ? t('usersLink') : undefined}
                    className={activeClasses(isUsersActive)}
                    onClick={closeMobileSidebar}
                    title={collapsed ? t('usersLink') : undefined}
                    to="/users"
                  >
                    <span aria-hidden="true" className="sidebar-link-icon">♙</span>
                    <span className="sidebar-link-label">{t('usersLink')}</span>
                  </Link>
                  <Link
                    aria-current={isDepartmentsActive ? 'page' : undefined}
                    aria-label={collapsed ? t('departmentsLink') : undefined}
                    className={activeClasses(isDepartmentsActive)}
                    onClick={closeMobileSidebar}
                    title={collapsed ? t('departmentsLink') : undefined}
                    to="/departments"
                  >
                    <span aria-hidden="true" className="sidebar-link-icon">⌂</span>
                    <span className="sidebar-link-label">{t('departmentsLink')}</span>
                  </Link>
                  <Link
                    aria-current={isCategoriesActive ? 'page' : undefined}
                    aria-label={collapsed ? t('categoriesLink') : undefined}
                    className={activeClasses(isCategoriesActive)}
                    onClick={closeMobileSidebar}
                    title={collapsed ? t('categoriesLink') : undefined}
                    to="/categories"
                  >
                    <span aria-hidden="true" className="sidebar-link-icon">◇</span>
                    <span className="sidebar-link-label">{t('categoriesLink')}</span>
                  </Link>
                  <Link
                    aria-current={isEquipmentActive ? 'page' : undefined}
                    aria-label={collapsed ? t('equipmentLink') : undefined}
                    className={activeClasses(isEquipmentActive)}
                    onClick={closeMobileSidebar}
                    title={collapsed ? t('equipmentLink') : undefined}
                    to="/equipment"
                  >
                    <span aria-hidden="true" className="sidebar-link-icon">▣</span>
                    <span className="sidebar-link-label">{t('equipmentLink')}</span>
                  </Link>
                </>
              )}
            </div>

            <div className="sidebar-menu-group">
              <span className="sidebar-section-label">{t('settings')}</span>
              <button
                aria-label={collapsed ? t('resetData') : undefined}
                className="sidebar-link sidebar-action"
                onClick={() => {
                  closeMobileSidebar()
                  handleResetData()
                }}
                title={collapsed ? t('resetData') : undefined}
                type="button"
              >
                <span aria-hidden="true" className="sidebar-link-icon">↻</span>
                <span className="sidebar-link-label">{t('resetData')}</span>
              </button>
              <button
                aria-haspopup="dialog"
                aria-label={collapsed ? t('profile') : undefined}
                className="sidebar-link sidebar-action"
                onClick={() => {
                  closeMobileSidebar()
                  openProfileEditor()
                }}
                title={collapsed ? t('profile') : undefined}
                type="button"
              >
                <span aria-hidden="true" className="sidebar-link-icon">◉</span>
                <span className="sidebar-link-label">{t('profile')}</span>
              </button>
            </div>
          </nav>

          <div className="sidebar-bottom">
            <div className="sidebar-user">
              <ProfileAvatar
                avatar={profileUser?.avatar}
                className="user-avatar"
                name={profileName}
              />
              <span className="sidebar-user-copy">
                <strong>{profileName}</strong>
                <small>{profileUser?.email || signedInAccount?.email || t('guest')}</small>
              </span>
            </div>
            <button
              aria-label={collapsed ? t('signOut') : undefined}
              className="sidebar-signout"
              onClick={handleSignOut}
              title={collapsed ? t('signOut') : undefined}
              type="button"
            >
              <span aria-hidden="true">↪</span>
              <span className="sidebar-link-label">{t('signOut')}</span>
            </button>
          </div>
        </aside>

        <main className="dashboard-main">
          <header className="dashboard-shell-header">
            <button
              aria-controls="dashboard-sidebar"
              aria-expanded={mobileSidebarOpen}
              aria-label={mobileSidebarOpen ? t('closeMenu') : t('openMenu')}
              className="mobile-menu-toggle"
              onClick={() => setMobileSidebarOpen((open) => !open)}
              type="button"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="dashboard-header-tools">
              <button
                aria-label={theme === 'dark' ? t('lightMode') : t('darkMode')}
                aria-pressed={theme === 'dark'}
                className="theme-toggle"
                onClick={toggleTheme}
                title={theme === 'dark' ? t('lightMode') : t('darkMode')}
                type="button"
              >
                <span aria-hidden="true" className="theme-toggle-icon">
                  {theme === 'dark' ? '☼' : '◐'}
                </span>
                <span>{theme === 'dark' ? t('lightMode') : t('darkMode')}</span>
              </button>
              <LanguageSwitcher language={language} onChange={changeLanguage} />
            </div>
          </header>

          {layoutMessage && (
            <p
              className={`dashboard-${layoutMessage.type === 'error' ? 'error' : 'notice'}`}
              role={layoutMessage.type === 'error' ? 'alert' : 'status'}
            >
              {layoutMessage.text}
            </p>
          )}

          <div
            className="dashboard-route-content"
            key={`${location.pathname}:${dataVersion}`}
          >
            <Outlet />
          </div>
        </main>

        {profileOpen && (
          <div className="profile-overlay">
            <section
              aria-labelledby="profile-dialog-title"
              aria-modal="true"
              className="profile-dialog"
              role="dialog"
            >
              <button
                aria-label={t('close')}
                className="profile-close"
                onClick={() => setProfileOpen(false)}
                type="button"
              >
                ×
              </button>
              <ProfileAvatar
                avatar={profileForm.avatar}
                className="profile-dialog-avatar"
                name={profileForm.name || profileName}
              />
              <h2 id="profile-dialog-title">{t('profileTitle')}</h2>
              <div className="profile-photo-controls">
                <label className="profile-photo-button">
                  <input
                    accept="image/jpeg,image/png,image/webp"
                    aria-label={t('profilePhoto')}
                    className="profile-photo-input"
                    onChange={handleProfilePhotoChange}
                    type="file"
                  />
                  {t('profileChangePhoto')}
                </label>
                {profileForm.avatar && (
                  <button
                    className="profile-remove-photo"
                    onClick={() =>
                      setProfileForm((current) => ({ ...current, avatar: '' }))
                    }
                    type="button"
                  >
                    {t('profileRemovePhoto')}
                  </button>
                )}
              </div>
              <p className="profile-photo-hint">{t('profilePhotoHint')}</p>
              {profileError && (
                <p className="profile-feedback profile-feedback-error" role="alert">
                  {PROFILE_ERROR_KEYS.has(profileError)
                    ? t(profileError)
                    : profileError}
                </p>
              )}
              {profileSaved && (
                <p className="profile-feedback profile-feedback-success" role="status">
                  {t('profileSaved')}
                </p>
              )}
              <form className="profile-form" onSubmit={handleProfileSubmit}>
                <label className="profile-field">
                  <span>{t('profileName')}</span>
                  <input
                    autoComplete="name"
                    autoFocus
                    maxLength={100}
                    minLength={2}
                    name="name"
                    onChange={handleProfileFieldChange}
                    required
                    value={profileForm.name}
                  />
                </label>
                <label className="profile-field">
                  <span>{t('emailLabel')}</span>
                  <input
                    autoComplete="email"
                    name="email"
                    onChange={handleProfileFieldChange}
                    required
                    type="email"
                    value={profileForm.email}
                  />
                </label>
                <dl className="profile-details">
                  <div>
                    <dt>{t('roleLabel')}</dt>
                    <dd>{profileRole}</dd>
                  </div>
                  {profileDepartment && (
                  <div>
                    <dt>{translate(language, 'departments.profileDepartment')}</dt>
                    <dd>{profileDepartment.name}</dd>
                  </div>
                  )}
                </dl>
                <div className="profile-form-actions">
                  <button
                    className="profile-secondary-button"
                    onClick={() => setProfileOpen(false)}
                    type="button"
                  >
                    {t('profileCancel')}
                  </button>
                  <button className="profile-primary-button" type="submit">
                    {t('profileSave')}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
    </DashboardSettingsContext.Provider>
  )
}

export default DashboardLayout

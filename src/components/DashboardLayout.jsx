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
import '../pages/Dashboard.css'

const THEME_STORAGE_KEY = 'helpdesk-it-theme'
const AUTH_STORAGE_KEY = 'helpdesk-it-auth'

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
  const [signedInAccount] = useState(readSignedInAccount)
  const [profileData] = useState(readProfileData)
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
  const profileName = signedInAccount?.email?.split('@')[0] || t('guest')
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
              src={collapsed ? '/fixdesk_logo_mark.png' : undefined}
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
                  setProfileOpen(true)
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
              <span className="user-avatar">
                {(signedInAccount?.email?.[0] || 'G').toUpperCase()}
              </span>
              <span className="sidebar-user-copy">
                <strong>{signedInAccount?.email || t('guest')}</strong>
                <small>{profileRole}</small>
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
              <span className="profile-dialog-avatar">
                {(signedInAccount?.email?.[0] || 'G').toUpperCase()}
              </span>
              <h2 id="profile-dialog-title">{t('profileTitle')}</h2>
              <p className="profile-name">{profileName}</p>
              <dl className="profile-details">
                <div>
                  <dt>{t('emailLabel')}</dt>
                  <dd>{signedInAccount?.email || t('guest')}</dd>
                </div>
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
            </section>
          </div>
        )}
      </div>
    </DashboardSettingsContext.Provider>
  )
}

export default DashboardLayout

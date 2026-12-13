import { useState } from 'react'
import './Authentification.css'

const AUTH_STORAGE_KEY = 'helpdesk-it-auth'

const copy = {
  en: {
    welcome: 'Welcome back!',
    subtitle: 'Sign in to manage IT tickets and assets',
    email: 'Email address',
    emailPlaceholder: 'Enter your mail address',
    password: 'Password',
    passwordPlaceholder: 'Enter password',
    remember: 'Remember me',
    forgot: 'Forgot password?',
    login: 'Log In',
    demoTitle: 'Demo accounts',
    demoHint: 'Use either account to explore the helpdesk.',
    admin: 'Admin',
    user: 'User',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    emailRequired: 'Please enter your email address.',
    emailInvalid: 'Enter a valid email address.',
    passwordRequired: 'Please enter your password.',
    credentialsInvalid: 'That email and password combination was not recognized.',
    signInSuccess: 'You are signed in as',
    signOut: 'Sign out',
    signedOut: 'You have been signed out.',
    resetNotice: 'Contact your helpdesk administrator to reset your password.',
    storageError: 'Your sign-in could not be saved in this browser. Please check your browser storage settings.',
    artworkTitle: 'Support, without the noise.',
    artworkText: 'Everything your team needs to keep work moving.',
  },
  fr: {
    welcome: 'Heureux de vous revoir !',
    subtitle: 'Connectez-vous pour gérer les tickets et les actifs informatiques',
    email: 'Adresse e-mail',
    emailPlaceholder: 'Saisissez votre adresse e-mail',
    password: 'Mot de passe',
    passwordPlaceholder: 'Saisissez votre mot de passe',
    remember: 'Se souvenir de moi',
    forgot: 'Mot de passe oublié ?',
    login: 'Se connecter',
    demoTitle: 'Comptes de démonstration',
    demoHint: 'Utilisez un compte pour découvrir le centre de support.',
    admin: 'Admin',
    user: 'Utilisateur',
    showPassword: 'Afficher le mot de passe',
    hidePassword: 'Masquer le mot de passe',
    emailRequired: 'Veuillez saisir votre adresse e-mail.',
    emailInvalid: 'Saisissez une adresse e-mail valide.',
    passwordRequired: 'Veuillez saisir votre mot de passe.',
    credentialsInvalid: 'Cette combinaison d’adresse e-mail et de mot de passe est invalide.',
    signInSuccess: 'Vous êtes connecté en tant que',
    signOut: 'Se déconnecter',
    signedOut: 'Vous êtes déconnecté.',
    resetNotice: 'Contactez l’administrateur du support pour réinitialiser votre mot de passe.',
    storageError: 'La connexion n’a pas pu être enregistrée dans ce navigateur. Vérifiez les paramètres de stockage.',
    artworkTitle: 'Le support, en toute simplicité.',
    artworkText: 'Tout ce dont votre équipe a besoin pour avancer.',
  },
  ar: {
    welcome: 'مرحبًا بعودتك!',
    subtitle: 'سجّل الدخول لإدارة تذاكر وأصول تقنية المعلومات',
    email: 'البريد الإلكتروني',
    emailPlaceholder: 'أدخل بريدك الإلكتروني',
    password: 'كلمة المرور',
    passwordPlaceholder: 'أدخل كلمة المرور',
    remember: 'تذكرني',
    forgot: 'هل نسيت كلمة المرور؟',
    login: 'تسجيل الدخول',
    demoTitle: 'حسابات تجريبية',
    demoHint: 'استخدم أحد الحسابين لاستكشاف مكتب الدعم.',
    admin: 'المسؤول',
    user: 'مستخدم',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور',
    emailRequired: 'يرجى إدخال بريدك الإلكتروني.',
    emailInvalid: 'أدخل عنوان بريد إلكتروني صالحًا.',
    passwordRequired: 'يرجى إدخال كلمة المرور.',
    credentialsInvalid: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    signInSuccess: 'تم تسجيل الدخول باسم',
    signOut: 'تسجيل الخروج',
    signedOut: 'تم تسجيل خروجك.',
    resetNotice: 'يرجى التواصل مع مسؤول مكتب الدعم لإعادة تعيين كلمة المرور.',
    storageError: 'تعذر حفظ تسجيل الدخول في هذا المتصفح. تحقق من إعدادات التخزين.',
    artworkTitle: 'دعم تقني، بكل سهولة.',
    artworkText: 'كل ما يحتاجه فريقك لمواصلة العمل.',
  },
}

const demoAccounts = [
  { role: 'admin', email: 'admin@app.com', password: 'admin123' },
  { role: 'user', email: 'user@app.com', password: 'user123' },
]

function readSavedAccount() {
  try {
    const savedValue =
      window.localStorage.getItem(AUTH_STORAGE_KEY) ||
      window.sessionStorage.getItem(AUTH_STORAGE_KEY)
    if (!savedValue) return { account: null, storageError: false }

    const account = JSON.parse(savedValue)
    if (
      typeof account.email === 'string' &&
      (account.role === 'admin' || account.role === 'user')
    ) {
      return { account, storageError: false }
    }

    return { account: null, storageError: false }
  } catch {
    return { account: null, storageError: true }
  }
}

function Authentification() {
  const [savedAccount] = useState(readSavedAccount)
  const [language, setLanguage] = useState('en')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(() => {
    if (savedAccount.account) {
      return {
        type: 'success',
        text: `${copy.en.signInSuccess} ${savedAccount.account.email}.`,
      }
    }
    if (savedAccount.storageError) {
      return { type: 'error', text: copy.en.storageError }
    }
    return null
  })
  const [signedInAccount, setSignedInAccount] = useState(savedAccount.account)
  const text = copy[language]
  const isRtl = language === 'ar'

  function handleLanguageChange(nextLanguage) {
    setLanguage(nextLanguage)
    setErrors({})
    setMessage(null)
  }

  function handleSubmit(event) {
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

    const account = demoAccounts.find(
      (demoAccount) =>
        demoAccount.email === normalizedEmail && demoAccount.password === password,
    )

    if (!account) {
      setMessage({ type: 'error', text: text.credentialsInvalid })
      return
    }

    const user = {
      email: account.email,
      role: account.role,
      signedInAt: new Date().toISOString(),
    }

    try {
      const storage = remember ? window.localStorage : window.sessionStorage
      storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
      const otherStorage = remember ? window.sessionStorage : window.localStorage
      otherStorage.removeItem(AUTH_STORAGE_KEY)
      setSignedInAccount(user)
      setMessage({ type: 'success', text: `${text.signInSuccess} ${user.email}.` })
    } catch {
      setMessage({ type: 'error', text: text.storageError })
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
            <a className="brand" href="/" aria-label="Helpdesk home">
              <span className="brand-mark" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </span>
              <span className="brand-name">helpdesk<span>it</span></span>
            </a>

            <nav className="language-switcher" aria-label="Language">
              {['fr', 'ar', 'en'].map((option) => (
                <button
                  aria-pressed={language === option}
                  className={language === option ? 'language-active' : ''}
                  key={option}
                  onClick={() => handleLanguageChange(option)}
                  type="button"
                >
                  {option.toUpperCase()}
                </button>
              ))}
            </nav>
          </header>

          <div className="form-content">
            <div className="heading-block">
              <span className="eyebrow">HELPDESK IT</span>
              <h1 id="login-title">{text.welcome}</h1>
              <p>{text.subtitle}</p>
            </div>

            <form className="login-form" noValidate onSubmit={handleSubmit}>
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
                    autoComplete="current-password"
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

              <button className="submit-button" type="submit">{text.login}</button>
              <div aria-live="polite" className={`form-message ${message ? `message-${message.type}` : ''}`}>
                {message?.text || ''}
                {signedInAccount && message?.type === 'success' && (
                  <button className="sign-out-button" onClick={handleSignOut} type="button">
                    {text.signOut}
                  </button>
                )}
              </div>
            </form>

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
                    <span className="demo-role">{text[account.role]}</span>
                    <code>{account.email}</code>
                    <code>{account.password}</code>
                  </div>
                ))}
              </div>
            </aside>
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

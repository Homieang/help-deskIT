import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Brand from '../components/Brand.jsx'
import LanguageSwitcher from '../components/LanguageSwitcher.jsx'
import {
  getLanguagePreference,
  saveLanguagePreference,
} from '../i18n/translations.js'
import './LandingPage.css'

const THEME_STORAGE_KEY = 'helpdesk-it-theme'

const landingText = {
  en: {
    language: 'Language',
    navLabel: 'Main navigation',
    brandHome: 'FixDesk home',
    brandDescriptor: 'IT HELPDESK',
    home: 'Home',
    featuresNav: 'Features',
    aboutNav: 'About',
    howNav: 'How it works',
    login: 'Log in',
    getStarted: 'Get started',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    darkMode: 'Dark mode',
    lightMode: 'Light mode',
    setDarkMode: 'Switch to dark mode',
    setLightMode: 'Switch to light mode',
    preferenceError: 'Could not save your preference in this browser.',
    hero: {
      eyebrow: 'IT support, made simple',
      title: 'Your IT helpdesk.',
      titleAccent: 'All in one place.',
      description: 'FixDesk is an IT helpdesk for submitting, assigning and tracking employee support tickets, from the first request to resolution.',
      explore: 'Explore the platform',
      shared: 'One shared workspace',
      sharedDescription: 'for employees and IT teams',
      previewLabel: 'Preview of the FixDesk dashboard',
    },
    preview: {
      workspace: 'WORKSPACE',
      overview: 'Overview',
      tickets: 'My tickets',
      equipment: 'Equipment',
      management: 'MANAGEMENT',
      team: 'Team',
      departments: 'Departments',
      administrator: 'Administrator',
      breadcrumb: 'Workspace',
      greeting: 'Good morning, Alex',
      headingDescription: 'Here’s what’s happening with your support team today.',
      month: 'This month',
      openTickets: 'Open tickets',
      resolved: 'Resolved',
      teamMembers: 'Team members',
      fromLastMonth: 'from last month',
      acrossDepartments: 'Across 4 departments',
      ticketActivity: 'Ticket activity',
      lastSevenDays: 'Last 7 days',
      recentRequests: 'Recent requests',
      viewAll: 'View all',
      networkIssue: 'VPN access issue',
      network: 'Network',
      monitorRequest: 'New monitor request',
      hardware: 'Hardware',
      emailSetup: 'Email setup completed',
      software: 'Software',
      inProgress: 'In progress',
      open: 'Open',
      upToDate: 'Everything in sync',
      teamUpToDate: 'Your team is up to date',
      weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    benefits: {
      label: 'BUILT FOR THE WAY SUPPORT TEAMS WORK',
      shared: 'One place',
      ownership: 'Clear ownership',
      answers: 'Faster answers',
      teams: 'Happier teams',
    },
    features: {
      eyebrow: 'A BETTER WAY TO GET HELP',
      title: 'Everything a helpdesk ticket',
      titleAccent: 'needs to move forward.',
      description: 'Organize requests, ownership, updates and equipment in one support workflow.',
      learnMore: 'Learn more',
      cards: [
        { title: 'Support ticket lifecycle', description: 'Employees submit requests and follow them through Open, In progress, Resolved and Closed.' },
        { title: 'Team and request ownership', description: 'Administrators can choose the requester, assign support staff and organize work by department.' },
        { title: 'Categories and conversations', description: 'Classify requests by category and priority, then keep updates and staff-only notes with each ticket.' },
        { title: 'Equipment inventory', description: 'Track devices, assignments and availability, and connect equipment to the related support request.' },
      ],
    },
    about: {
      eyebrow: 'ABOUT FIXDESK',
      title: 'A shared workspace for',
      titleAccent: 'IT support requests.',
      description: 'FixDesk is an IT helpdesk and ticket-management project. Employees submit a ticket with its category, priority and description, then follow its progress. Administrators organize users and departments, assign requests to support staff, and manage equipment from the same workspace.',
      link: 'See how it works',
      resolved: 'Request resolved',
      resolvedDescription: 'Your ticket is all taken care of.',
      updates: 'Always in the loop',
      updatesDescription: 'Updates at every step',
    },
    workflow: {
      eyebrow: 'SIMPLE BY DESIGN',
      title: 'How the ticket workflow',
      titleAccent: 'works.',
      description: 'Each request has an owner, a status and a history, so its progress is easy to understand.',
      steps: [
        { title: 'Employee creates a ticket', description: 'Describe the IT issue, select a category and priority, and add any relevant equipment.' },
        { title: 'Support team takes ownership', description: 'An administrator reviews the request, assigns support staff and moves it from Open to In progress.' },
        { title: 'Updates lead to resolution', description: 'Comments keep the conversation together. The ticket advances to Resolved, then Closed.' },
      ],
    },
    cta: {
      eyebrow: 'READY TO GET ORGANIZED?',
      title: 'Make IT support',
      titleAccent: 'feel a little easier.',
      description: 'Bring your team and requests together with FixDesk.',
    },
    footer: {
      description: 'A clearer way to manage everyday IT support.',
      explore: 'Explore',
      about: 'About the project',
      getStarted: 'Get started',
      createAccount: 'Create an account',
      copyright: 'Built to make support simpler.',
      backToTop: 'Back to top',
    },
  },
  fr: {
    language: 'Langue',
    navLabel: 'Navigation principale',
    brandHome: 'Accueil FixDesk',
    brandDescriptor: 'SUPPORT INFORMATIQUE',
    home: 'Accueil',
    featuresNav: 'Fonctionnalités',
    aboutNav: 'À propos',
    howNav: 'Fonctionnement',
    login: 'Connexion',
    getStarted: 'Commencer',
    openMenu: 'Ouvrir le menu de navigation',
    closeMenu: 'Fermer le menu de navigation',
    darkMode: 'Mode sombre',
    lightMode: 'Mode clair',
    setDarkMode: 'Passer en mode sombre',
    setLightMode: 'Passer en mode clair',
    preferenceError: 'Impossible d’enregistrer votre préférence dans ce navigateur.',
    hero: {
      eyebrow: 'Le support informatique, en toute simplicité',
      title: 'Votre service informatique.',
      titleAccent: 'Tout au même endroit.',
      description: 'FixDesk est un service d’assistance informatique pour créer, attribuer et suivre les demandes des employés, de leur signalement jusqu’à leur résolution.',
      explore: 'Découvrir la plateforme',
      shared: 'Un espace de travail partagé',
      sharedDescription: 'pour les employés et le support informatique',
      previewLabel: 'Aperçu du tableau de bord FixDesk',
    },
    preview: {
      workspace: 'ESPACE DE TRAVAIL',
      overview: 'Vue d’ensemble',
      tickets: 'Mes tickets',
      equipment: 'Équipements',
      management: 'GESTION',
      team: 'Équipe',
      departments: 'Départements',
      administrator: 'Administrateur',
      breadcrumb: 'Espace de travail',
      greeting: 'Bonjour Alex',
      headingDescription: 'Voici l’activité de votre équipe de support aujourd’hui.',
      month: 'Ce mois-ci',
      openTickets: 'Tickets ouverts',
      resolved: 'Résolus',
      teamMembers: 'Membres de l’équipe',
      fromLastMonth: 'par rapport au mois dernier',
      acrossDepartments: 'Dans 4 départements',
      ticketActivity: 'Activité des tickets',
      lastSevenDays: '7 derniers jours',
      recentRequests: 'Demandes récentes',
      viewAll: 'Tout voir',
      networkIssue: 'Problème d’accès au VPN',
      network: 'Réseau',
      monitorRequest: 'Demande de nouvel écran',
      hardware: 'Matériel',
      emailSetup: 'Configuration de la messagerie terminée',
      software: 'Logiciel',
      inProgress: 'En cours',
      open: 'Ouvert',
      upToDate: 'Tout est synchronisé',
      teamUpToDate: 'Votre équipe est à jour',
      weekdays: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    },
    benefits: {
      label: 'PENSÉ POUR LE QUOTIDIEN DES ÉQUIPES DE SUPPORT',
      shared: 'Un espace unique',
      ownership: 'Des responsabilités claires',
      answers: 'Des réponses plus rapides',
      teams: 'Des équipes satisfaites',
    },
    features: {
      eyebrow: 'UNE MEILLEURE FAÇON D’OBTENIR DE L’AIDE',
      title: 'Tout ce dont un ticket',
      titleAccent: 'a besoin pour avancer.',
      description: 'Organisez les demandes, leur suivi, les échanges et le matériel dans un même processus.',
      learnMore: 'En savoir plus',
      cards: [
        { title: 'Suivi des tickets', description: 'Les employés créent des demandes et suivent leur progression : Ouvert, En cours, Résolu puis Fermé.' },
        { title: 'Équipe et attribution', description: 'Les administrateurs choisissent le demandeur, attribuent le ticket au support et organisent le travail par département.' },
        { title: 'Catégories et échanges', description: 'Classez les demandes par catégorie et priorité, puis gardez les réponses et notes internes avec le ticket.' },
        { title: 'Inventaire du matériel', description: 'Suivez les appareils, leurs attributions et leur disponibilité, et reliez-les aux demandes concernées.' },
      ],
    },
    about: {
      eyebrow: 'À PROPOS DE FIXDESK',
      title: 'Un espace partagé pour',
      titleAccent: 'les demandes informatiques.',
      description: 'FixDesk est un projet de gestion de tickets et de support informatique. Les employés créent une demande avec sa catégorie, sa priorité et sa description, puis suivent son évolution. Les administrateurs organisent les utilisateurs et les départements, attribuent les demandes au support et gèrent le matériel depuis le même espace.',
      link: 'Voir le fonctionnement',
      resolved: 'Demande résolue',
      resolvedDescription: 'Votre ticket a été pris en charge.',
      updates: 'Toujours informé',
      updatesDescription: 'Un suivi à chaque étape',
    },
    workflow: {
      eyebrow: 'SIMPLE PAR CONCEPTION',
      title: 'Comment fonctionne',
      titleAccent: 'le suivi des tickets.',
      description: 'Chaque demande a un responsable, un statut et un historique pour suivre clairement son avancement.',
      steps: [
        { title: 'L’employé crée un ticket', description: 'Décrivez le problème, choisissez une catégorie et une priorité, puis indiquez le matériel concerné.' },
        { title: 'Le support prend en charge', description: 'Un administrateur examine la demande, l’attribue au support et la fait passer d’Ouvert à En cours.' },
        { title: 'Le suivi mène à la résolution', description: 'Les commentaires regroupent les échanges. Le ticket passe à Résolu, puis à Fermé.' },
      ],
    },
    cta: {
      eyebrow: 'PRÊT À MIEUX VOUS ORGANISER ?',
      title: 'Simplifiez le support',
      titleAccent: 'informatique au quotidien.',
      description: 'Réunissez votre équipe et ses demandes avec FixDesk.',
    },
    footer: {
      description: 'Une façon plus claire de gérer le support informatique.',
      explore: 'Découvrir',
      about: 'À propos du projet',
      getStarted: 'Commencer',
      createAccount: 'Créer un compte',
      copyright: 'Le support, en toute simplicité.',
      backToTop: 'Haut de page',
    },
  },
  ar: {
    language: 'اللغة',
    navLabel: 'التنقل الرئيسي',
    brandHome: 'الصفحة الرئيسية FixDesk',
    brandDescriptor: 'الدعم التقني',
    home: 'الرئيسية',
    featuresNav: 'المزايا',
    aboutNav: 'عن المشروع',
    howNav: 'آلية العمل',
    login: 'تسجيل الدخول',
    getStarted: 'ابدأ الآن',
    openMenu: 'فتح قائمة التنقل',
    closeMenu: 'إغلاق قائمة التنقل',
    darkMode: 'الوضع الداكن',
    lightMode: 'الوضع الفاتح',
    setDarkMode: 'التبديل إلى الوضع الداكن',
    setLightMode: 'التبديل إلى الوضع الفاتح',
    preferenceError: 'تعذر حفظ تفضيلاتك في هذا المتصفح.',
    hero: {
      eyebrow: 'دعم تقني، بكل بساطة',
      title: 'مكتب الدعم التقني.',
      titleAccent: 'كل شيء في مكان واحد.',
      description: 'FixDesk منصة دعم تقني لإرسال طلبات الموظفين وإسنادها ومتابعتها من لحظة تقديمها حتى حلها.',
      explore: 'اكتشف المنصة',
      shared: 'مساحة عمل مشتركة',
      sharedDescription: 'للموظفين وفريق الدعم التقني',
      previewLabel: 'معاينة لوحة تحكم FixDesk',
    },
    preview: {
      workspace: 'مساحة العمل',
      overview: 'نظرة عامة',
      tickets: 'تذاكري',
      equipment: 'الأجهزة',
      management: 'الإدارة',
      team: 'الفريق',
      departments: 'الأقسام',
      administrator: 'مسؤول النظام',
      breadcrumb: 'مساحة العمل',
      greeting: 'صباح الخير، أليكس',
      headingDescription: 'إليك مستجدات فريق الدعم اليوم.',
      month: 'هذا الشهر',
      openTickets: 'التذاكر المفتوحة',
      resolved: 'تم حلها',
      teamMembers: 'أعضاء الفريق',
      fromLastMonth: 'مقارنة بالشهر الماضي',
      acrossDepartments: 'عبر 4 أقسام',
      ticketActivity: 'نشاط التذاكر',
      lastSevenDays: 'آخر 7 أيام',
      recentRequests: 'الطلبات الأخيرة',
      viewAll: 'عرض الكل',
      networkIssue: 'مشكلة في الوصول إلى VPN',
      network: 'الشبكة',
      monitorRequest: 'طلب شاشة جديدة',
      hardware: 'الأجهزة',
      emailSetup: 'اكتمل إعداد البريد الإلكتروني',
      software: 'البرمجيات',
      inProgress: 'قيد التنفيذ',
      open: 'مفتوحة',
      upToDate: 'كل شيء متزامن',
      teamUpToDate: 'فريقك على اطلاع دائم',
      weekdays: ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'],
    },
    benefits: {
      label: 'مصممة لتناسب عمل فرق الدعم',
      shared: 'مكان واحد',
      ownership: 'مسؤوليات واضحة',
      answers: 'حلول أسرع',
      teams: 'فرق أكثر رضا',
    },
    features: {
      eyebrow: 'طريقة أفضل للحصول على الدعم',
      title: 'كل ما يحتاجه طلب الدعم',
      titleAccent: 'للمضي نحو الحل.',
      description: 'نظّم الطلبات والمسؤوليات والتحديثات والأجهزة ضمن مسار دعم واحد.',
      learnMore: 'اكتشف المزيد',
      cards: [
        { title: 'متابعة دورة التذكرة', description: 'يرسل الموظفون الطلبات ويتابعون حالتها: مفتوحة، قيد التنفيذ، تم حلها، ثم مغلقة.' },
        { title: 'الفريق وإسناد الطلبات', description: 'يحدد المسؤولون صاحب الطلب، ويسندونه إلى فريق الدعم وينظمون العمل حسب القسم.' },
        { title: 'التصنيفات والمحادثات', description: 'صنّف الطلبات حسب الفئة والأولوية، واحتفظ بالردود والملاحظات الداخلية ضمن التذكرة.' },
        { title: 'جرد الأجهزة', description: 'تابع الأجهزة ومستخدميها وحالتها، واربطها بطلب الدعم ذي الصلة.' },
      ],
    },
    about: {
      eyebrow: 'عن FIXDESK',
      title: 'مساحة مشتركة',
      titleAccent: 'لطلبات الدعم التقني.',
      description: 'FixDesk مشروع لمكتب الدعم التقني وإدارة التذاكر. يرسل الموظفون طلبًا يتضمن الفئة والأولوية والوصف، ثم يتابعون تقدمه. وينظم المسؤولون المستخدمين والأقسام، ويسندون الطلبات إلى فريق الدعم، ويديرون الأجهزة من مساحة عمل واحدة.',
      link: 'تعرّف على آلية العمل',
      resolved: 'تم حل الطلب',
      resolvedDescription: 'تمت معالجة تذكرتك.',
      updates: 'ابقَ على اطلاع',
      updatesDescription: 'تحديثات في كل خطوة',
    },
    workflow: {
      eyebrow: 'مصمم ببساطة',
      title: 'كيف تعمل',
      titleAccent: 'دورة التذكرة.',
      description: 'لكل طلب مسؤول وحالة وسجل واضح لمتابعة تقدمه.',
      steps: [
        { title: 'ينشئ الموظف تذكرة', description: 'اكتب وصف المشكلة، واختر الفئة والأولوية، وأضف الجهاز المعني إن وجد.' },
        { title: 'يتولى فريق الدعم الطلب', description: 'يراجع المسؤول الطلب ويسنده إلى الدعم وينقل حالته من مفتوحة إلى قيد التنفيذ.' },
        { title: 'تحديثات حتى الحل', description: 'تجمع التعليقات المحادثة في مكان واحد. تنتقل التذكرة إلى تم حلها ثم مغلقة.' },
      ],
    },
    cta: {
      eyebrow: 'هل أنت مستعد لتنظيم الدعم؟',
      title: 'اجعل الدعم التقني',
      titleAccent: 'أسهل لفريقك.',
      description: 'اجمع فريقك وطلباته في FixDesk.',
    },
    footer: {
      description: 'طريقة أوضح لإدارة الدعم التقني اليومي.',
      explore: 'استكشف',
      about: 'عن المشروع',
      getStarted: 'ابدأ الآن',
      createAccount: 'إنشاء حساب',
      copyright: 'دعم تقني أكثر بساطة.',
      backToTop: 'العودة إلى الأعلى',
    },
  },
}

function readThemePreference() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function LandingBrand({ copy }) {
  return (
    <Link aria-label={copy.brandHome} className="landing-logo" to="/">
      <svg aria-hidden="true" className="landing-logo-icon" viewBox="0 0 32 32">
        <path d="M7 4h14l5 5v19H7zM21 4v6h5M11 18l4 4 8-9" />
      </svg>
      <span className="landing-logo-wordmark">
        <strong>FixDesk</strong>
        <small>{copy.brandDescriptor}</small>
      </span>
    </Link>
  )
}

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)
  const [language, setLanguage] = useState(getLanguagePreference)
  const [theme, setTheme] = useState(readThemePreference)
  const [preferenceError, setPreferenceError] = useState('')
  const routeChangeStarted = useRef(false)
  const navigate = useNavigate()
  const copy = landingText[language]
  const direction = language === 'ar' ? 'rtl' : 'ltr'

  function closeMenu() {
    setMenuOpen(false)
  }

  function changeLanguage(nextLanguage) {
    try {
      saveLanguagePreference(nextLanguage)
      setLanguage(nextLanguage)
      setPreferenceError('')
    } catch {
      setPreferenceError(copy.preferenceError)
    }
  }

  function toggleTheme() {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
      setTheme(nextTheme)
      setPreferenceError('')
    } catch {
      setPreferenceError(copy.preferenceError)
    }
  }

  function renderPreferences(className) {
    const themeLabel = theme === 'dark' ? copy.setLightMode : copy.setDarkMode
    return (
      <div className={className}>
        <LanguageSwitcher
          ariaLabel={copy.language}
          language={language}
          onChange={changeLanguage}
        />
        <button
          aria-label={themeLabel}
          aria-pressed={theme === 'dark'}
          className="landing-theme-toggle"
          onClick={toggleTheme}
          title={themeLabel}
          type="button"
        >
          <span aria-hidden="true">{theme === 'dark' ? '☼' : '◐'}</span>
          <span>{theme === 'dark' ? copy.lightMode : copy.darkMode}</span>
        </button>
      </div>
    )
  }

  function routeClick(path) {
    return (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      event.preventDefault()
      if (routeChangeStarted.current) return

      routeChangeStarted.current = true
      setIsLeaving(true)
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.setTimeout(() => navigate(path), reduceMotion ? 0 : 160)
    }
  }

  return (
    <main
      className={`landing-page${isLeaving ? ' landing-page-is-leaving' : ''}`}
      data-theme={theme}
      dir={direction}
      lang={language}
    >
      <section className="landing-hero" id="home">
        <div className="landing-orbit landing-orbit-one" aria-hidden="true" />
        <div className="landing-orbit landing-orbit-two" aria-hidden="true" />
        <header className="landing-nav-wrap">
          <nav className="landing-nav" aria-label={copy.navLabel}>
            <LandingBrand copy={copy} />
            <button
              aria-expanded={menuOpen}
              aria-label={menuOpen ? copy.closeMenu : copy.openMenu}
              className="landing-menu-toggle"
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
            >
              <span />
              <span />
              <span />
            </button>
            <div className={`landing-nav-links${menuOpen ? ' landing-nav-links-open' : ''}`}>
              <a href="#home" onClick={closeMenu}>{copy.home}</a>
              <a href="#features" onClick={closeMenu}>{copy.featuresNav}</a>
              <a href="#about" onClick={closeMenu}>{copy.aboutNav}</a>
              <a href="#how-it-works" onClick={closeMenu}>{copy.howNav}</a>
              {renderPreferences('landing-mobile-preferences')}
            </div>
            <div className="landing-nav-actions">
              {renderPreferences('landing-desktop-preferences')}
              <Link className="landing-login-link" onClick={routeClick('/login')} to="/login">{copy.login}</Link>
              <Link className="landing-signup-link" onClick={routeClick('/login?mode=register')} to="/login?mode=register">{copy.getStarted}</Link>
            </div>
          </nav>
          {preferenceError && <p className="landing-preference-error" role="alert">{preferenceError}</p>}
        </header>

        <div className="landing-hero-copy">
          <span className="landing-eyebrow"><span /> {copy.hero.eyebrow}</span>
          <h1>{copy.hero.title}<br /><span>{copy.hero.titleAccent}</span></h1>
          <p>{copy.hero.description}</p>
          <div className="landing-hero-actions">
            <Link className="landing-button landing-button-dark" onClick={routeClick('/login?mode=register')} to="/login?mode=register">
              {copy.getStarted} <span aria-hidden="true">→</span>
            </Link>
            <a className="landing-button landing-button-glass" href="#features">
              {copy.hero.explore}
            </a>
          </div>
          <div className="landing-proof">
            <div className="landing-avatar-stack" aria-hidden="true">
              <span>AM</span><span>SR</span><span>JC</span><span>+2</span>
            </div>
            <p><strong>{copy.hero.shared}</strong><br />{copy.hero.sharedDescription}</p>
          </div>
        </div>

        <div className="landing-preview-wrap" aria-label={copy.hero.previewLabel}>
          <div className="landing-preview">
            <aside className="preview-sidebar">
              <div className="preview-brand"><span>✦</span> FixDesk <b>IT</b></div>
              <span className="preview-label">{copy.preview.workspace}</span>
              <div className="preview-nav-item preview-nav-active"><span>▦</span> {copy.preview.overview}</div>
              <div className="preview-nav-item"><span>◷</span> {copy.preview.tickets}</div>
              <div className="preview-nav-item"><span>▣</span> {copy.preview.equipment}</div>
              <span className="preview-label preview-label-lower">{copy.preview.management}</span>
              <div className="preview-nav-item"><span>♙</span> {copy.preview.team}</div>
              <div className="preview-nav-item"><span>⌂</span> {copy.preview.departments}</div>
              <div className="preview-user"><span className="preview-user-avatar">A</span><span><b>Alex Morgan</b><small>{copy.preview.administrator}</small></span><i>⌄</i></div>
            </aside>
            <div className="preview-content">
              <div className="preview-topbar">
                <span>{copy.preview.breadcrumb} <i>/</i> {copy.preview.overview}</span>
                <div><span className="preview-notification">♧</span><span className="preview-top-avatar">A</span></div>
              </div>
              <div className="preview-heading">
                <div><span className="preview-greeting">{new Intl.DateTimeFormat(language, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toLocaleUpperCase(language)}</span><h2>{copy.preview.greeting} <span>✦</span></h2><p>{copy.preview.headingDescription}</p></div>
                <span className="preview-date">{copy.preview.month}⌄</span>
              </div>
              <div className="preview-stat-grid">
                <article className="preview-stat"><span className="preview-stat-icon icon-violet">◷</span><small>{copy.preview.openTickets}</small><strong>24</strong><span className="preview-stat-note"><b>↗ 12%</b> {copy.preview.fromLastMonth}</span></article>
                <article className="preview-stat"><span className="preview-stat-icon icon-green">✓</span><small>{copy.preview.resolved}</small><strong>86</strong><span className="preview-stat-note"><b>↗ 8%</b> {copy.preview.fromLastMonth}</span></article>
                <article className="preview-stat"><span className="preview-stat-icon icon-amber">◉</span><small>{copy.preview.teamMembers}</small><strong>12</strong><span className="preview-stat-note">{copy.preview.acrossDepartments}</span></article>
              </div>
              <div className="preview-lower-grid">
                <article className="preview-widget preview-chart-widget">
                  <div className="preview-widget-heading"><b>{copy.preview.ticketActivity}</b><span>{copy.preview.lastSevenDays}⌄</span></div>
                  <div className="preview-chart">
                    <div className="preview-chart-y"><span>30</span><span>20</span><span>10</span><span>0</span></div>
                    <div className="preview-chart-graph"><i /><i /><i /><i /><i /><i /><i /><svg viewBox="0 0 400 112" preserveAspectRatio="none" aria-hidden="true"><path d="M0 85 C30 80 38 55 65 67 S100 82 125 47 S164 69 190 44 S225 59 250 30 S292 55 315 26 S360 43 400 8" /><path className="chart-fill" d="M0 85 C30 80 38 55 65 67 S100 82 125 47 S164 69 190 44 S225 59 250 30 S292 55 315 26 S360 43 400 8 V112 H0 Z" /></svg></div>
                  </div>
                  <div className="preview-chart-x">{copy.preview.weekdays.map(day => <span key={day}>{day}</span>)}</div>
                </article>
                <article className="preview-widget preview-activity-widget">
                  <div className="preview-widget-heading"><b>{copy.preview.recentRequests}</b><span>{copy.preview.viewAll} →</span></div>
                  <div className="preview-ticket"><span className="preview-ticket-mark mark-blue">⌘</span><span><b>{copy.preview.networkIssue}</b><small>#HD-2048 · {copy.preview.network}</small></span><i className="ticket-status status-progress">{copy.preview.inProgress}</i></div>
                  <div className="preview-ticket"><span className="preview-ticket-mark mark-purple">▣</span><span><b>{copy.preview.monitorRequest}</b><small>#HD-2047 · {copy.preview.hardware}</small></span><i className="ticket-status status-open">{copy.preview.open}</i></div>
                  <div className="preview-ticket"><span className="preview-ticket-mark mark-green">✓</span><span><b>{copy.preview.emailSetup}</b><small>#HD-2046 · {copy.preview.software}</small></span><i className="ticket-status status-done">{copy.preview.resolved}</i></div>
                </article>
              </div>
            </div>
          </div>
          <div className="preview-floating-card"><span>✦</span><div><b>{copy.preview.upToDate}</b><small>{copy.preview.teamUpToDate}</small></div><i>✓</i></div>
        </div>
        <a className="landing-scroll-cue" href="#features"><span />{copy.hero.explore}</a>
      </section>

      <section className="landing-trust" aria-label={copy.benefits.label}>
        <span>{copy.benefits.label}</span>
        <div><b>{copy.benefits.shared}</b><i /> <b>{copy.benefits.ownership}</b><i /> <b>{copy.benefits.answers}</b><i /> <b>{copy.benefits.teams}</b></div>
      </section>

      <section className="landing-section landing-features" id="features">
        <div className="landing-section-heading">
          <span className="landing-section-kicker">{copy.features.eyebrow}</span>
          <h2>{copy.features.title} <span>{copy.features.titleAccent}</span></h2>
          <p>{copy.features.description}</p>
        </div>
        <div className="landing-feature-grid">
          {copy.features.cards.map((feature, index) => (
            <article className="landing-feature-card" key={feature.title}>
              <span className={`feature-icon feature-icon-${['blue', 'indigo', 'teal', 'green'][index]}`} aria-hidden="true">
                {['◷', '♙', '☷', '▣'][index]}
              </span>
              <span className="feature-number">0{index + 1}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <a href="#how-it-works">{copy.features.learnMore} <span aria-hidden="true">→</span></a>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-about" id="about">
        <div className="about-copy">
          <span className="landing-section-kicker">{copy.about.eyebrow}</span>
          <h2>{copy.about.title} <span>{copy.about.titleAccent}</span></h2>
          <p>{copy.about.description}</p>
          <a className="about-link" href="#how-it-works">{copy.about.link} <span aria-hidden="true">→</span></a>
        </div>
        <div className="about-visual" aria-hidden="true">
          <div className="about-orbit" />
          <div className="about-card about-card-main"><span className="about-card-icon">✓</span><div><b>{copy.about.resolved}</b><small>{copy.about.resolvedDescription}</small></div><span className="about-check">✓</span></div>
          <div className="about-card about-card-small"><span className="about-small-icon">◷</span><div><b>{copy.about.updates}</b><small>{copy.about.updatesDescription}</small></div></div>
          <span className="about-sparkle sparkle-one">✦</span><span className="about-sparkle sparkle-two">✧</span>
        </div>
      </section>

      <section className="landing-section landing-workflow" id="how-it-works">
        <div className="landing-section-heading">
          <span className="landing-section-kicker">{copy.workflow.eyebrow}</span>
          <h2>{copy.workflow.title} <span>{copy.workflow.titleAccent}</span></h2>
          <p>{copy.workflow.description}</p>
        </div>
        <div className="workflow-steps">
          {copy.workflow.steps.map((step, index) => (
            <article key={step.title}><span>0{index + 1}</span><h3>{step.title}</h3><p>{step.description}</p></article>
          ))}
        </div>
      </section>

      <section className="landing-cta">
        <div><span className="landing-section-kicker">{copy.cta.eyebrow}</span><h2>{copy.cta.title}<br />{copy.cta.titleAccent}</h2><p>{copy.cta.description}</p></div>
        <Link className="landing-button landing-button-white" onClick={routeClick('/login?mode=register')} to="/login?mode=register">{copy.getStarted} <span aria-hidden="true">→</span></Link>
        <span className="cta-decoration cta-decoration-one" aria-hidden="true" />
        <span className="cta-decoration cta-decoration-two" aria-hidden="true" />
      </section>

      <footer className="landing-footer">
        <div className="footer-main">
          <div className="footer-brand"><Brand to="/" /><p>{copy.footer.description}</p></div>
          <div className="footer-links"><b>{copy.footer.explore}</b><a href="#home">{copy.home}</a><a href="#features">{copy.featuresNav}</a><a href="#about">{copy.footer.about}</a><a href="#how-it-works">{copy.howNav}</a></div>
          <div className="footer-links"><b>{copy.footer.getStarted}</b><Link onClick={routeClick('/login')} to="/login">{copy.login}</Link><Link onClick={routeClick('/login?mode=register')} to="/login?mode=register">{copy.footer.createAccount}</Link></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} FixDesk IT. {copy.footer.copyright}</span><a href="#home">{copy.footer.backToTop} ↑</a></div>
      </footer>
    </main>
  )
}

export default LandingPage

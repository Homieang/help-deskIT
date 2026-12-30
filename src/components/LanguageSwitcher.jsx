import './LanguageSwitcher.css'

function LanguageSwitcher({ language, onChange, ariaLabel = 'Language' }) {
  return (
    <nav className="language-switcher" aria-label={ariaLabel}>
      {['fr', 'ar', 'en'].map((option) => (
        <button
          aria-pressed={language === option}
          className={language === option ? 'language-active' : ''}
          key={option}
          onClick={() => onChange(option)}
          type="button"
        >
          {option.toUpperCase()}
        </button>
      ))}
    </nav>
  )
}

export default LanguageSwitcher

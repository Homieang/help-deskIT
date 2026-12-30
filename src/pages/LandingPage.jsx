import { useState } from 'react'
import { Link } from 'react-router-dom'
import Brand from '../components/Brand.jsx'
import './LandingPage.css'

const features = [
  {
    icon: '◷',
    title: 'Ticket tracking',
    description:
      'Follow every IT request from the first report to resolution, with clear status updates along the way.',
    tone: 'violet',
  },
  {
    icon: '♙',
    title: 'One place for your team',
    description:
      'Bring employees, support agents and administrators together around the same requests.',
    tone: 'blue',
  },
  {
    icon: '▣',
    title: 'Equipment management',
    description:
      'Keep track of devices, assignments and availability alongside the tickets they support.',
    tone: 'green',
  },
]

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <main className="landing-page">
      <section className="landing-hero" id="home">
        <div className="landing-orbit landing-orbit-one" aria-hidden="true" />
        <div className="landing-orbit landing-orbit-two" aria-hidden="true" />
        <header className="landing-nav-wrap">
          <nav className="landing-nav" aria-label="Main navigation">
            <Brand to="/" />
            <button
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="landing-menu-toggle"
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
            >
              <span />
              <span />
              <span />
            </button>
            <div className={`landing-nav-links${menuOpen ? ' landing-nav-links-open' : ''}`}>
              <a href="#home" onClick={closeMenu}>Home</a>
              <a href="#features" onClick={closeMenu}>Features</a>
              <a href="#about" onClick={closeMenu}>About</a>
              <a href="#how-it-works" onClick={closeMenu}>How it works</a>
            </div>
            <div className="landing-nav-actions">
              <Link className="landing-login-link" to="/login">Log in</Link>
              <Link className="landing-signup-link" to="/login?mode=register">Get started</Link>
            </div>
          </nav>
        </header>

        <div className="landing-hero-copy">
          <span className="landing-eyebrow"><span /> IT support, made simple</span>
          <h1>Better support.<br /><span>Less friction.</span></h1>
          <p>
            FixDesk brings your IT requests, support team and equipment together
            in one clear, easy-to-use workspace.
          </p>
          <div className="landing-hero-actions">
            <Link className="landing-button landing-button-dark" to="/login?mode=register">
              Get started <span aria-hidden="true">→</span>
            </Link>
            <a className="landing-button landing-button-glass" href="#features">
              Explore the platform
            </a>
          </div>
          <div className="landing-proof">
            <div className="landing-avatar-stack" aria-hidden="true">
              <span>AM</span><span>SR</span><span>JC</span><span>+2</span>
            </div>
            <p><strong>One shared workspace</strong><br />for employees and IT teams</p>
          </div>
        </div>

        <div className="landing-preview-wrap" aria-label="Preview of the FixDesk dashboard">
          <div className="landing-preview">
            <aside className="preview-sidebar">
              <div className="preview-brand"><span>✦</span> FixDesk <b>IT</b></div>
              <span className="preview-label">WORKSPACE</span>
              <div className="preview-nav-item preview-nav-active"><span>▦</span> Overview</div>
              <div className="preview-nav-item"><span>◷</span> My tickets</div>
              <div className="preview-nav-item"><span>▣</span> Equipment</div>
              <span className="preview-label preview-label-lower">MANAGEMENT</span>
              <div className="preview-nav-item"><span>♙</span> Team</div>
              <div className="preview-nav-item"><span>⌂</span> Departments</div>
              <div className="preview-user"><span className="preview-user-avatar">A</span><span><b>Alex Morgan</b><small>Administrator</small></span><i>⌄</i></div>
            </aside>
            <div className="preview-content">
              <div className="preview-topbar">
                <span>Workspace <i>/</i> Overview</span>
                <div><span className="preview-notification">♧</span><span className="preview-top-avatar">A</span></div>
              </div>
              <div className="preview-heading">
                <div><span className="preview-greeting">MONDAY, DECEMBER 22</span><h2>Good morning, Alex <span>✦</span></h2><p>Here’s what’s happening with your support team today.</p></div>
                <span className="preview-date">This month⌄</span>
              </div>
              <div className="preview-stat-grid">
                <article className="preview-stat"><span className="preview-stat-icon icon-violet">◷</span><small>Open tickets</small><strong>24</strong><span className="preview-stat-note"><b>↗ 12%</b> from last month</span></article>
                <article className="preview-stat"><span className="preview-stat-icon icon-green">✓</span><small>Resolved</small><strong>86</strong><span className="preview-stat-note"><b>↗ 8%</b> from last month</span></article>
                <article className="preview-stat"><span className="preview-stat-icon icon-amber">◉</span><small>Team members</small><strong>12</strong><span className="preview-stat-note">Across 4 departments</span></article>
              </div>
              <div className="preview-lower-grid">
                <article className="preview-widget preview-chart-widget">
                  <div className="preview-widget-heading"><b>Ticket activity</b><span>Last 7 days⌄</span></div>
                  <div className="preview-chart">
                    <div className="preview-chart-y"><span>30</span><span>20</span><span>10</span><span>0</span></div>
                    <div className="preview-chart-graph"><i /><i /><i /><i /><i /><i /><i /><svg viewBox="0 0 400 112" preserveAspectRatio="none" aria-hidden="true"><path d="M0 85 C30 80 38 55 65 67 S100 82 125 47 S164 69 190 44 S225 59 250 30 S292 55 315 26 S360 43 400 8" /><path className="chart-fill" d="M0 85 C30 80 38 55 65 67 S100 82 125 47 S164 69 190 44 S225 59 250 30 S292 55 315 26 S360 43 400 8 V112 H0 Z" /></svg></div>
                  </div>
                  <div className="preview-chart-x"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
                </article>
                <article className="preview-widget preview-activity-widget">
                  <div className="preview-widget-heading"><b>Recent requests</b><span>View all →</span></div>
                  <div className="preview-ticket"><span className="preview-ticket-mark mark-blue">⌘</span><span><b>VPN access issue</b><small>#HD-2048 · Network</small></span><i className="ticket-status status-progress">In progress</i></div>
                  <div className="preview-ticket"><span className="preview-ticket-mark mark-purple">▣</span><span><b>New monitor request</b><small>#HD-2047 · Hardware</small></span><i className="ticket-status status-open">Open</i></div>
                  <div className="preview-ticket"><span className="preview-ticket-mark mark-green">✓</span><span><b>Email setup completed</b><small>#HD-2046 · Software</small></span><i className="ticket-status status-done">Resolved</i></div>
                </article>
              </div>
            </div>
          </div>
          <div className="preview-floating-card"><span>✦</span><div><b>Everything in sync</b><small>Your team is up to date</small></div><i>✓</i></div>
        </div>
        <a className="landing-scroll-cue" href="#features"><span />Scroll to explore</a>
      </section>

      <section className="landing-trust" aria-label="Platform benefits">
        <span>BUILT FOR THE WAY SUPPORT TEAMS WORK</span>
        <div><b>One place</b><i /> <b>Clear ownership</b><i /> <b>Faster answers</b><i /> <b>Happier teams</b></div>
      </section>

      <section className="landing-section landing-features" id="features">
        <div className="landing-section-heading">
          <span className="landing-section-kicker">A BETTER WAY TO GET HELP</span>
          <h2>Support work, <span>all in one place.</span></h2>
          <p>Less time chasing updates. More time solving the problems that matter.</p>
        </div>
        <div className="landing-feature-grid">
          {features.map((feature, index) => (
            <article className="landing-feature-card" key={feature.title}>
              <span className={`feature-icon feature-icon-${feature.tone}`}>{feature.icon}</span>
              <span className="feature-number">0{index + 1}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <a href="#how-it-works">Learn more <span aria-hidden="true">→</span></a>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-about" id="about">
        <div className="about-copy">
          <span className="landing-section-kicker">ABOUT FIXDESK</span>
          <h2>IT support should feel <span>straightforward.</span></h2>
          <p>
            FixDesk is a helpdesk project designed to make everyday IT support
            easier to follow and easier to manage. Employees can submit and
            track requests, while support teams can organize tickets, people,
            departments and equipment in one shared space.
          </p>
          <a className="about-link" href="#how-it-works">See how it works <span aria-hidden="true">→</span></a>
        </div>
        <div className="about-visual" aria-hidden="true">
          <div className="about-orbit" />
          <div className="about-card about-card-main"><span className="about-card-icon">✓</span><div><b>Request resolved</b><small>Your ticket is all taken care of.</small></div><span className="about-check">✓</span></div>
          <div className="about-card about-card-small"><span className="about-small-icon">◷</span><div><b>Always in the loop</b><small>Updates at every step</small></div></div>
          <span className="about-sparkle sparkle-one">✦</span><span className="about-sparkle sparkle-two">✧</span>
        </div>
      </section>

      <section className="landing-section landing-workflow" id="how-it-works">
        <div className="landing-section-heading">
          <span className="landing-section-kicker">SIMPLE BY DESIGN</span>
          <h2>From request to <span>resolved.</span></h2>
          <p>A clear process keeps everyone informed and moving forward.</p>
        </div>
        <div className="workflow-steps">
          <article><span>01</span><h3>Submit a request</h3><p>Share what you need, add the details, and send it to the support team.</p></article>
          <article><span>02</span><h3>Get the right support</h3><p>Requests are organized by category, priority and department.</p></article>
          <article><span>03</span><h3>Stay up to date</h3><p>Follow progress and see when your issue has been resolved.</p></article>
        </div>
      </section>

      <section className="landing-cta">
        <div><span className="landing-section-kicker">READY TO GET ORGANIZED?</span><h2>Make IT support<br />feel a little easier.</h2><p>Bring your team and requests together with FixDesk.</p></div>
        <Link className="landing-button landing-button-white" to="/login?mode=register">Get started <span aria-hidden="true">→</span></Link>
        <span className="cta-decoration cta-decoration-one" aria-hidden="true" />
        <span className="cta-decoration cta-decoration-two" aria-hidden="true" />
      </section>

      <footer className="landing-footer">
        <div className="footer-main">
          <div className="footer-brand"><Brand to="/" /><p>A clearer way to manage everyday IT support.</p></div>
          <div className="footer-links"><b>Explore</b><a href="#home">Home</a><a href="#features">Features</a><a href="#about">About the project</a><a href="#how-it-works">How it works</a></div>
          <div className="footer-links"><b>Get started</b><Link to="/login">Log in</Link><Link to="/login?mode=register">Create an account</Link></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} FixDesk IT. Built to make support simpler.</span><a href="#home">Back to top ↑</a></div>
      </footer>
    </main>
  )
}

export default LandingPage

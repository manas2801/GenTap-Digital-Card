
import './App.css'
import { useState, useEffect } from 'react'
import profilePhoto from './assets/manas-profile.jpeg'
import brandingImg from './assets/project-branding.png'
import websiteImg from './assets/project-website.png'
import strategyImg from './assets/project-strategy.png'
import Dashboard from './Dashboard'
import { QRCodeSVG } from 'qrcode.react'

const STORAGE_KEY = 'nexora-manas-profile-v1'

const defaultProfile = {
  name: 'Manas Mayank',
  role: 'Marketing Executive',
  company: 'Zentrixx',
  email: 'mayank.manas.2801@gmail.com',
  phone: '+918709791448',
  website: 'https://manas-portfolio-wheat.vercel.app/',
  bio: 'Marketing Executive with a technical foundation in web development and a passion for digital growth. I work across SEO, content strategy, lead generation and online brand visibility, combining creative thinking with technology to build meaningful digital experiences.',
}

const services = [
  {
    icon: '✳',
    title: 'SEO & Digital Marketing',
    description: 'Search visibility and digital growth',
  },
  {
    icon: '◇',
    title: 'Web Development',
    description: 'React, Django and Python',
  },
  {
    icon: '⌘',
    title: 'B2B Lead Generation',
    description: 'Research, prospecting and outreach',
  },
  {
    icon: '↗',
    title: 'Content & Backlinks',
    description: 'Content strategy and link building',
  },
]

function App() {
  const [message, setMessage] = useState('')
  const [showDashboard, setShowDashboard] = useState(false)
  const [showQR, setShowQR] = useState(false)

  const [profile, setProfile] = useState(() => {
    try {
      const savedProfile = localStorage.getItem(STORAGE_KEY)

      if (savedProfile) {
        return { ...defaultProfile, ...JSON.parse(savedProfile) }
      }
    } catch (error) {
      console.error('Could not load saved profile:', error)
    }

    return defaultProfile
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
  }, [profile])

  const notify = (text) => {
    setMessage(text)
    window.setTimeout(() => setMessage(''), 2500)
  }

  const saveContact = () => {
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${profile.name}`,
      `ORG:${profile.company}`,
      `TITLE:${profile.role}`,
      `TEL:${profile.phone}`,
      `EMAIL:${profile.email}`,
      `URL:${profile.website}`,
      'END:VCARD',
    ].join('\n')

    const file = new Blob([vcard], { type: 'text/vcard;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')

    link.href = url
    link.download = 'Manas-Mayank.vcf'
    link.click()

    URL.revokeObjectURL(url)
    notify('Contact card downloaded successfully')
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      notify('Profile link copied!')
    } catch {
      notify('Copy the profile link from your browser.')
    }
  }

  const downloadQR = () => {
    const svg = document.querySelector('.qr-image svg')

    if (!svg) return

    const svgData = new XMLSerializer().serializeToString(svg)
    const blob = new Blob([svgData], {
      type: 'image/svg+xml;charset=utf-8',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'GenTap-Manas-QR.svg'
    link.click()

    URL.revokeObjectURL(url)
  }

  if (showDashboard) {
    return (
      <Dashboard
        profile={profile}
        onProfileChange={setProfile}
        onBack={() => setShowDashboard(false)}
      />
    )
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#home">
          <img
            className="brand-mark"
            src="/gentap-logo.webp"
            alt="GenTap logo"
          />
          <span>
            GenTap<span className="brand-dot">.</span>
          </span>
        </a>

        <span className="preview-label">DIGITAL IDENTITY</span>

        <div className="header-actions">
          <button
            className="dashboard-button"
            onClick={() => setShowDashboard(true)}
          >
            Dashboard
          </button>

          <button
            className="share-button"
            onClick={copyLink}
            aria-label="Share profile"
          >
            ↗
          </button>
        </div>
      </header>

      <section className="profile-card" id="home">
        <div className="cover">
          <div className="cover-orb orb-one"></div>
          <div className="cover-orb orb-two"></div>
          <span className="cover-caption">
            YOUR IDENTITY. CONNECTED.
          </span>
          <img
            className="cover-symbol"
            src="/gentap-logo.webp"
            alt="GenTap logo"
          />
        </div>

        <div className="profile-content">
          <div className="identity-row">
            <div className="avatar">
              <img src={profilePhoto} alt={profile.name} />
              <i className="online-dot"></i>
            </div>

            <span className="verified">✓ Verified profile</span>
          </div>

          <div className="intro">
            <p className="eyebrow">HELLO, I'M</p>
            <h1>{profile.name}</h1>

            <p className="role">
              {profile.role} <span>at</span> {profile.company}
            </p>

            <p className="bio">{profile.bio}</p>
          </div>

          <div className="primary-actions">
            <a
              className="action-button primary"
              href={`tel:${profile.phone}`}
            >
              <span>☎</span> Call me
            </a>

            <a
              className="action-button secondary"
              href={`https://wa.me/${profile.phone.replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
            >
              <span>◉</span> WhatsApp
            </a>
          </div>

          <button className="save-button" onClick={saveContact}>
            <span>↓</span> Save contact
          </button>

          <button
            className="qr-toggle-button"
            onClick={() => setShowQR(!showQR)}
          >
            {showQR ? 'Hide QR Code' : '▦ Show QR Code'}
          </button>

          {showQR && (
            <div className="qr-card">
              <p className="section-label">SCAN TO CONNECT</p>

              <div className="qr-image">
                <QRCodeSVG
                  value={window.location.href}
                  size={180}
                  bgColor="#ffffff"
                  fgColor="#073f35"
                  level="H"
                  includeMargin
                />
              </div>

              <strong>Scan to view my profile</strong>

              <small>
                Open your phone camera and scan the code.
              </small>

              <button
                className="qr-download-button"
                onClick={downloadQR}
              >
                ↓ Download QR Code
              </button>
            </div>
          )}

          <div className="section-divider"></div>

          <section className="details-section">
            <p className="section-label">GET IN TOUCH</p>

            <a
              className="detail-item"
              href={`mailto:${profile.email}`}
            >
              <span className="detail-icon">✉</span>

              <span className="detail-copy">
                <small>Email</small>
                <strong>{profile.email}</strong>
              </span>

              <span className="detail-arrow">↗</span>
            </a>

            <a
              className="detail-item"
              href={profile.website}
              target="_blank"
              rel="noreferrer"
            >
              <span className="detail-icon">◎</span>

              <span className="detail-copy">
                <small>Portfolio</small>
                <strong>Visit my portfolio</strong>
              </span>

              <span className="detail-arrow">↗</span>
            </a>
          </section>

          <div className="section-divider"></div>

          <section className="social-section">
            <p className="section-label">LET'S CONNECT</p>

            <div className="social-links">
              <a
                href="https://www.linkedin.com/in/mayankmanas28"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                in
              </a>

              <a
                href="https://www.instagram.com/manas__82/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                ig
              </a>
            </div>
          </section>

          <div className="section-divider"></div>

          <section className="services-section">
            <p className="section-label">WHAT I DO</p>

            <h2 className="content-heading">
              Services & Expertise
            </h2>

            <div className="service-grid">
              {services.map((service) => (
                <div className="service-card" key={service.title}>
                  <span>{service.icon}</span>
                  <strong>{service.title}</strong>
                  <small>{service.description}</small>
                </div>
              ))}
            </div>
          </section>

          <div className="section-divider"></div>

          <section className="portfolio-section">
            <p className="section-label">SELECTED WORK</p>

            <h2 className="content-heading">Featured Projects</h2>

            <div className="project-card">
              <div
                className="project-visual project-one"
                style={{ backgroundImage: `url(${brandingImg})` }}
              >
                <span>01 / BRANDING</span>
                <strong>Brand Identity</strong>
              </div>

              <div className="project-info">
                <strong>Brand Experience Design</strong>
                <small>Visual identity & creative direction</small>
              </div>
            </div>

            <div className="project-card">
              <div
                className="project-visual project-two"
                style={{ backgroundImage: `url(${websiteImg})` }}
              >
                <span>02 / DIGITAL</span>
                <strong>Digital Experience</strong>
              </div>

              <div className="project-info">
                <strong>Modern Web Experience</strong>
                <small>Interface design & development</small>
              </div>
            </div>

            <div className="project-card">
              <div
                className="project-visual project-three"
                style={{ backgroundImage: `url(${strategyImg})` }}
              >
                <span>03 / STRATEGY</span>
                <strong>Digital Growth</strong>
              </div>

              <div className="project-info">
                <strong>Digital Growth Strategy</strong>
                <small>SEO, outreach & marketing strategy</small>
              </div>
            </div>
          </section>

          <div className="section-divider"></div>

          <section className="contact-cta">
            <p className="section-label">HAVE A PROJECT IN MIND?</p>

            <h2>Let's create something meaningful.</h2>

            <a
              href={`mailto:${profile.email}`}
              className="action-button primary"
            >
              Get in touch ↗
            </a>
          </section>

          <div className="profile-footer">
            <span>
              Powered by <strong>GenTap</strong>
            </span>

            <span>Digital business card</span>
          </div>
        </div>
      </section>

      <footer className="page-footer">
        <span>ONE TAP. ONE PROFILE. ENDLESS CONNECTIONS.</span>
        <span>© 2026 GenTap</span>
      </footer>

      {message && <div className="toast">{message}</div>}
    </main>
  )
}

export default App

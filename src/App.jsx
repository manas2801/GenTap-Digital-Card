import './App.css'
import { useState, useEffect, useCallback } from 'react'
import profilePhoto from './assets/manas-profile.jpeg'
import websiteImg from './assets/project-website.webp'
import strategyImg from './assets/project-strategy.webp'
import brandingImg from './assets/project-branding.webp'
import Dashboard from './Dashboard'
import Auth from './components/Auth'
import { QRCodeSVG } from 'qrcode.react'
import {
  apiRequest,
  getAuthToken,
  setAuthToken,
} from './services/api'
import { getCustomerBySlug } from './data/customers'

const STORAGE_KEY = 'gentap-profile-v1'
const LEGACY_STORAGE_KEY = 'nexora-manas-profile-v1'

const getPublicProfileSlug = () => {
  const match = window.location.pathname.match(/^\/p\/([^/]+)\/?$/)
  return match ? decodeURIComponent(match[1]) : ''
}

const defaultTheme = {
  theme_mode: 'light',
  primary_color: '#073F35',
  secondary_color: '#F2B44B',
  background_color: '#F8F4E9',
  text_color: '#052F28',
  font_family: 'Inter',
  enable_animations: true,
  enable_3d_effects: false,
}

const defaultProfile = {
  name: 'Manas Mayank',
  role: 'Marketing Executive',
  company: 'Zentrixx',
  email: 'mayank.manas.2801@gmail.com',
  phone: '+918709791448',
  website: 'https://manas-portfolio-wheat.vercel.app/',
  bio: 'Marketing Executive with a technical foundation in web development and a passion for digital growth. I work across SEO, content strategy, lead generation and online brand visibility, combining creative thinking with technology to build meaningful digital experiences.',
}

const defaultServices = [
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

const defaultProjects = [
  {
    title: 'Brand Experience Design',
    description: 'Visual identity & creative direction',
    image: brandingImg,
    category: '01 / BRANDING',
    visualTitle: 'Brand Identity',
  },
  {
    title: 'Modern Web Experience',
    description: 'Interface design & development',
    image: websiteImg,
    category: '02 / DIGITAL',
    visualTitle: 'Digital Experience',
  },
  {
    title: 'Digital Growth Strategy',
    description: 'SEO, outreach & marketing strategy',
    image: strategyImg,
    category: '03 / STRATEGY',
    visualTitle: 'Digital Growth',
  },
]

function getSavedProfile() {
  try {
    let saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) {
      saved = localStorage.getItem(LEGACY_STORAGE_KEY)

      if (saved) {
        localStorage.setItem(STORAGE_KEY, saved)
      }
    }

    if (saved) {
      return {
        ...defaultProfile,
        ...JSON.parse(saved),
      }
    }
  } catch (error) {
    console.error('Could not load saved profile:', error)
  }

  return { ...defaultProfile }
}

function createInitialProfile(user) {
  const savedProfile = getSavedProfile()

  if (
    user?.email?.toLowerCase() ===
    defaultProfile.email.toLowerCase()
  ) {
    return {
      ...savedProfile,
      email: user.email,
    }
  }

  return {
    name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim(),
    role: '',
    company: '',
    email: user?.email || '',
    phone: '',
    website: '',
    bio: '',
    location: '',
    is_public: true,
  }
}

function mapServerProfile(response) {
  const serverProfile = response?.profile || response

  if (!serverProfile || typeof serverProfile !== 'object') {
    throw new Error('The server returned an invalid profile.')
  }

  return {
    name: serverProfile.name ?? '',
    slug: serverProfile.slug ?? '',
    role: serverProfile.role ?? '',
    company: serverProfile.company ?? '',
    email: serverProfile.email ?? '',
    phone: serverProfile.phone ?? '',
    website: serverProfile.website ?? '',
    bio: serverProfile.bio ?? '',
    profile_image: serverProfile.profile_image ?? '',
    cover_image: serverProfile.cover_image ?? '',
    location: serverProfile.location ?? '',
    is_public: serverProfile.is_public ?? true,
    ...serverProfile,
  }
}

function getList(response) {
  if (Array.isArray(response)) return response
  if (Array.isArray(response?.results)) return response.results
  return []
}

function App() {
  const publicSlug = getPublicProfileSlug()
  const isPublicRoute = Boolean(publicSlug)

  const [publicCardLoading, setPublicCardLoading] = useState(isPublicRoute)
  const [publicCardError, setPublicCardError] = useState('')

  const [message, setMessage] = useState('')
  const [showDashboard, setShowDashboard] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [showQR, setShowQR] = useState(false)

  const [authUser, setAuthUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)

  const [profile, setProfile] = useState(getSavedProfile)
  const [theme, setTheme] = useState(defaultTheme)

  const [socialLinks, setSocialLinks] = useState([])
  const [services, setServices] = useState(defaultServices)
  const [projects, setProjects] = useState(defaultProjects)

  const [cardRefreshKey, setCardRefreshKey] = useState(0)

  const notify = useCallback((text) => {
    setMessage(text)
    window.setTimeout(() => setMessage(''), 2500)
  }, [])

  useEffect(() => {
    if (!isPublicRoute && !authUser) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
      } catch (error) {
        console.error('Could not save local profile:', error)
      }
    }
  }, [profile, isPublicRoute, authUser])

  const loadOrCreateProfile = useCallback(async (user) => {
    let response

    try {
      response = await apiRequest('/profiles/me/')
    } catch (error) {
      if (error.status !== 404) {
        throw error
      }

      const initialProfile = createInitialProfile(user)

      response = await apiRequest('/profiles/me/', {
        method: 'POST',
        body: JSON.stringify(initialProfile),
      })
    }

    return mapServerProfile(response)
  }, [])

  // Restore an existing authenticated session.
  useEffect(() => {
    let cancelled = false

    const restoreSession = async () => {
      if (isPublicRoute) {
        setCheckingSession(false)
        return
      }

      if (!getAuthToken()) {
        setCheckingSession(false)
        return
      }

      try {
        const userResponse = await apiRequest('/accounts/me/')
        const user = userResponse?.user

        if (!user) {
          throw new Error('Could not verify your account session.')
        }

        const serverProfile = await loadOrCreateProfile(user)

        if (cancelled) return

        setProfile(serverProfile)
        setAuthUser(user)
      } catch (error) {
        console.error('Could not restore login session:', error)
        setAuthToken('')
        setAuthUser(null)
      } finally {
        if (!cancelled) {
          setCheckingSession(false)
        }
      }
    }

    restoreSession()

    return () => {
      cancelled = true
    }
  }, [isPublicRoute, loadOrCreateProfile])

  // Handle expired or invalid authentication tokens.
  useEffect(() => {
    const handleUnauthorized = () => {
      setAuthUser(null)
      setShowDashboard(false)
      setShowAuth(false)
      setAuthToken('')
    }

    window.addEventListener('gentap:unauthorized', handleUnauthorized)

    return () => {
      window.removeEventListener(
        'gentap:unauthorized',
        handleUnauthorized
      )
    }
  }, [])

  // Load a public GenTap card from static customer data.
  useEffect(() => {
    if (!isPublicRoute) return

    setPublicCardLoading(true)
    setPublicCardError('')

    const customer = getCustomerBySlug(publicSlug)

    if (!customer) {
      setPublicCardError('This GenTap profile could not be found.')
      setPublicCardLoading(false)
      return
    }

    const buttons = (customer.buttons || []).filter(
      (button) => button.enabled && button.url
    )

    const website = buttons.find((button) => button.id === 'website')
    const whatsapp = buttons.find((button) => button.id === 'whatsapp')
    const phone = whatsapp?.url?.match(/wa\.me\/(\+?\d+)/)?.[1] || ''

    setProfile({
      name: customer.name || '',
      slug: customer.slug,
      role: customer.tagline || '',
      company: customer.company || '',
      email: customer.email || '',
      phone: customer.phone || phone,
      website: website?.url || customer.website || '',
      bio: customer.description || '',
      profile_image: customer.profileImage || customer.logo || '',
      cover_image: customer.coverImage || '',
      location: customer.location || '',
      is_public: true,
    })

    setTheme({
      ...defaultTheme,
      primary_color: customer.theme?.primary || defaultTheme.primary_color,
      secondary_color: customer.theme?.secondary || defaultTheme.secondary_color,
      background_color: customer.theme?.background || defaultTheme.background_color,
      text_color: customer.theme?.text || defaultTheme.text_color,
      font_family: customer.theme?.font || defaultTheme.font_family,
    })

    setSocialLinks(
      buttons
        .filter((button) => !['website', 'whatsapp'].includes(button.id))
        .map((button) => ({
          id: button.id,
          platform: button.id,
          label: button.label,
          url: button.url,
        }))
    )

    setServices(Array.isArray(customer.services) ? customer.services : [])
    setProjects(Array.isArray(customer.projects) ? customer.projects : [])
    setPublicCardLoading(false)
  }, [isPublicRoute, publicSlug])

  // Load the signed-in owner's card content.
  useEffect(() => {
    if (isPublicRoute || !authUser) return

    let cancelled = false

    const loadOwnerCardData = async () => {
      const results = await Promise.allSettled([
        apiRequest('/cards/social-links/'),
        apiRequest('/cards/services/'),
        apiRequest('/cards/projects/'),
        apiRequest('/cards/theme/'),
      ])

      if (cancelled) return

      if (results[0].status === 'fulfilled') {
        setSocialLinks(
          getList(results[0].value).filter((item) => item.is_visible)
        )
      } else {
        console.error('Could not load social links:', results[0].reason)
        setSocialLinks([])
      }

      if (results[1].status === 'fulfilled') {
        setServices(
          getList(results[1].value)
            .filter((item) => item.is_visible)
            .map((item) => ({
              ...item,
              description: item.description || '',
            }))
        )
      } else {
        console.error('Could not load services:', results[1].reason)
        setServices([])
      }

      if (results[2].status === 'fulfilled') {
        setProjects(
          getList(results[2].value)
            .filter((item) => item.is_visible)
            .map((item) => ({
              ...item,
              image: item.image || '',
            }))
        )
      } else {
        console.error('Could not load projects:', results[2].reason)
        setProjects([])
      }

      if (results[3].status === 'fulfilled') {
        setTheme({
          ...defaultTheme,
          ...(results[3].value?.theme || results[3].value || {}),
        })
      } else {
        setTheme(defaultTheme)
      }
    }

    loadOwnerCardData()

    return () => {
      cancelled = true
    }
  }, [authUser, cardRefreshKey, isPublicRoute])

  const handleLogin = async (user) => {
    if (!user) {
      throw new Error('Account information was not returned by the server.')
    }

    const serverProfile = await loadOrCreateProfile(user)

    setProfile(serverProfile)
    setAuthUser(user)
    setShowAuth(false)
    setShowDashboard(true)
  }

  const handleLogout = async () => {
    try {
      await apiRequest('/accounts/logout/', {
        method: 'POST',
      })
    } catch (error) {
      console.error('Logout request failed:', error)
    } finally {
      setAuthToken('')
      setAuthUser(null)
      setShowDashboard(false)
      setShowAuth(false)
      setProfile(getSavedProfile())
      setSocialLinks([])
      setServices(defaultServices)
      setProjects(defaultProjects)
      setTheme(defaultTheme)
      notify('You have been logged out.')
    }
  }

  const saveContact = () => {
    const escapeVCard = (value) =>
      String(value || '')
        .replace(/\\/g, '\\\\')
        .replace(/\n/g, '\\n')
        .replace(/,/g, '\\,')
        .replace(/;/g, '\\;')

    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${escapeVCard(profile.name)}`,
      `ORG:${escapeVCard(profile.company)}`,
      `TITLE:${escapeVCard(profile.role)}`,
      `TEL:${escapeVCard(profile.phone)}`,
      `EMAIL:${escapeVCard(profile.email)}`,
      `URL:${escapeVCard(profile.website)}`,
      'END:VCARD',
    ].join('\r\n')

    const file = new Blob(
      [vcard],
      { type: 'text/vcard;charset=utf-8' }
    )

    const url = URL.createObjectURL(file)
    const link = document.createElement('a')

    const filename = (profile.name || 'GenTap-Contact')
      .trim()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '')

    link.href = url
    link.download = `${filename || 'GenTap-Contact'}.vcf`
    link.click()

    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    notify('Contact card downloaded successfully.')
  }

  const getShareableProfileUrl = () => {
    if (profile.slug) {
      return `${window.location.origin}/p/${encodeURIComponent(profile.slug)}`
    }

    return window.location.href
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareableProfileUrl())
      notify('Profile link copied!')
    } catch {
      notify('Copy the profile link from your browser.')
    }
  }

  const downloadQR = () => {
    const svg = document.querySelector('.qr-image svg')
    if (!svg) return

    const svgData = new XMLSerializer().serializeToString(svg)

    const blob = new Blob(
      [svgData],
      { type: 'image/svg+xml;charset=utf-8' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'GenTap-QR.svg'
    link.click()

    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  if (checkingSession) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <img
            className="auth-logo"
            src="/gentap-logo.webp"
            alt="GenTap"
          />
          <p className="auth-description">
            Loading your GenTap experience...
          </p>
        </div>
      </main>
    )
  }

  if (isPublicRoute && publicCardLoading) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <img
            className="auth-logo"
            src="/gentap-logo.webp"
            alt="GenTap"
          />
          <p className="auth-description">
            Loading this GenTap digital card...
          </p>
        </div>
      </main>
    )
  }

  if (isPublicRoute && publicCardError) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <img
            className="auth-logo"
            src="/gentap-logo.webp"
            alt="GenTap"
          />
          <h2>Profile unavailable</h2>
          <p className="auth-description">
            {publicCardError}
          </p>
          <a className="action-button primary" href="/">
            Visit GenTap
          </a>
        </div>
      </main>
    )
  }

  if (showAuth && !isPublicRoute) {
    return <Auth onLogin={handleLogin} />
  }

  if (!isPublicRoute && showDashboard && authUser) {
    return (
      <Dashboard
        profile={profile}
        onProfileChange={setProfile}
        onBack={() => {
          setShowDashboard(false)
          setCardRefreshKey((previous) => previous + 1)
        }}
        onLogout={handleLogout}
      />
    )
  }

  return (
    <main
      className="page-shell"
      data-theme-mode={theme.theme_mode || 'light'}
      data-animations={String(theme.enable_animations !== false)}
      data-3d-effects={String(theme.enable_3d_effects === true)}
      style={{
        '--card-primary': theme.primary_color || defaultTheme.primary_color,
        '--card-secondary': theme.secondary_color || defaultTheme.secondary_color,
        '--card-background': theme.background_color || defaultTheme.background_color,
        '--card-text': theme.text_color || defaultTheme.text_color,
        '--card-font': theme.font_family || defaultTheme.font_family,
      }}
    >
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

        <span className="preview-label">
          DIGITAL IDENTITY
        </span>

        <div className="header-actions">
          {!isPublicRoute && (
            <button
              className="dashboard-button"
              onClick={() => {
                if (authUser) {
                  setShowDashboard(true)
                } else {
                  setShowAuth(true)
                }
              }}
            >
              {authUser ? 'Dashboard' : 'Login'}
            </button>
          )}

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
          {profile.cover_image && (
            <img
              className="cover-photo"
              src={profile.cover_image}
              alt=""
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0.55,
                zIndex: 0,
                pointerEvents: 'none',
              }}
            />
          )}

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
              <img
                src={profile.profile_image || '/gentap-logo.webp'}
                alt={profile.name || 'Profile'}
              />
              <i className="online-dot"></i>
            </div>

            <span className="verified">
              ✓ Verified profile
            </span>
          </div>

          <div className="intro">
            <p className="eyebrow">HELLO, I'M</p>

            <h1>{profile.name}</h1>

            {(profile.role || profile.company) && (
              <p className="role">
                {profile.role}
                {profile.role && profile.company && <span> at </span>}
                {profile.company}
              </p>
            )}

            {profile.bio && (
              <p className="bio">{profile.bio}</p>
            )}
          </div>

          <div className="primary-actions">
            {profile.phone && (
              <a
                className="action-button primary"
                href={`tel:${profile.phone}`}
              >
                <span>☎</span> Call me
              </a>
            )}

            {profile.phone && (
              <a
                className="action-button secondary"
                href={`https://wa.me/${profile.phone.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
              >
                <span>◉</span> WhatsApp
              </a>
            )}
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
              <p className="section-label">
                SCAN TO CONNECT
              </p>

              <div className="qr-image">
                <QRCodeSVG
                  value={getShareableProfileUrl()}
                  size={180}
                  bgColor="#ffffff"
                  fgColor="#073f35"
                  level="H"
                  includeMargin
                />
              </div>

              <strong>Scan to view this profile</strong>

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

            {profile.email && (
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
            )}

            {profile.website && (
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
            )}

            {profile.location && (
              <div className="detail-item">
                <span className="detail-icon">⌖</span>
                <span className="detail-copy">
                  <small>Location</small>
                  <strong>{profile.location}</strong>
                </span>
              </div>
            )}
          </section>

          {socialLinks.length > 0 && (
            <>
              <div className="section-divider"></div>

              <section className="social-section">
                <p className="section-label">
                  LET'S CONNECT
                </p>

                <div className="social-links">
                  {socialLinks.map((item) => (
                    <a
                      key={item.id}
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={item.label || item.platform}
                      title={item.label || item.platform}
                    >
                      {item.platform === 'linkedin' ? 'in' :
                        item.platform === 'instagram' ? 'ig' :
                        item.platform === 'facebook' ? 'f' :
                        item.platform === 'github' ? 'gh' :
                        item.platform === 'twitter' ? 'X' :
                        item.platform === 'youtube' ? '▶' :
                        item.platform === 'whatsapp' ? 'wa' :
                        item.platform === 'telegram' ? 'tg' :
                        item.platform === 'website' ? '◎' : '↗'}
                    </a>
                  ))}
                </div>
              </section>
            </>
          )}

          {services.length > 0 && (
            <>
              <div className="section-divider"></div>

              <section className="services-section">
                <p className="section-label">WHAT I DO</p>

                <h2 className="content-heading">
                  Services & Expertise
                </h2>

                <div className="service-grid">
                  {services.map((service) => (
                    <div
                      className="service-card"
                      key={service.id || service.title}
                    >
                      <span>{service.icon || '✳'}</span>
                      <strong>{service.title}</strong>
                      <small>{service.description}</small>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {projects.length > 0 && (
            <>
              <div className="section-divider"></div>

              <section className="portfolio-section">
                <p className="section-label">
                  SELECTED WORK
                </p>

                <h2 className="content-heading">
                  Featured Projects
                </h2>

                {projects.map((project, index) => (
                  <div
                    className="project-card"
                    key={project.id || project.title}
                  >
                    <div
                      className={`project-visual project-${['one', 'two', 'three'][index % 3]}`}
                      style={
                        project.image
                          ? { backgroundImage: `url(${project.image})` }
                          : undefined
                      }
                    >
                      <span>
                        {project.is_featured
                          ? 'FEATURED PROJECT'
                          : `PROJECT ${index + 1}`}
                      </span>

                      <strong>{project.title}</strong>
                    </div>

                    <div className="project-info">
                      <strong>{project.title}</strong>
                      <small>{project.description}</small>

                      {project.project_url && (
                        <a
                          href={project.project_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View project ↗
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </section>
            </>
          )}

          <div className="section-divider"></div>

          <section className="contact-cta">
            <p className="section-label">
              HAVE A PROJECT IN MIND?
            </p>

            <h2>Let's create something meaningful.</h2>

            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className="action-button primary"
              >
                Get in touch ↗
              </a>
            )}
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
        <span>
          ONE TAP. ONE PROFILE. ENDLESS CONNECTIONS.
        </span>
        <span>© 2026 GenTap</span>
      </footer>

      {message && (
        <div className="toast">{message}</div>
      )}
    </main>
  )
}

export default App
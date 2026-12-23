
import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  customers,
  getCustomerBySlug,
} from './data/customers'
import { getPublicCustomer } from './services/publicProfiles'
import './App.css'

const GENTAP_LOGO = '/gentap-logo.webp'

function getCustomerSlug() {
  const match = window.location.pathname.match(/^\/p\/([^/]+)\/?$/)
  return match ? decodeURIComponent(match[1]) : null
}

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

function isValidLink(url = '') {
  return /^(https?:\/\/|mailto:|tel:)/i.test(url.trim())
}

function CustomerLogo({ customer }) {
  const [imageError, setImageError] = useState(false)

  if (customer.logo && !imageError) {
    return (
      <img
        className="customer-logo-image"
        src={customer.logo}
        alt={`${customer.name} logo`}
        loading="lazy"
        decoding="async"
        onError={() => setImageError(true)}
      />
    )
  }

  return (
    <div className="customer-logo-fallback">
      {getInitials(customer.name)}
    </div>
  )
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="section-heading">
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  )
}

function SocialIcon({ id }) {
  const icons = {
    instagram: '◎',
    facebook: 'f',
    linkedin: 'in',
    youtube: '▶',
    x: '𝕏',
    twitter: '𝕏',
    website: '↗',
    github: '⌘',
    whatsapp: '◉',
    telegram: '➤',
  }

  return <span className="social-icon">{icons[id] || '↗'}</span>
}

function ActionButton({ button }) {
  if (!button.enabled || !isValidLink(button.url)) return null

  const icons = {
    website: '🌐',
    whatsapp: '◉',
    instagram: '◎',
    linkedin: 'in',
    facebook: 'f',
    location: '⌖',
    phone: '☎',
    email: '✉',
    brochure: '▤',
    catalogue: '▤',
  }

  return (
    <a
      className="customer-link-button"
      href={button.url}
      target={button.url.startsWith('http') ? '_blank' : undefined}
      rel={button.url.startsWith('http') ? 'noopener noreferrer' : undefined}
    >
      <span className="customer-link-icon">
        {icons[button.icon] || '↗'}
      </span>
      <span className="customer-link-label">{button.label}</span>
      <span className="customer-link-arrow">↗</span>
    </a>
  )
}

function CustomerPage({ customer }) {
  const [copied, setCopied] = useState(false)
  const [imageError, setImageError] = useState(false)

  const pageUrl = `${window.location.origin}/p/${encodeURIComponent(customer.slug)}`
  const theme = customer.theme || {}

  const activeButtons = (customer.buttons || []).filter(
    (button) => button.enabled && isValidLink(button.url)
  )

  const activeSocialLinks = (customer.socialLinks || []).filter(
    (link) => link.enabled && isValidLink(link.url)
  )

  const services = customer.services || []
  const projects = customer.projects || []
  const resources = customer.resources || []
  const gallery = customer.gallery || []
  const sections = customer.sections || {}

  const contact = customer.contact || {
    phone: customer.phone,
    email: customer.email,
    website: customer.website,
    address: customer.location,
  }

  const hasContact = Object.values(contact).some(Boolean)

  async function copyPageLink() {
    try {
      await navigator.clipboard.writeText(pageUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.prompt('Copy your GenTap page link:', pageUrl)
    }
  }

  async function sharePage() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: customer.name,
          text: customer.tagline,
          url: pageUrl,
        })
      } catch (error) {
        if (error.name !== 'AbortError') {
          await copyPageLink()
        }
      }
    } else {
      await copyPageLink()
    }
  }

  function downloadQrCode() {
    const svg = document.querySelector('.qr-image svg')
    if (!svg) return

    const serialized = new XMLSerializer().serializeToString(svg)
    const blob = new Blob([serialized], {
      type: 'image/svg+xml;charset=utf-8',
    })

    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')

    anchor.href = url
    anchor.download = `${customer.slug}-gentap-qr.svg`
    anchor.click()

    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <main
      className="page-shell"
      style={{
        '--card-primary': theme.primary || '#073F35',
        '--card-secondary': theme.secondary || '#F2B44B',
        '--card-background': theme.background || '#F8F4E9',
        '--card-text': theme.text || '#052F28',
        '--card-font': `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
      }}
    >
      <header className="topbar">
        <a className="brand" href="/" aria-label="GenTap home">
          <img
            className="brand-mark"
            src={GENTAP_LOGO}
            alt="GenTap logo"
            width="39"
            height="39"
          />
          <span>
            GenTap<span className="brand-dot">.</span>
          </span>
        </a>

        <span className="preview-label">DIGITAL IDENTITY</span>

        <button
          className="share-button"
          onClick={sharePage}
          aria-label="Share customer page"
        >
          ↗
        </button>
      </header>

      <article className="profile-card">
        <section
          className="cover"
          style={
            customer.coverImage
              ? {
                  backgroundImage: `linear-gradient(120deg, rgba(4,43,35,.48), rgba(7,63,53,.2)), url("${customer.coverImage}")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : undefined
          }
        >
          <div className="cover-orb orb-one" />
          <div className="cover-orb orb-two" />

          <span className="cover-caption">
            YOUR IDENTITY. CONNECTED.
          </span>

          <img
            className="cover-symbol"
            src={GENTAP_LOGO}
            alt="GenTap"
            width="54"
            height="54"
          />
        </section>

        <div className="profile-content">
          <section className="identity-row">
            <div className="avatar">
              {customer.profileImage && !imageError ? (
                <img
                  src={customer.profileImage}
                  alt={customer.name}
                  fetchPriority="high"
                  decoding="async"
                  onError={() => setImageError(true)}
                />
              ) : (
                <CustomerLogo customer={customer} />
              )}
            </div>

            <div className="identity-details">
              <span className="verified">
                <span>✓</span> Digital profile
              </span>

              <div className="customer-business-logo">
                <CustomerLogo customer={customer} />
              </div>
            </div>
          </section>

          <section className="intro">
            <p className="eyebrow">WELCOME TO</p>
            <h1>{customer.name}</h1>

            {customer.tagline && (
              <p className="role">{customer.tagline}</p>
            )}

            {customer.description && (
              <p className="bio">{customer.description}</p>
            )}
          </section>

          {activeButtons.length > 0 && (
            <section className="primary-actions">
              <SectionHeading
                eyebrow="CONNECT"
                title="Let's connect"
                description="Choose how you would like to connect with us."
              />

              <div className="customer-links">
                {activeButtons.map((button) => (
                  <ActionButton key={button.id} button={button} />
                ))}
              </div>
            </section>
          )}

          {sections.contact !== false && hasContact && (
            <section className="content-section contact-section">
              <SectionHeading
                eyebrow="GET IN TOUCH"
                title="Contact information"
              />

              <div className="contact-grid">
                {contact.phone && (
                  <a href={`tel:${contact.phone}`}>
                    <span>☎</span>
                    <div>
                      <small>Phone</small>
                      <strong>{contact.phone}</strong>
                    </div>
                  </a>
                )}

                {contact.email && (
                  <a href={`mailto:${contact.email}`}>
                    <span>✉</span>
                    <div>
                      <small>Email</small>
                      <strong>{contact.email}</strong>
                    </div>
                  </a>
                )}

                {contact.website && isValidLink(contact.website) && (
                  <a
                    href={contact.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>↗</span>
                    <div>
                      <small>Website</small>
                      <strong>Visit website</strong>
                    </div>
                  </a>
                )}

                {contact.address && (
                  <div className="contact-address">
                    <span>⌖</span>
                    <div>
                      <small>Address</small>
                      <strong>{contact.address}</strong>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {sections.services !== false && services.length > 0 && (
            <section className="content-section">
              <SectionHeading
                eyebrow="WHAT WE DO"
                title="Our services"
                description="Explore what we can help you with."
              />

              <div className="service-grid">
                {services.map((service, index) => (
                  <div className="service-card" key={service.id || index}>
                    {service.image && (
                      <img
                        src={service.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    )}

                    <div className="service-card-content">
                      <span className="service-number">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <h3>{service.title || service.name}</h3>

                      {service.description && (
                        <p>{service.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {sections.projects !== false && projects.length > 0 && (
            <section className="content-section">
              <SectionHeading
                eyebrow="OUR WORK"
                title="Featured projects"
                description="A look at some of our work and achievements."
              />

              <div className="project-grid">
                {projects.map((project, index) => (
                  <article
                    className="project-card"
                    key={project.id || index}
                  >
                    {project.image && (
                      <img
                        className="project-image"
                        src={project.image}
                        alt={project.title || 'Project'}
                        loading="lazy"
                        decoding="async"
                      />
                    )}

                    <div className="project-content">
                      <h3>{project.title}</h3>
                      <p>{project.description}</p>

                      {project.url && isValidLink(project.url) && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View project ↗
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {sections.resources !== false && resources.length > 0 && (
            <section className="content-section">
              <SectionHeading
                eyebrow="EXPLORE"
                title="Brochures & resources"
                description="Access our catalogues, brochures and useful documents."
              />

              <div className="resource-list">
                {resources.map((resource, index) => (
                  <a
                    className="resource-item"
                    key={resource.id || index}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="resource-icon">▤</span>

                    <span>
                      <strong>{resource.title}</strong>
                      {resource.description && (
                        <small>{resource.description}</small>
                      )}
                    </span>

                    <span className="resource-arrow">↓</span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {sections.gallery !== false && gallery.length > 0 && (
            <section className="content-section">
              <SectionHeading
                eyebrow="OUR GALLERY"
                title="A closer look"
              />

              <div className="gallery-grid">
                {gallery.map((image, index) => (
                  <img
                    key={image.id || index}
                    src={typeof image === 'string' ? image : image.url}
                    alt={
                      typeof image === 'string'
                        ? `${customer.name} gallery ${index + 1}`
                        : image.alt || customer.name
                    }
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>
            </section>
          )}

          {sections.socialLinks !== false && activeSocialLinks.length > 0 && (
            <section className="content-section social-section">
              <SectionHeading
                eyebrow="FOLLOW ALONG"
                title="Find us online"
                description="Stay connected through our social channels."
              />

              <div className="social-links">
                {activeSocialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                  >
                    <SocialIcon id={link.id} />
                    <span>{link.label}</span>
                    <span>↗</span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {sections.qrCode !== false && (
            <section className="qr-card">
              <span className="section-eyebrow">STAY CONNECTED</span>
              <h2>Connect with us</h2>
              <p>
                Scan this QR code to open our GenTap digital page.
              </p>

              <div className="qr-image">
                <QRCodeSVG
                  value={pageUrl}
                  size={210}
                  level="H"
                  includeMargin
                  fgColor={theme.primary || '#073F35'}
                  bgColor="#FFFFFF"
                  imageSettings={{
                    src: GENTAP_LOGO,
                    height: 38,
                    width: 38,
                    excavate: true,
                  }}
                />
              </div>

              <div className="qr-actions">
                <button onClick={downloadQrCode}>
                  Download QR Code
                </button>

                <button onClick={copyPageLink}>
                  {copied ? 'Copied!' : 'Copy Page Link'}
                </button>

                <button onClick={sharePage}>
                  Share Page
                </button>
              </div>
            </section>
          )}
        </div>

        <footer className="profile-footer">
          <img src={GENTAP_LOGO} alt="" width="24" height="24" />
          <span>Powered by GenTap</span>
        </footer>
      </article>

      <footer className="site-footer">
        <span>GenTap</span>
        <span>Your identity. Connected.</span>
      </footer>
    </main>
  )
}

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <img src={GENTAP_LOGO} alt="GenTap" />
      <span className="section-eyebrow">PAGE NOT FOUND</span>
      <h1>This digital page is unavailable.</h1>
      <p>
        The link may be incorrect, or this customer page may no longer
        be active.
      </p>
      <a href="/">Return to GenTap</a>
    </main>
  )
}

export default function App() {
  const slug = getCustomerSlug()

  const initialCustomer = slug
    ? getCustomerBySlug(slug)
    : customers.find((item) => item.isActive !== false)

  const [customer, setCustomer] = useState(initialCustomer || null)
  const [loading, setLoading] = useState(Boolean(slug && !initialCustomer))
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let cancelled = false

    if (!slug) {
      const defaultCustomer = customers.find(
        (item) => item.isActive !== false
      )

      setCustomer(defaultCustomer || null)
      setLoading(false)

      return () => {
        cancelled = true
      }
    }

    const localCustomer = getCustomerBySlug(slug)

    if (localCustomer) {
      setCustomer(localCustomer)
      setLoading(false)
    } else {
      setLoading(true)
    }

    async function refreshCustomer() {
      try {
        const result = await getPublicCustomer(slug)

        if (!cancelled && result) {
          setCustomer(result)
          setNotFound(false)
        }
      } catch (error) {
        console.error('Could not refresh public GenTap profile:', error)

        if (!cancelled && !localCustomer) {
          setCustomer(null)
          setNotFound(true)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    refreshCustomer()

    return () => {
      cancelled = true
    }
  }, [slug])

  if (loading) {
    return (
      <main className="not-found-page">
        <img src={GENTAP_LOGO} alt="GenTap" />
        <h2>Loading your digital page...</h2>
      </main>
    )
  }

  if (notFound || !customer) {
    return <NotFoundPage />
  }

  return <CustomerPage customer={customer} />
}

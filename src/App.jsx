
import { useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { customers, getCustomerBySlug } from './data/customers'
import './App.css'

function getSlugFromPath() {
  const match = window.location.pathname.match(/^\/p\/([^/]+)\/?$/)

  if (!match) return null

  try {
    return decodeURIComponent(match[1])
  } catch {
    return null
  }
}

function getButtonIcon(icon) {
  const icons = {
    website: '🌐',
    whatsapp: '💬',
    instagram: '📷',
    linkedin: '💼',
    location: '📍',
    email: '✉️',
    phone: '📞',
    brochure: '📄',
    facebook: 'f',
    youtube: '▶',
    catalogue: '📚',
  }

  return icons[icon] || '↗'
}

function isSafeDestination(url) {
  if (typeof url !== 'string') return false

  return /^(https?:\/\/|mailto:|tel:)/i.test(url.trim())
}

function getPageUrl(customer) {
  return `${window.location.origin}/p/${encodeURIComponent(customer.slug)}`
}

function CustomerPage({ customer }) {
  const [copied, setCopied] = useState(false)

  const pageUrl = getPageUrl(customer)

  const visibleButtons = customer.buttons.filter(
    (button) =>
      button.enabled &&
      button.label &&
      isSafeDestination(button.url),
  )

  async function copyPageLink() {
    try {
      await navigator.clipboard.writeText(pageUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy your GenTap page link:', pageUrl)
    }
  }

  function downloadQRCode() {
    const svg = document.querySelector('.qr-image svg')
    if (!svg) return

    const svgData = new XMLSerializer().serializeToString(svg)
    const svgBlob = new Blob([svgData], {
      type: 'image/svg+xml;charset=utf-8',
    })
    const url = URL.createObjectURL(svgBlob)

    const image = new Image()

    image.onload = () => {
      const canvas = document.createElement('canvas')
      const size = 1000

      canvas.width = size
      canvas.height = size

      const context = canvas.getContext('2d')

      if (!context) {
        URL.revokeObjectURL(url)
        return
      }

      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, size, size)
      context.drawImage(image, 0, 0, size, size)

      const downloadLink = document.createElement('a')
      downloadLink.download = `${customer.slug}-gentap-qr.png`
      downloadLink.href = canvas.toDataURL('image/png')
      downloadLink.click()

      URL.revokeObjectURL(url)
    }

    image.onerror = () => URL.revokeObjectURL(url)
    image.src = url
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

  const profileImage = customer.profileImage || customer.logo

  return (
    <main
      className="page-shell"
      style={{
        '--card-primary': customer.theme?.primary || '#073F35',
        '--card-secondary': customer.theme?.secondary || '#F2B44B',
        '--card-background': customer.theme?.background || '#F8F4E9',
        '--card-text': customer.theme?.text || '#052F28',
        '--card-font': customer.theme?.font || 'DM Sans',
      }}
    >
      <section className="customer-card">
        {customer.coverImage ? (
          <div className="customer-cover">
            <img
              src={customer.coverImage}
              alt={`${customer.name} cover`}
            />
          </div>
        ) : (
          <div className="customer-cover customer-cover-default" />
        )}

        <div className="customer-content">
          <div className="customer-profile">
            {profileImage ? (
              <img
                className="customer-avatar"
                src={profileImage}
                alt={`${customer.name} profile`}
              />
            ) : (
              <div className="customer-avatar customer-avatar-placeholder">
                {customer.name?.charAt(0)?.toUpperCase() || 'G'}
              </div>
            )}

            <div className="customer-heading">
              <h1>{customer.name}</h1>
              {customer.tagline && <p>{customer.tagline}</p>}
            </div>
          </div>

          {customer.description && (
            <p className="customer-description">
              {customer.description}
            </p>
          )}

          <div className="customer-links">
            {visibleButtons.map((button) => (
              <a
                className="customer-link-button"
                key={button.id}
                href={button.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="customer-link-icon">
                  {getButtonIcon(button.icon)}
                </span>

                <span className="customer-link-label">
                  {button.label}
                </span>

                <span className="customer-link-arrow">↗</span>
              </a>
            ))}
          </div>

          <section className="qr-section">
            <h2>Connect with us</h2>
            <p>Scan this QR code to open our GenTap page.</p>

            <div className="qr-image">
              <QRCodeSVG
                value={pageUrl}
                size={180}
                level="H"
                includeMargin
                bgColor="#ffffff"
                fgColor="#073F35"
              />
            </div>

            <div className="qr-actions">
              <button type="button" onClick={downloadQRCode}>
                Download QR Code
              </button>

              <button type="button" onClick={copyPageLink}>
                {copied ? 'Link Copied!' : 'Copy Page Link'}
              </button>

              <button type="button" onClick={sharePage}>
                Share Page
              </button>
            </div>
          </section>
        </div>

        <footer className="customer-footer">
          <span>Powered by GenTap</span>
        </footer>
      </section>
    </main>
  )
}

function NotFoundPage() {
  return (
    <main className="page-shell">
      <section className="not-found-card">
        <h1>Page not found</h1>
        <p>This GenTap page may not exist or may have been moved.</p>
        <a href="/">Go to GenTap home</a>
      </section>
    </main>
  )
}

export default function App() {
  const slug = useMemo(() => getSlugFromPath(), [])

  if (!slug) {
    return customers.length > 0
      ? <CustomerPage customer={customers[0]} />
      : <NotFoundPage />
  }

  const customer = getCustomerBySlug(slug)

  return customer
    ? <CustomerPage customer={customer} />
    : <NotFoundPage />
}

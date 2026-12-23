
import { apiRequest } from './api'

const CACHE_PREFIX = 'gentap_public_profile_'
const CACHE_DURATION = 24 * 60 * 60 * 1000

function getMediaUrl(url) {
  if (!url) return ''
  return url
}

function getCachedProfile(slug) {
  try {
    const cached = localStorage.getItem(
      CACHE_PREFIX + encodeURIComponent(slug)
    )

    if (!cached) return null

    const parsed = JSON.parse(cached)

    if (
      !parsed.savedAt ||
      Date.now() - parsed.savedAt > CACHE_DURATION ||
      !parsed.profile
    ) {
      return null
    }

    return parsed.profile
  } catch {
    return null
  }
}

function saveCachedProfile(slug, profile) {
  try {
    localStorage.setItem(
      CACHE_PREFIX + encodeURIComponent(slug),
      JSON.stringify({
        savedAt: Date.now(),
        profile,
      })
    )
  } catch {
    // Continue normally if browser storage is unavailable.
  }
}

function mapPublicCustomer(response) {
  const profile = response.profile || {}
  const theme = response.theme || {}

  return {
    id: profile.id,
    slug: profile.slug,
    name: profile.name || '',
    tagline: [profile.role, profile.company]
      .filter(Boolean)
      .join(' at '),
    description: profile.bio || '',

    profileImage: getMediaUrl(profile.profile_image),
    logo: null,
    coverImage: getMediaUrl(profile.cover_image),

    email: profile.email || '',
    phone: profile.phone || '',
    location: profile.location || '',
    website: profile.website || '',

    contact: {
      email: profile.email || '',
      phone: profile.phone || '',
      website: profile.website || '',
      address: profile.location || '',
    },

    buttons: [
      {
        id: 'email',
        label: 'Email',
        icon: 'email',
        url: profile.email ? `mailto:${profile.email}` : '',
        enabled: Boolean(profile.email),
      },
      {
        id: 'phone',
        label: 'Call',
        icon: 'phone',
        url: profile.phone ? `tel:${profile.phone}` : '',
        enabled: Boolean(profile.phone),
      },
      {
        id: 'website',
        label: 'Visit Website',
        icon: 'website',
        url: profile.website || '',
        enabled: Boolean(profile.website),
      },
    ],

    socialLinks: (response.social_links || []).map((item) => ({
      id: item.platform,
      label: item.label || item.platform,
      url: item.url,
      enabled: item.is_visible,
    })),

    services: (response.services || []).map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
    })),

    projects: (response.projects || []).map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      url: item.project_url,
      image: getMediaUrl(item.image),
    })),

    resources: [],
    gallery: [],

    sections: {
      contact: true,
      services: true,
      projects: true,
      resources: false,
      gallery: false,
      social: true,
      socialLinks: true,
      qrCode: true,
    },

    theme: {
      primary: theme.primary_color || '#073F35',
      secondary: theme.secondary_color || '#F2B44B',
      background: theme.background_color || '#F8F4E9',
      text: theme.text_color || '#052F28',
      font: theme.font_family || 'DM Sans',
    },

    isActive: true,
  }
}

export async function getPublicCustomer(slug) {
  // Reuse a recent profile immediately when available.
  const cachedProfile = getCachedProfile(slug)

  if (cachedProfile) {
    // Refresh the saved copy in the background for the next visit.
    apiRequest(
      `/profiles/public/${encodeURIComponent(slug)}/`
    )
      .then(mapPublicCustomer)
      .then((freshProfile) => saveCachedProfile(slug, freshProfile))
      .catch((error) => {
        console.warn('GenTap background refresh failed:', error)
      })

    return cachedProfile
  }

  // First visit: fetch the profile from the backend.
  const response = await apiRequest(
    `/profiles/public/${encodeURIComponent(slug)}/`
  )

  const customer = mapPublicCustomer(response)

  saveCachedProfile(slug, customer)

  return customer
}

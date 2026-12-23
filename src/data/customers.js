
import manasProfile from '../assets/manas-profile.jpeg'
import brandingImg from '../assets/project-branding.webp'
import websiteImg from '../assets/project-website.webp'
import strategyImg from '../assets/project-strategy.webp'

export const customers = [
  {
    id: 'customer-001',
    slug: 'manas-mayank',
    name: 'Manas Mayank',
    tagline: 'Marketing Executive | Web Development & Digital Technology',
    description:
      'I work across digital marketing, SEO, web development and technology to help businesses build their online presence and grow digitally.',

    profileImage: manasProfile,
    logo: null,
    coverImage: '',

    email: 'mayank.manas.2801@gmail.com',
    phone: '',
    location: '',
    website: 'https://manas-portfolio-wheat.vercel.app/',

    buttons: [
      {
        id: 'button-001',
        label: 'Visit Website',
        icon: 'website',
        url: 'https://manas-portfolio-wheat.vercel.app/',
        enabled: true,
      },
      {
        id: 'button-002',
        label: 'Email Me',
        icon: 'email',
        url: 'mailto:mayank.manas.2801@gmail.com',
        enabled: true,
      },
      {
        id: 'button-003',
        label: 'LinkedIn',
        icon: 'linkedin',
        url: 'https://www.linkedin.com/in/mayankmanas28/',
        enabled: true,
      },
      {
        id: 'button-004',
        label: 'Instagram',
        icon: 'instagram',
        url: 'https://www.instagram.com/manas__82/',
        enabled: true,
      },
    ],

    socialLinks: [
      {
        id: 'social-001',
        platform: 'LinkedIn',
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/mayankmanas28/',
        enabled: true,
      },
      {
        id: 'social-002',
        platform: 'Instagram',
        label: 'Instagram',
        url: 'https://www.instagram.com/manas__82/',
        enabled: true,
      },
    ],

    services: [
      {
        id: 'service-001',
        title: 'Web Development',
        description: 'Modern and responsive website development.',
      },
      {
        id: 'service-002',
        title: 'SEO & Organic Growth',
        description: 'Search engine optimisation and organic visibility.',
      },
      {
        id: 'service-003',
        title: 'Digital Marketing',
        description: 'Digital campaigns and online brand growth.',
      },
      {
        id: 'service-004',
        title: 'B2B Lead Generation',
        description: 'Business prospect research and lead generation.',
      },
    ],

    projects: [
      {
        id: 'project-001',
        title: 'Branding & Identity',
        description: 'Branding and digital identity work.',
        image: brandingImg,
      },
      {
        id: 'project-002',
        title: 'Website Development',
        description: 'Website design and development.',
        image: websiteImg,
        url: 'https://manas-portfolio-wheat.vercel.app/',
      },
      {
        id: 'project-003',
        title: 'Digital Strategy',
        description: 'Digital marketing and growth strategy.',
        image: strategyImg,
      },
    ],

    resources: [],
    gallery: [],

    sections: {
      contact: true,
      services: true,
      projects: true,
      resources: true,
      gallery: true,
      social: true,
      socialLinks: true,
      qrCode: true,
    },

    theme: {
      primary: '#0B5B4B',
      background: '#F8F4E9',
      text: '#052F28',
      font: 'DM Sans',
    },

    isActive: true,
  },
]

export function createCustomerTemplate() {
  return {
    id: `customer-${Date.now()}`,
    slug: '',
    name: '',
    tagline: '',
    description: '',
    profileImage: '',
    logo: '',
    coverImage: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    buttons: [],
    socialLinks: [],
    services: [],
    projects: [],
    resources: [],
    gallery: [],
    sections: {
      contact: true,
      services: true,
      projects: true,
      resources: true,
      gallery: true,
      social: true,
      socialLinks: true,
      qrCode: true,
    },
    theme: {
      primary: '#0B5B4B',
      background: '#F8F4E9',
      text: '#052F28',
      font: 'DM Sans',
    },
    isActive: true,
  }
}

export function getCustomerBySlug(slug) {
  return customers.find(
    (customer) => customer.slug === slug && customer.isActive
  )
}

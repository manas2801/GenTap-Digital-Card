
import manasProfile from '../assets/manas-profile.jpeg'
import brandingImage from '../assets/project-branding.png'
import websiteImage from '../assets/project-website.png'
import strategyImage from '../assets/project-strategy.png'

export const customers = [
  {
    id: 'customer-001',
    slug: 'manas-mayank',

    // Personal information
    name: 'Manas Mayank',
    tagline: 'Marketing Executive | Web Development & Digital Technology',
    description:
      'I work across digital marketing, SEO, web development and technology. I enjoy building digital experiences, helping businesses grow online and creating practical solutions through technology.',

    // Profile images
    logo: '',
    profileImage: manasProfile,
    coverImage: '',

    // Contact information
    contact: {
      phone: '',
      email: 'mayank.manas.2801@gmail.com',
      whatsapp: '',
      address: '',
      website: 'https://manas-portfolio-wheat.vercel.app/',
      mapUrl: '',
    },

    // Personal branding
    theme: {
      primary: '#073F35',
      secondary: '#F2B44B',
      background: '#F8F4E9',
      text: '#052F28',
      font: 'DM Sans',
    },

    // Main connection buttons
    buttons: [
      {
        id: 'portfolio',
        label: 'Explore My Portfolio',
        icon: 'website',
        url: 'https://manas-portfolio-wheat.vercel.app/',
        enabled: true,
      },
      {
        id: 'linkedin',
        label: 'Connect on LinkedIn',
        icon: 'linkedin',
        url: 'https://www.linkedin.com/in/mayankmanas28/',
        enabled: true,
      },
      {
        id: 'email',
        label: 'Email Me',
        icon: 'email',
        url: 'mailto:mayank.manas.2801@gmail.com',
        enabled: true,
      },
      {
        id: 'instagram',
        label: 'Follow on Instagram',
        icon: 'instagram',
        url: 'https://www.instagram.com/manas__82/',
        enabled: true,
      },
    ],

    // Social media profiles
    socialLinks: [
      {
        id: 'linkedin',
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/mayankmanas28/',
        enabled: true,
      },
      {
        id: 'instagram',
        label: 'Instagram',
        url: 'https://www.instagram.com/manas__82/',
        enabled: true,
      },
    ],

    // Services
    services: [
      {
        id: 'service-001',
        title: 'Web Development',
        description:
          'Building responsive and user-friendly websites and web applications.',
      },
      {
        id: 'service-002',
        title: 'SEO & Organic Growth',
        description:
          'Improving online visibility through SEO and content optimisation.',
      },
      {
        id: 'service-003',
        title: 'Digital Marketing',
        description:
          'Supporting brands through digital campaigns and social media management.',
      },
      {
        id: 'service-004',
        title: 'B2B Lead Generation',
        description:
          'Researching and identifying relevant business prospects and opportunities.',
      },
    ],

    // Featured projects
    projects: [
      {
        id: 'project-001',
        title: 'Branding & Identity',
        description:
          'Creative branding and digital identity work.',
        image: brandingImage,
      },
      {
        id: 'project-002',
        title: 'Website Development',
        description:
          'Website design and development for digital experiences.',
        image: websiteImage,
        url: 'https://manas-portfolio-wheat.vercel.app/',
      },
      {
        id: 'project-003',
        title: 'Digital Strategy',
        description:
          'Digital marketing and online growth strategy work.',
        image: strategyImage,
      },
    ],

    // Brochures and downloadable resources
    resources: [],

    // Image gallery
    gallery: [],

    // Page section visibility
    sections: {
      about: true,
      contact: true,
      services: true,
      projects: true,
      resources: true,
      gallery: true,
      socialLinks: true,
      qrCode: true,
    },

    isActive: true,
  },
]

export function getCustomerBySlug(slug) {
  return (
    customers.find(
      (customer) =>
        customer.slug === slug && customer.isActive !== false
    ) || null
  )
}

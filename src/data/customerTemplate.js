
/*
  GENTAP CUSTOMER TEMPLATE

  Swati can copy this object into customers.js
  and replace the information for each new customer.

  Each customer must have a unique ID and slug.
  Example: /p/customer-business-name
*/

const customerTemplate = {
  id: 'customer-002',
  slug: 'customer-business-name',

  // Basic customer information
  name: 'Customer Business Name',
  tagline: 'Your business tagline',
  description: 'Write a short introduction about this business.',

  // Image paths or full image URLs
  logo: '/customers/customer-logo.png',
  profileImage: '/customers/customer-profile.jpg',
  coverImage: '/customers/customer-cover.jpg',

  // Contact information
  contact: {
    phone: '+91 0000000000',
    email: 'hello@example.com',
    whatsapp: 'https://wa.me/910000000000',
    address: 'Business address',
    website: 'https://example.com',
    mapUrl: 'https://maps.google.com/',
  },

  // Customer-specific appearance
  theme: {
    primary: '#073F35',
    secondary: '#F2B44B',
    background: '#F8F4E9',
    text: '#052F28',
    font: 'DM Sans',
  },

  // Main action buttons
  buttons: [
    {
      id: 'website',
      label: 'Visit Website',
      icon: 'website',
      url: 'https://example.com',
      enabled: true,
    },
    {
      id: 'whatsapp',
      label: 'Contact on WhatsApp',
      icon: 'whatsapp',
      url: 'https://wa.me/910000000000',
      enabled: true,
    },
    {
      id: 'linkedin',
      label: 'Connect on LinkedIn',
      icon: 'linkedin',
      url: 'https://linkedin.com/',
      enabled: true,
    },
    {
      id: 'instagram',
      label: 'Follow on Instagram',
      icon: 'instagram',
      url: 'https://instagram.com/',
      enabled: true,
    },
    {
      id: 'location',
      label: 'Find Our Location',
      icon: 'location',
      url: 'https://maps.google.com/',
      enabled: true,
    },
  ],

  // Social media profiles
  socialLinks: [
    {
      id: 'instagram',
      label: 'Instagram',
      url: 'https://instagram.com/',
      enabled: true,
    },
    {
      id: 'facebook',
      label: 'Facebook',
      url: 'https://facebook.com/',
      enabled: false,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://linkedin.com/',
      enabled: false,
    },
    {
      id: 'youtube',
      label: 'YouTube',
      url: 'https://youtube.com/',
      enabled: false,
    },
  ],

  // Services
  services: [
    {
      id: 'service-001',
      title: 'Service Name',
      description: 'Describe the service offered.',
      image: '',
    },
  ],

  // Portfolio and projects
  projects: [
    {
      id: 'project-001',
      title: 'Project Name',
      description: 'Describe this project.',
      image: '',
      url: '',
    },
  ],

  // Brochures and catalogues
  resources: [
    {
      id: 'resource-001',
      title: 'Company Brochure',
      description: 'Download our company brochure.',
      url: 'https://example.com/brochure.pdf',
    },
  ],

  // Image gallery
  gallery: [],

  // Control which sections appear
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
}

export default customerTemplate


export const customers = [
  {
    id: 'customer-001',
    slug: 'demo-business',
    name: 'Your Business Name',
    tagline: 'Your business tagline goes here.',
    description:
      'Welcome to our business. Connect with us and explore our services through the links below.',

    logo: '',
    profileImage: '',
    coverImage: '',

    theme: {
      primary: '#073F35',
      secondary: '#F2B44B',
      background: '#F8F4E9',
      text: '#052F28',
      font: 'DM Sans',
    },

    buttons: [
      {
        id: 'website',
        label: 'Visit Our Website',
        icon: 'website',
        url: 'https://example.com',
        enabled: true,
      },
      {
        id: 'whatsapp',
        label: 'Chat on WhatsApp',
        icon: 'whatsapp',
        url: 'https://wa.me/919999999999',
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
        id: 'linkedin',
        label: 'Connect on LinkedIn',
        icon: 'linkedin',
        url: 'https://linkedin.com/',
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
  },

  {
    id: 'customer-002',
    slug: 'sample-cafe',
    name: 'Sample Cafe',
    tagline: 'Fresh flavours, memorable moments.',
    description:
      'Welcome to Sample Cafe. Explore our menu and connect with our team.',

    logo: '',
    profileImage: '',
    coverImage: '',

    theme: {
      primary: '#073F35',
      secondary: '#F2B44B',
      background: '#F8F4E9',
      text: '#052F28',
      font: 'DM Sans',
    },

    buttons: [
      {
        id: 'website',
        label: 'Visit Our Website',
        icon: 'website',
        url: 'https://example.com',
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
  },
];

export function getCustomerBySlug(slug) {
  return (
    customers.find((customer) => customer.slug === slug) || null
  );
}

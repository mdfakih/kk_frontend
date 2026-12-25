/** Facts about the hospital used across the site. */
export const site = {
  name: 'Khatoonbi Kazi Multispeciality Hospital',
  shortName: 'Kazi Hospital',
  tagline: 'Healing hands, caring hearts',
  phone: { label: '02522 236246', href: 'tel:+912522236246' },
  phoneAlt: { label: '02522 236247', href: 'tel:+912522236247' },
  email: 'kkazihospital@gmail.com',
  address: ['151, Bhusar Mohalla', 'Opposite Hindustani Masjid', 'Bhiwandi, Maharashtra'],
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Khatoonbi+Kazi+Multispeciality+Hospital+Bhiwandi',
  beds: 50,
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  /** Search engines stay out until a deployment says it is the real site. */
  isPreview: process.env.NEXT_PUBLIC_PREVIEW !== 'false',
} as const

export const ambulance = { label: '108', href: 'tel:108' } as const
export const nationalEmergency = { label: '112', href: 'tel:112' } as const

export const mainNav = [
  { href: '/doctors', label: 'Doctors' },
  { href: '/specialities', label: 'Specialities' },
  { href: '/symptoms', label: 'Symptom guide' },
  { href: '/patients', label: 'For patients' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const

export const footerNav = [
  {
    title: 'Appointments',
    links: [
      { href: '/book', label: 'Book an appointment' },
      { href: '/manage', label: 'Change or cancel a booking' },
      { href: '/doctors', label: 'Find a doctor' },
      { href: '/symptoms', label: 'Which doctor do I need?' },
    ],
  },
  {
    title: 'Care',
    links: [
      { href: '/emergency', label: 'Emergency' },
      { href: '/specialities', label: 'Specialities' },
      { href: '/health-checks', label: 'Health checks' },
      { href: '/patients', label: 'Patient guide' },
    ],
  },
  {
    title: 'Hospital',
    links: [
      { href: '/about', label: 'About us' },
      { href: '/careers', label: 'Careers' },
      { href: '/feedback', label: 'Give feedback' },
      { href: '/contact', label: 'Contact and directions' },
      { href: '/privacy', label: 'Privacy' },
    ],
  },
] as const

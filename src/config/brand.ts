export type NavItem = { label: string; href: string; path?: string };

const careersUrl = 'https://careers.rptclinic.com/';

export const brand = {
  name: 'RPT Clinic',
  legalName: 'RPT Clinic',
  tagline: 'Clear, practical health information for everyday decisions.',
  domain: 'rptclinic.com',
  logoUrl: 'https://rptclinic.com/wp-content/uploads/2026/01/Logo-Hexagon-128x128-1.png',
  footerLogoUrl: 'https://rptclinic.com/wp-content/uploads/2025/07/logo.png',
  logoAlt: 'RPT Clinic logo',
  socialImageUrl: 'https://rptclinic.com/health/social/rpt-clinic-treatment-2.jpg',
  socialImageAlt: 'RPT Clinic robotic precision therapy treatment',
  faviconUrl: '/health/favicon.svg',
  phone: '(248) 250-9387',
  phoneHref: '+12482509387',
  appointmentUrl: 'https://rptclinic.com/contact/',
  careersUrl,
  primaryColor: '#1E63D6',
  primaryDarkColor: '#1248A3',
  accentColor: '#EAF3FF',
  inkColor: '#17345C',
  mutedColor: '#52657D',
  surfaceColor: '#F5F8FC',
  headerNav: [
    { label: 'Health Library', href: 'https://rptclinic.com/health/', path: '/health' },
    { label: 'Locations', href: 'https://rptclinic.com/health/locations/', path: '/locations' },
    { label: 'Careers', href: careersUrl },
  ] satisfies NavItem[],
  footerNav: [
    { label: 'Health Library', href: '/health' },
    { label: 'Medical Review Policy', href: '/medical-review-policy' },
    { label: 'Privacy', href: '/privacy' },
    { label: 'Terms', href: '/terms' },
  ] satisfies NavItem[],
};

function normalizeSiteUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return withProtocol.replace(/^http:\/\//i, 'https://');
}

export const SITE_URL = normalizeSiteUrl(
  import.meta.env.VITE_SITE_URL?.trim() || 'https://klinik-kecantikan.id',
);
export const SITE_NAME = 'Klinik Kecantikan Medis';
export const SITE_TITLE = 'Klinik Kecantikan Medis | Perawatan Kulit Profesional';
export const SITE_DESCRIPTION =
  'Klinik kecantikan medis dengan dokter spesialis kulit untuk perawatan facial, skin brightening, anti-aging, dan laser therapy yang aman dan nyaman.';
export const DEFAULT_OG_IMAGE = '/assets/og-image.jpg';

export const ROUTES = {
  home: '/',
  programs: '/program-kecantikan',
  manage: '/kelola-dokter-dan-layanan',
} as const;

export const LEGACY_ROUTES = {
  programs: '/programs',
  manage: '/manage',
} as const;

export const SECTION_IDS = {
  layanan: 'layanan',
  dokter: 'dokter',
  program: 'program-unggulan',
  ulasan: 'ulasan',
} as const;

export const PAGE_SEO = {
  home: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    path: ROUTES.home,
    image: DEFAULT_OG_IMAGE,
  },
  programs: {
    title: 'Program Kecantikan | Klinik Kecantikan Medis',
    description:
      'Jelajahi program perawatan kulit dan estetika unggulan di Klinik Kecantikan Medis, mulai dari facial, skin brightening, anti-aging, hingga laser therapy.',
    path: ROUTES.programs,
    image: DEFAULT_OG_IMAGE,
  },
  manage: {
    title: 'Kelola Dokter & Layanan | Klinik Kecantikan Medis',
    description: 'Halaman pengelolaan data dokter dan layanan Klinik Kecantikan Medis.',
    path: ROUTES.manage,
    robots: 'noindex, nofollow',
  },
} as const;

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path.replace(/^http:\/\//i, 'https://');
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

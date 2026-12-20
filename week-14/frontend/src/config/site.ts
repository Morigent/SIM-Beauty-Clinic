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
  admin: '/admin',
  login: '/login',
  register: '/register',
  appointment: '/buat-janji',
} as const;

export const LEGACY_ROUTES = {
  programs: '/programs',
  programKecantikan: '/program-kecantikan',
  manage: '/manage',
  kelolaDokter: '/kelola-dokter-dan-layanan',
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
  admin: {
    title: 'Panel Admin | Klinik Kecantikan Medis',
    description: 'Halaman pengelolaan program kecantikan, dokter, dan layanan klinik.',
    path: ROUTES.admin,
    image: DEFAULT_OG_IMAGE,
    robots: 'noindex, nofollow',
  },
  login: {
    title: 'Login | Klinik Kecantikan Medis',
    description: 'Masuk ke akun pasien atau admin Klinik Kecantikan Medis.',
    path: ROUTES.login,
    image: DEFAULT_OG_IMAGE,
    robots: 'noindex, nofollow',
  },
  register: {
    title: 'Daftar Akun | Klinik Kecantikan Medis',
    description: 'Buat akun pasien Klinik Kecantikan Medis untuk membuat janji temu perawatan.',
    path: ROUTES.register,
    image: DEFAULT_OG_IMAGE,
    robots: 'noindex, nofollow',
  },
  appointment: {
    title: 'Buat Janji Temu | Klinik Kecantikan Medis',
    description: 'Pilih dokter, layanan, dan jadwal janji temu di Klinik Kecantikan Medis.',
    path: ROUTES.appointment,
    image: DEFAULT_OG_IMAGE,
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

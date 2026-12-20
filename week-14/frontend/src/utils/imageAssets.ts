export interface AssetVariant {
  width: number;
  height: number;
  webpSrcSet: string;
}

export const OPTIMIZED_ASSETS: Record<string, AssetVariant> = {
  '/assets/Dokter1.jpg': {
    width: 480,
    height: 640,
    webpSrcSet: '/assets/Dokter1-240.webp 240w, /assets/Dokter1-480.webp 480w',
  },
  '/assets/Dokter2.jpg': {
    width: 452,
    height: 678,
    webpSrcSet: '/assets/Dokter2-240.webp 240w, /assets/Dokter2-452.webp 452w',
  },
  '/assets/Dokter3.jpg': {
    width: 452,
    height: 678,
    webpSrcSet: '/assets/Dokter3-240.webp 240w, /assets/Dokter3-452.webp 452w',
  },
  '/assets/Dokter4.jpg': {
    width: 452,
    height: 678,
    webpSrcSet: '/assets/Dokter4-240.webp 240w, /assets/Dokter4-452.webp 452w',
  },
  '/assets/section.jpg': {
    width: 452,
    height: 678,
    webpSrcSet: '/assets/section-240.webp 240w, /assets/section-452.webp 452w',
  },
};

export function getAssetVariant(src: string): AssetVariant | null {
  if (!src.startsWith('/assets/')) return null;
  const [pathname] = src.split(/[?#]/);
  return OPTIMIZED_ASSETS[pathname] ?? null;
}

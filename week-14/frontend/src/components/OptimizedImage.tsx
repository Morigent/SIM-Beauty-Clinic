import { useEffect, useState, type ImgHTMLAttributes, type SyntheticEvent } from 'react';
import { getAssetVariant } from '../utils/imageAssets';

type NativeImgProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'alt' | 'width' | 'height' | 'loading' | 'decoding'
>;

export interface OptimizedImageProps extends NativeImgProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
  width?: number;
  height?: number;
  eager?: boolean;
  sizes?: string;
}

const DEFAULT_FALLBACK = '/assets/section.jpg';

export function OptimizedImage({
  src,
  alt,
  fallbackSrc = DEFAULT_FALLBACK,
  width,
  height,
  eager = false,
  sizes = '100vw',
  className,
  onError,
  ...rest
}: OptimizedImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  const asset = getAssetVariant(currentSrc);
  const resolvedWidth = width ?? asset?.width;
  const resolvedHeight = height ?? asset?.height;

  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      return;
    }
    event.currentTarget.onerror = null;
    onError?.(event);
  };

  const img = (
    <img
      {...rest}
      src={currentSrc}
      alt={alt}
      className={className}
      width={resolvedWidth}
      height={resolvedHeight}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={handleError}
      {...({ fetchpriority: eager ? 'high' : undefined } as Record<string, unknown>)}
    />
  );

  if (asset?.webpSrcSet) {
    return (
      <picture className="optimized-picture">
        <source type="image/webp" srcSet={asset.webpSrcSet} sizes={sizes} />
        {img}
      </picture>
    );
  }

  return img;
}

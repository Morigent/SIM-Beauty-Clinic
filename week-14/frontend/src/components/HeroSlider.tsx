import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SECTION_IDS } from '../config/site';
import { resolveMediaUrl } from '../services/clinicApi';
import type { Slide } from '../types/clinic';
import { OptimizedImage } from './OptimizedImage';

interface HeroSliderProps {
  slides: Slide[];
}

const TARGET_MAP: Record<string, string> = {
  '#services': `#${SECTION_IDS.layanan}`,
  '#doctors': `#${SECTION_IDS.dokter}`,
  '#programs': `#${SECTION_IDS.program}`,
  '#review': `#${SECTION_IDS.ulasan}`,
  '/programs': `#${SECTION_IDS.program}`,
  '/program-kecantikan': `#${SECTION_IDS.program}`,
  '/manage': `#${SECTION_IDS.layanan}`,
  '/kelola-dokter-dan-layanan': `#${SECTION_IDS.layanan}`,
};

function resolveSlideTarget(rawTarget: string): string {
  const target = rawTarget.trim();
  if (!target) return `#${SECTION_IDS.layanan}`;
  return TARGET_MAP[target] ?? target;
}

export function HeroSlider({ slides }: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [slides.length, paused, activeIndex]);

  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, slides.length]);

  if (slides.length === 0) {
    return (
      <section
        className="server-hero"
        id="hero"
        aria-roledescription="carousel"
        aria-label="Sorotan layanan klinik"
      >
        <h1 className="sr-only">Perawatan Kulit Berbasis Medis di Klinik Kecantikan Medis</h1>
        <article className="server-slide">
          <div className="server-slide-copy">
            <span className="hero-eyebrow">Klinik Kecantikan Modern</span>
            <h2 className="hero-title">Perawatan Kulit Berbasis Medis</h2>
            <p className="server-slide-description">
              Konsultasi dokter berpengalaman dengan teknologi estetika modern dan aman.
            </p>
            <a className="btn-action" href={`#${SECTION_IDS.program}`}>
              Lihat Program &rarr;
            </a>
          </div>
          <OptimizedImage
            className="server-slide-image"
            src={resolveMediaUrl('/assets/section.jpg')}
            alt="Perawatan kulit wajah oleh dokter estetika di Klinik Kecantikan Medis"
            fallbackSrc="/assets/section.jpg"
            eager
            sizes="(max-width: 860px) 230px, 290px"
          />
        </article>
      </section>
    );
  }

  const safeIndex = activeIndex < slides.length ? activeIndex : 0;
  const currentSlide = slides[safeIndex];

  return (
    <section
      className="server-hero"
      id="hero"
      aria-roledescription="carousel"
      aria-label="Sorotan layanan klinik"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <h1 className="sr-only">Perawatan Kulit Berbasis Medis di Klinik Kecantikan Medis</h1>
      <p className="sr-only" aria-live="polite">
        Slide {safeIndex + 1} dari {slides.length}: {currentSlide.title}
      </p>

      <div className="hero-viewport">
        <div
          className="hero-track"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {slides.map((slide, index) => {
            const target = resolveSlideTarget(slide.target);
            const isInternalRoute = target.startsWith('/') && !target.startsWith('/#');
            const isActive = index === safeIndex;

            return (
              <article
                key={slide.id}
                className="server-slide"
                aria-hidden={!isActive}
                {...({ inert: isActive ? undefined : '' } as Record<string, unknown>)}
              >
                <div className="server-slide-copy">
                  <div className="hero-meta">
                    <span className="hero-eyebrow">{slide.eyebrow}</span>
                    {slide.badge && <span className="hero-badge">{slide.badge}</span>}
                  </div>
                  <h2 className="hero-title">{slide.title}</h2>
                  <p className="server-slide-description">{slide.description}</p>
                  <p>
                    {isInternalRoute ? (
                      <Link
                        className="btn-action"
                        to={target}
                        tabIndex={isActive ? 0 : -1}
                      >
                        {slide.action} &rarr;
                      </Link>
                    ) : (
                      <a className="btn-action" href={target} tabIndex={isActive ? 0 : -1}>
                        {slide.action} &rarr;
                      </a>
                    )}
                  </p>
                </div>

                <OptimizedImage
                  className="server-slide-image"
                  src={resolveMediaUrl(slide.image)}
                  alt={
                    slide.image_alt?.trim() ||
                    `${slide.title} - suasana perawatan di Klinik Kecantikan Medis`
                  }
                  fallbackSrc="/assets/section.jpg"
                  eager={index === 0}
                  sizes="(max-width: 860px) 230px, 290px"
                />
              </article>
            );
          })}
        </div>
      </div>

      {slides.length > 1 && (
        <div className="hero-controls" role="tablist" aria-label="Pilih slide sorotan">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={index === safeIndex}
              className={`hero-dot ${index === safeIndex ? 'is-active' : ''}`}
              onClick={() => setActiveIndex(index)}
              aria-label={`Tampilkan slide ${index + 1}: ${slide.title}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

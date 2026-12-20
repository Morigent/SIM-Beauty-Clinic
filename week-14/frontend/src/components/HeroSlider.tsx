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

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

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
        <article className="server-slide">
          <div className="server-slide-copy">
            <span className="hero-eyebrow">Klinik Kecantikan Modern</span>
            <h1 className="hero-title">Perawatan Kulit Berbasis Medis</h1>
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
            sizes="(max-width: 860px) 280px, 340px"
          />
        </article>
      </section>
    );
  }

  const currentSlide = slides[activeIndex] ?? slides[0];
  const target = resolveSlideTarget(currentSlide.target);
  const isInternalRoute = target.startsWith('/') && !target.startsWith('/#');

  return (
    <section
      className="server-hero"
      id="hero"
      aria-roledescription="carousel"
      aria-label="Sorotan layanan klinik"
    >
      <article className="server-slide" aria-live="polite">
        <div className="server-slide-copy">
          <div className="hero-meta">
            <span className="hero-eyebrow">{currentSlide.eyebrow}</span>
            {currentSlide.badge && <span className="hero-badge">{currentSlide.badge}</span>}
          </div>
          <h1 className="hero-title">{currentSlide.title}</h1>
          <p className="server-slide-description">{currentSlide.description}</p>
          <p>
            {isInternalRoute ? (
              <Link className="btn-action" to={target}>
                {currentSlide.action} &rarr;
              </Link>
            ) : (
              <a className="btn-action" href={target}>
                {currentSlide.action} &rarr;
              </a>
            )}
          </p>
        </div>

        <OptimizedImage
          className="server-slide-image"
          src={resolveMediaUrl(currentSlide.image)}
          alt={
            currentSlide.image_alt?.trim() ||
            `${currentSlide.title} - suasana perawatan di Klinik Kecantikan Medis`
          }
          fallbackSrc="/assets/section.jpg"
          eager
          sizes="(max-width: 860px) 280px, 340px"
        />
      </article>

      {slides.length > 1 && (
        <div className="hero-controls" role="tablist" aria-label="Pilih slide sorotan">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              className={`hero-dot ${index === activeIndex ? 'is-active' : ''}`}
              onClick={() => setActiveIndex(index)}
              aria-label={`Tampilkan slide ${index + 1}: ${slide.title}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

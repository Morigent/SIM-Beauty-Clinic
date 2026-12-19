import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { resolveMediaUrl } from '../services/clinicApi';
import type { Slide } from '../types/clinic';

interface HeroSliderProps {
  slides: Slide[];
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
      <section className="server-hero" id="hero">
        <article className="server-slide">
          <div className="server-slide-copy">
            <span className="hero-eyebrow">Klinik Kecantikan Modern</span>
            <h1 className="hero-title">Perawatan Kulit Berbasis Medis</h1>
            <p className="server-slide-description">
              Konsultasi dokter berpengalaman dengan teknologi estetika modern dan aman.
            </p>
            <Link className="btn-action" to="/programs">
              Lihat Program &rarr;
            </Link>
          </div>
          <img
            className="server-slide-image"
            src={resolveMediaUrl('/assets/section.jpg')}
            alt="Klinik Kecantikan"
          />
        </article>
      </section>
    );
  }

  const currentSlide = slides[activeIndex] ?? slides[0];
  const isInternalRoute = currentSlide.target.startsWith('/') && !currentSlide.target.startsWith('/#');

  return (
    <section className="server-hero" id="hero">
      <article className="server-slide">
        <div className="server-slide-copy">
          <span className="hero-eyebrow">{currentSlide.eyebrow}</span>
          <h1 className="hero-title">{currentSlide.title}</h1>
          <p className="server-slide-description">{currentSlide.description}</p>
          <p>
            {isInternalRoute ? (
              <Link className="btn-action" to={currentSlide.target}>
                {currentSlide.action} &rarr;
              </Link>
            ) : (
              <a className="btn-action" href={currentSlide.target || '#services'}>
                {currentSlide.action} &rarr;
              </a>
            )}
          </p>
        </div>

        <img
          className="server-slide-image"
          src={resolveMediaUrl(currentSlide.image)}
          alt={currentSlide.image_alt ?? currentSlide.title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = resolveMediaUrl('/assets/section.jpg');
          }}
        />
      </article>

      {slides.length > 1 && (
        <div className="hero-controls">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={`hero-dot ${index === activeIndex ? 'is-active' : ''}`}
              onClick={() => setActiveIndex(index)}
              aria-label={`Tampilkan slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

import { useEffect, useState } from 'react';
import { SECTION_IDS } from '../config/site';
import { resolveMediaUrl } from '../services/clinicApi';
import type { Service } from '../types/clinic';
import { OptimizedImage } from './OptimizedImage';

interface ServiceShowcaseProps {
  services: Service[];
}

export function ServiceShowcase({ services }: ServiceShowcaseProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    if (services.length === 0) {
      setSelectedId(null);
      return;
    }
    const stillExists = services.some((service) => service.id === selectedId);
    if (!stillExists) {
      const firstAvailable =
        services.find((service) => service.status !== 'unavailable') ?? services[0];
      setSelectedId(firstAvailable.id);
    }
  }, [services, selectedId]);

  const activeService = services.find((service) => service.id === selectedId) ?? services[0];

  return (
    <section className="section" id={SECTION_IDS.layanan} aria-labelledby="service-title">
      <div className="section-header">
        <h2 className="section-title" id="service-title">
          Layanan Kami
        </h2>
        <div className="section-underline" aria-hidden="true" />
      </div>

      {services.length === 0 ? (
        <div className="empty-state">Belum ada data layanan.</div>
      ) : (
        <div className="services-layout">
          <aside className="services-sidebar" aria-label="Daftar layanan klinik">
            {services.map((service, index) => (
              <button
                key={service.id}
                type="button"
                className={`service-btn ${activeService?.id === service.id ? 'active' : ''}`}
                disabled={service.status === 'unavailable'}
                aria-pressed={activeService?.id === service.id}
                onClick={() => setSelectedId(service.id)}
              >
                <span>
                  <span className="service-number">{index + 1}.</span>
                  {service.name}
                </span>
                <span className={`status-badge ${service.badge_class}`}>
                  {service.status_label}
                </span>
              </button>
            ))}
          </aside>

          {activeService && (
            <div className="service-content">
              <div className="service-img-wrap">
                <OptimizedImage
                  src={resolveMediaUrl(activeService.image)}
                  alt={`Perawatan ${activeService.name} di Klinik Kecantikan Medis`}
                  fallbackSrc="/assets/section.jpg"
                  className="service-img"
                  sizes="(max-width: 860px) 92vw, 720px"
                />
              </div>
              <div className="service-desc-card">
                <h3>{activeService.name}</h3>
                <p>{activeService.description}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

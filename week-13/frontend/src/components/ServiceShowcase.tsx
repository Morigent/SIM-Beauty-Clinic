import { useEffect, useState } from 'react';
import { resolveMediaUrl } from '../services/clinicApi';
import type { Service } from '../types/clinic';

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
    const stillExists = services.some((s) => s.id === selectedId);
    if (!stillExists) {
      const firstAvailable = services.find((s) => s.status !== 'unavailable') ?? services[0];
      setSelectedId(firstAvailable.id);
    }
  }, [services, selectedId]);

  const activeService = services.find((s) => s.id === selectedId) ?? services[0];

  return (
    <section className="section" id="services">
      <div className="section-header">
        <h2 className="section-title">Layanan Kami</h2>
        <div className="section-underline" />
      </div>

      {services.length === 0 ? (
        <div className="empty-state">Belum ada data layanan dari API Laravel.</div>
      ) : (
        <div className="services-layout">
          <aside className="services-sidebar">
            {services.map((service, index) => (
              <button
                key={service.id}
                type="button"
                className={`service-btn ${activeService?.id === service.id ? 'active' : ''}`}
                disabled={service.status === 'unavailable'}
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
                <img
                  src={resolveMediaUrl(activeService.image)}
                  alt={activeService.name}
                  className="service-img"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = resolveMediaUrl('/assets/section.jpg');
                  }}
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

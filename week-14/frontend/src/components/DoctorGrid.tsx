import { SECTION_IDS } from '../config/site';
import { resolveMediaUrl } from '../services/clinicApi';
import type { Doctor } from '../types/clinic';
import { OptimizedImage } from './OptimizedImage';

interface DoctorGridProps {
  doctors: Doctor[];
}

export function DoctorGrid({ doctors }: DoctorGridProps) {
  return (
    <section className="section" id={SECTION_IDS.dokter} aria-labelledby="doctor-grid-title">
      <div className="section-header">
        <h2 className="section-title" id="doctor-grid-title">
          Dokter Kami
        </h2>
        <div className="section-underline" aria-hidden="true" />
      </div>

      {doctors.length === 0 ? (
        <div className="empty-state">Belum ada data dokter.</div>
      ) : (
        <div className="doctors-grid">
          {doctors.map((doctor, index) => {
            const fallbackImage = resolveMediaUrl(`/assets/Dokter${(index % 4) + 1}.jpg`);
            return (
              <article key={doctor.id} className="doctor-card">
                <span className="doctor-number" aria-hidden="true">
                  {index + 1}
                </span>
                <div className="doctor-img-wrap">
                  <OptimizedImage
                    src={resolveMediaUrl(doctor.image, `/assets/Dokter${(index % 4) + 1}.jpg`)}
                    alt={`Foto ${doctor.name}, ${doctor.specialty} di Klinik Kecantikan Medis`}
                    fallbackSrc={fallbackImage}
                    className="doctor-img"
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 270px"
                  />
                </div>
                <div className="doctor-info">
                  <p className="doctor-name">{doctor.name}</p>
                  <p className="doctor-spec">{doctor.specialty}</p>
                  <p className="doctor-stats">{doctor.patients}</p>
                  <span className={`status-badge ${doctor.badge_class}`}>
                    {doctor.status_label}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

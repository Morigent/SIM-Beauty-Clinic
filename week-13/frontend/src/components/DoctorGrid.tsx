import { resolveMediaUrl } from '../services/clinicApi';
import type { Doctor } from '../types/clinic';

interface DoctorGridProps {
  doctors: Doctor[];
}

export function DoctorGrid({ doctors }: DoctorGridProps) {
  return (
    <section className="section" id="doctors">
      <div className="section-header">
        <h2 className="section-title">Dokter Kami</h2>
        <div className="section-underline" />
      </div>

      {doctors.length === 0 ? (
        <div className="empty-state">Belum ada data dokter dari API Laravel.</div>
      ) : (
        <div className="doctors-grid">
          {doctors.map((doctor, index) => (
            <article key={doctor.id} className="doctor-card">
              <span className="doctor-number">{index + 1}</span>
              <div className="doctor-img-wrap">
                <img
                  src={resolveMediaUrl(doctor.image, `/assets/Dokter${(index % 4) + 1}.jpg`)}
                  alt={doctor.name}
                  className="doctor-img"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = resolveMediaUrl(`/assets/Dokter${(index % 4) + 1}.jpg`);
                  }}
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
          ))}
        </div>
      )}
    </section>
  );
}

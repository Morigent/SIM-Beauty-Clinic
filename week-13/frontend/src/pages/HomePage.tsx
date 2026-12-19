import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiTesterConsole } from '../components/ApiTesterConsole';
import { DoctorGrid } from '../components/DoctorGrid';
import { HeroSlider } from '../components/HeroSlider';
import { ReviewBanner } from '../components/ReviewBanner';
import { ServiceShowcase } from '../components/ServiceShowcase';
import { API_BASE_URL, clinicApi, resolveMediaUrl } from '../services/clinicApi';
import type { Doctor, Program, Service, Slide } from '../types/clinic';

export function HomePage() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setErrorMsg(null);
      const [slidesData, doctorsData, servicesData, programsData] = await Promise.all([
        clinicApi.getSlides(),
        clinicApi.getDoctors(),
        clinicApi.getServices(),
        clinicApi.getPrograms(),
      ]);
      setSlides(slidesData);
      setDoctors(doctorsData);
      setServices(servicesData);
      setPrograms(programsData);
    } catch (err) {
      setErrorMsg(
        `Tidak dapat memuat data dari backend (${API_BASE_URL}): ${(err as Error).message}. Pastikan server Laravel (port 8000), CORS, dan MySQL aktif.`,
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <main>
      {errorMsg && (
        <div className="page-container" style={{ paddingBottom: 0 }}>
          <div className="alert alert-error">{errorMsg}</div>
        </div>
      )}

      {loading ? (
        <div className="page-container">
          <div className="empty-state">Memuat data klinik dari {API_BASE_URL}...</div>
        </div>
      ) : (
        <>
          <HeroSlider slides={slides} />
          <DoctorGrid doctors={doctors} />
          <ServiceShowcase services={services} />

          <section className="section" id="programs-preview">
            <div className="section-header">
              <h2 className="section-title">Program Unggulan</h2>
              <div className="section-underline" />
            </div>

            {programs.length === 0 ? (
              <div className="empty-state">
                Belum ada program tersimpan di database.{' '}
                <Link to="/programs" style={{ color: 'var(--teal)', fontWeight: 600 }}>
                  Tambah Program sekarang &rarr;
                </Link>
              </div>
            ) : (
              <>
                <div className="programs-grid">
                  {programs.slice(0, 6).map((program) => {
                    const imgSrc = resolveMediaUrl(program.image_url ?? program.image);
                    return (
                      <article key={program.id} className="program-card">
                        {program.image && (
                          <img src={imgSrc} alt={program.nama} className="program-img" />
                        )}
                        <div className="program-body">
                          <h3 className="program-name">{program.nama}</h3>
                          {program.deskripsi && <p className="program-desc">{program.deskripsi}</p>}
                        </div>
                      </article>
                    );
                  })}
                </div>
                <div style={{ textAlign: 'center', marginTop: '1.8rem' }}>
                  <Link className="btn-action" to="/programs">
                    Kelola Semua Program (CRUD) &rarr;
                  </Link>
                </div>
              </>
            )}
          </section>

          <ApiTesterConsole onMutated={loadData} />
          <ReviewBanner />
        </>
      )}
    </main>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { DoctorGrid } from '../components/DoctorGrid';
import { HeroSlider } from '../components/HeroSlider';
import { OptimizedImage } from '../components/OptimizedImage';
import { ReviewBanner } from '../components/ReviewBanner';
import { ServiceShowcase } from '../components/ServiceShowcase';
import { PAGE_SEO, ROUTES, SECTION_IDS } from '../config/site';
import { useSeo } from '../seo/useSeo';
import { clinicApi, resolveMediaUrl } from '../services/clinicApi';
import type { Doctor, Program, Service, Slide } from '../types/clinic';

export function HomePage() {
  useSeo(PAGE_SEO.home);
  const { hash } = useLocation();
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
      setErrorMsg(`Tidak dapat memuat data klinik: ${(err as Error).message}.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (loading || !hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [loading, hash]);

  return (
    <main id="konten-utama">
      <HeroSlider slides={slides} />

      {errorMsg && (
        <div className="page-container" style={{ paddingBottom: 0 }}>
          <div className="alert alert-error" role="alert">
            {errorMsg}
          </div>
        </div>
      )}

      {loading ? (
        <div className="page-container">
          <div className="empty-state">Memuat data klinik...</div>
        </div>
      ) : (
        <>
          <DoctorGrid doctors={doctors} />
          <ServiceShowcase services={services} />

          <section
            className="section"
            id={SECTION_IDS.program}
            aria-labelledby="program-preview-title"
          >
            <div className="section-header">
              <h2 className="section-title" id="program-preview-title">
                Program Unggulan
              </h2>
              <div className="section-underline" aria-hidden="true" />
            </div>

            {programs.length === 0 ? (
              <div className="empty-state">
                Belum ada program tersimpan di database.{' '}
                <Link to={ROUTES.programs} style={{ color: 'var(--teal)', fontWeight: 600 }}>
                  Tambah Program sekarang &rarr;
                </Link>
              </div>
            ) : (
              <>
                <div className="programs-grid">
                  {programs.slice(0, 6).map((program) => (
                    <article key={program.id} className="program-card">
                      {program.image && (
                        <OptimizedImage
                          src={resolveMediaUrl(program.image_url ?? program.image)}
                          alt={`Gambar program ${program.nama}${
                            program.deskripsi ? `: ${program.deskripsi}` : ''
                          }`}
                          fallbackSrc="/assets/section.jpg"
                          className="program-img"
                          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 360px"
                        />
                      )}
                      <div className="program-body">
                        <h3 className="program-name">{program.nama}</h3>
                        {program.deskripsi && (
                          <p className="program-desc">{program.deskripsi}</p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
                <div style={{ textAlign: 'center', marginTop: '1.8rem' }}>
                  <Link className="btn-action" to={ROUTES.programs}>
                    Lihat &amp; Kelola Semua Program &rarr;
                  </Link>
                </div>
              </>
            )}
          </section>

          <ReviewBanner />
        </>
      )}
    </main>
  );
}

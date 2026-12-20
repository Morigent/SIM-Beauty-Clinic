import { useSearchParams } from 'react-router-dom';
import { ClinicPanel } from '../components/ClinicPanel';
import { ProgramsPanel } from '../components/ProgramsPanel';
import { PAGE_SEO } from '../config/site';
import { useSeo } from '../seo/useSeo';

export function AdminPage() {
  useSeo(PAGE_SEO.admin);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'program' ? 'programs' : 'clinic';

  return (
    <main id="konten-utama" className="page-container">
      <div className="page-head">
        <h1>Panel Admin Klinik</h1>
        <p className="page-sub">
          Kelola program kecantikan, dokter, dan layanan Klinik Kecantikan Medis.
        </p>
      </div>

      <div className="crud-tabs admin-tabs" role="tablist" aria-label="Menu admin">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'programs'}
          className={`crud-tab ${activeTab === 'programs' ? 'active' : ''}`}
          onClick={() => setSearchParams({ tab: 'program' })}
        >
          Program Kecantikan
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'clinic'}
          className={`crud-tab ${activeTab === 'clinic' ? 'active' : ''}`}
          onClick={() => setSearchParams({ tab: 'clinic' })}
        >
          Dokter &amp; Layanan
        </button>
      </div>

      {activeTab === 'programs' ? <ProgramsPanel /> : <ClinicPanel />}
    </main>
  );
}

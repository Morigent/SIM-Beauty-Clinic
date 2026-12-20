import { useSearchParams } from 'react-router-dom';
import { AppointmentsPanel } from '../components/AppointmentsPanel';
import { ClinicPanel } from '../components/ClinicPanel';
import { ProgramsPanel } from '../components/ProgramsPanel';
import { PAGE_SEO } from '../config/site';
import { useSeo } from '../seo/useSeo';

type AdminTab = 'programs' | 'clinic' | 'appointments';

export function AdminPage() {
  useSeo(PAGE_SEO.admin);
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: AdminTab =
    tabParam === 'program'
      ? 'programs'
      : tabParam === 'appointment'
        ? 'appointments'
        : 'clinic';

  return (
    <main id="konten-utama" className="page-container">
      <div className="page-head">
        <h1>Panel Admin Klinik</h1>
        <p className="page-sub">
          Kelola program kecantikan, dokter, layanan, dan janji temu Klinik Kecantikan Medis.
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
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'appointments'}
          className={`crud-tab ${activeTab === 'appointments' ? 'active' : ''}`}
          onClick={() => setSearchParams({ tab: 'appointment' })}
        >
          Janji Temu
        </button>
      </div>

      {activeTab === 'programs' && <ProgramsPanel />}
      {activeTab === 'clinic' && <ClinicPanel />}
      {activeTab === 'appointments' && <AppointmentsPanel />}
    </main>
  );
}

import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { LEGACY_ROUTES, ROUTES } from './config/site';
import { HomePage } from './pages/HomePage';

const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((module) => ({ default: module.AdminPage })),
);

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const frame = window.requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return () => window.cancelAnimationFrame(frame);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function PageLoader() {
  return (
    <main id="konten-utama" className="page-container">
      <div className="empty-state">Memuat halaman...</div>
    </main>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <a className="skip-link" href="#konten-utama">
        Lewati ke konten utama
      </a>
      <ScrollManager />
      <Navbar />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path={ROUTES.home} element={<HomePage />} />
          <Route path={ROUTES.admin} element={<AdminPage />} />
          <Route
            path={LEGACY_ROUTES.programs}
            element={<Navigate to={`${ROUTES.admin}?tab=program`} replace />}
          />
          <Route
            path={LEGACY_ROUTES.programKecantikan}
            element={<Navigate to={`${ROUTES.admin}?tab=program`} replace />}
          />
          <Route
            path={LEGACY_ROUTES.manage}
            element={<Navigate to={`${ROUTES.admin}?tab=clinic`} replace />}
          />
          <Route
            path={LEGACY_ROUTES.kelolaDokter}
            element={<Navigate to={`${ROUTES.admin}?tab=clinic`} replace />}
          />
          <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
        </Routes>
      </Suspense>
      <Footer />
    </BrowserRouter>
  );
}

export default App;

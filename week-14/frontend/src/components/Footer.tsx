import { Link } from 'react-router-dom';
import { ROUTES, SECTION_IDS } from '../config/site';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Link to={ROUTES.home} className="logo">
          <span className="logo-mark" aria-hidden="true">
            K
          </span>
          <span className="logo-text">
            Klinik
            <span className="sr-only"> Kecantikan Medis - Beranda</span>
          </span>
        </Link>

        <nav className="footer-links" aria-label="Navigasi footer">
          <Link to={ROUTES.home}>Beranda</Link>
          <Link to={`${ROUTES.home}#${SECTION_IDS.dokter}`}>Dokter Kami</Link>
          <Link to={`${ROUTES.home}#${SECTION_IDS.layanan}`}>Layanan</Link>
          <Link to={`${ROUTES.home}#${SECTION_IDS.program}`}>Program</Link>
          <Link to={ROUTES.admin}>Admin</Link>
        </nav>
      </div>

      <p>
        &copy; {year} Klinik Kecantikan Medis. Perawatan kulit profesional dan aman.
      </p>
    </footer>
  );
}

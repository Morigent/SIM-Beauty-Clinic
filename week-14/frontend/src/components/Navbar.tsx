import { Link, NavLink } from 'react-router-dom';
import { ROUTES, SECTION_IDS } from '../config/site';

export function Navbar() {
  const layananUrl = `${ROUTES.home}#${SECTION_IDS.layanan}`;

  return (
    <header className="site-header">
      <Link to={ROUTES.home} className="logo">
        <span className="logo-mark" aria-hidden="true">
          K
        </span>
        <span className="logo-text">
          Klinik
          <span className="sr-only"> Kecantikan Medis - Beranda</span>
        </span>
      </Link>

      <nav className="main-nav" aria-label="Navigasi utama">
        <NavLink
          to={ROUTES.home}
          end
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Beranda
        </NavLink>
        <NavLink
          to={ROUTES.programs}
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Program Kecantikan
        </NavLink>
        <NavLink
          to={ROUTES.manage}
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Kelola Dokter &amp; Layanan
        </NavLink>
      </nav>

      <div className="header-actions">
        <Link className="btn-janji" to={layananUrl}>
          Buat Janji
        </Link>
      </div>
    </header>
  );
}

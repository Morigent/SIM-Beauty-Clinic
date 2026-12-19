import { Link, NavLink } from 'react-router-dom';

export function Navbar() {
  return (
    <>
    

      <header className="site-header">
        <Link to="/" className="logo">
          <span className="logo-mark" aria-hidden="true">
            K
          </span>
          <span className="logo-text">Klinik</span>
        </Link>

        <nav className="main-nav" aria-label="Navigasi utama">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Beranda
          </NavLink>
          <NavLink
            to="/manage"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Kelola Dokter &amp; Layanan
          </NavLink>
          <NavLink
            to="/programs"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Program
          </NavLink>
        </nav>

        <div className="header-actions">
          <a className="btn-janji" href="/#services">
            Buat Janji
          </a>
        </div>
      </header>
    </>
  );
}

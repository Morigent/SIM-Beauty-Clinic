import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ROUTES, SECTION_IDS } from '../config/site';

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const appointmentUrl = user
    ? user.role === 'admin'
      ? ROUTES.admin
      : `${ROUTES.home}#${SECTION_IDS.layanan}`
    : `${ROUTES.login}?next=janji`;

  async function handleLogout() {
    await logout();
    navigate(ROUTES.home);
  }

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
        <Link className="nav-link" to={`${ROUTES.home}#${SECTION_IDS.dokter}`}>
          Dokter
        </Link>
        <Link className="nav-link" to={`${ROUTES.home}#${SECTION_IDS.layanan}`}>
          Layanan
        </Link>
        <Link className="nav-link" to={`${ROUTES.home}#${SECTION_IDS.program}`}>
          Program
        </Link>
      </nav>

      <div className="header-actions">
        {!loading && user && (
          <span className="user-greeting">
            Halo, {user.name}
            <span className="user-role">{user.role === 'admin' ? 'Admin' : 'Pasien'}</span>
          </span>
        )}
        {!loading && !user && (
          <Link className="login-link" to={ROUTES.login}>
            Masuk
          </Link>
        )}
        {user?.role === 'admin' ? (
          <Link className="btn-janji" to={ROUTES.admin}>
            Panel Admin
          </Link>
        ) : (
          <Link className="btn-janji" to={appointmentUrl}>
            Buat Janji
          </Link>
        )}
        {!loading && user && (
          <button type="button" className="btn-logout" onClick={handleLogout}>
            Keluar
          </button>
        )}
      </div>
    </header>
  );
}

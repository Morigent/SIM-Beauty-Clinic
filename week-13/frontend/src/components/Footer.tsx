import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Link to="/" className="logo">
          <span className="logo-mark" aria-hidden="true">
            K
          </span>
          <span className="logo-text">Klinik</span>
        </Link>

        <div className="footer-links">
          <Link to="/">Beranda</Link>
          <Link to="/manage">Dokter &amp; Layanan</Link>
          <Link to="/programs">Program</Link>
        </div>
      </div>

      <p>&copy; {new Date().getFullYear()} Klinik Kecantikan · Week 13 React + Laravel API.</p>
    </footer>
  );
}

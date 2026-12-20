import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { PAGE_SEO, ROUTES, SECTION_IDS } from '../config/site';
import { useSeo } from '../seo/useSeo';
import { ApiRequestError } from '../services/clinicApi';
import type { AuthUser, UserRole } from '../types/clinic';

function targetForRole(role: UserRole, next: string | null): string {
  if (next === 'janji') {
    return role === 'admin'
      ? ROUTES.admin
      : `${ROUTES.home}#${SECTION_IDS.layanan}`;
  }
  if (next && next.startsWith('/') && !next.startsWith('//')) {
    return next;
  }
  return role === 'admin' ? ROUTES.admin : ROUTES.home;
}

export function LoginPage() {
  useSeo(PAGE_SEO.login);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get('next');
  const { user, loading, login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);

  useEffect(() => {
    if (!loading && user) {
      navigate(targetForRole(user.role, next), { replace: true });
    }
  }, [loading, user, next, navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessages([]);
    try {
      const loggedInUser: AuthUser = await login(email.trim(), password);
      navigate(targetForRole(loggedInUser.role, next), { replace: true });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setErrorMessages(err.allMessages);
      } else {
        setErrorMessages([(err as Error).message]);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main id="konten-utama" className="page-container">
        <div className="empty-state">Memeriksa sesi login...</div>
      </main>
    );
  }

  return (
    <main id="konten-utama" className="page-container">
      <section className="panel-card login-card" aria-labelledby="login-title">
        <span className="eyebrow">Masuk Akun</span>
        <h1 id="login-title">Login Klinik Kecantikan</h1>
        <p className="page-sub">
          Masuk sebagai pasien untuk membuat janji temu, atau sebagai admin untuk mengelola data
          klinik.
        </p>

        {errorMessages.length > 0 && (
          <div className="alert alert-error" role="alert">
            <ul>
              {errorMessages.map((message, index) => (
                <li key={index}>{message}</li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              className="field-input"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              placeholder="nama@email.com"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="field-input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              placeholder="Masukkan password"
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="login-hint">
          <strong>Akun demo:</strong>
          <p>Admin: admin@klinik.com / password123</p>
          <p>User: pasien@klinik.com / password123</p>
        </div>

        <p className="login-back">
          <Link to={ROUTES.home}>Kembali ke beranda</Link>
        </p>
      </section>
    </main>
  );
}

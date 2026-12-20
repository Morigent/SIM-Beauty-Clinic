import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { resolveAuthRedirect } from '../auth/redirect';
import { PAGE_SEO, ROUTES } from '../config/site';
import { useSeo } from '../seo/useSeo';
import { ApiRequestError, type ValidationErrors } from '../services/clinicApi';

export function RegisterPage() {
  useSeo(PAGE_SEO.register);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get('next');
  const { user, loading, register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (!loading && user) {
      navigate(resolveAuthRedirect(user.role, next), { replace: true });
    }
  }, [loading, user, next, navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessages([]);
    setFieldErrors({});
    try {
      const registeredUser = await register(
        name.trim(),
        email.trim(),
        password,
        passwordConfirmation,
      );
      navigate(resolveAuthRedirect(registeredUser.role, next), { replace: true });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setFieldErrors(err.errors);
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

  const loginUrl = next ? `${ROUTES.login}?next=${encodeURIComponent(next)}` : ROUTES.login;

  return (
    <main id="konten-utama" className="page-container">
      <section className="panel-card login-card" aria-labelledby="register-title">
        <span className="eyebrow">Daftar Akun</span>
        <h1 id="register-title">Buat Akun Pasien</h1>
        <p className="page-sub">
          Daftar untuk membuat janji temu perawatan di Klinik Kecantikan Medis.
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
            <label htmlFor="register-name">Nama Lengkap</label>
            <input
              id="register-name"
              type="text"
              className={`field-input ${fieldErrors.name ? 'is-invalid' : ''}`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              placeholder="Contoh: Siti Aminah"
              required
            />
            {fieldErrors.name?.map((message, index) => (
              <p key={index} className="field-error">
                {message}
              </p>
            ))}
          </div>

          <div className="form-field">
            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              className={`field-input ${fieldErrors.email ? 'is-invalid' : ''}`}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              placeholder="nama@email.com"
              required
            />
            {fieldErrors.email?.map((message, index) => (
              <p key={index} className="field-error">
                {message}
              </p>
            ))}
          </div>

          <div className="form-field">
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              className={`field-input ${fieldErrors.password ? 'is-invalid' : ''}`}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              minLength={8}
              required
            />
            {fieldErrors.password?.map((message, index) => (
              <p key={index} className="field-error">
                {message}
              </p>
            ))}
          </div>

          <div className="form-field">
            <label htmlFor="register-password-confirmation">Konfirmasi Password</label>
            <input
              id="register-password-confirmation"
              type="password"
              className={`field-input ${
                fieldErrors.password_confirmation ? 'is-invalid' : ''
              }`}
              value={passwordConfirmation}
              onChange={(event) => setPasswordConfirmation(event.target.value)}
              autoComplete="new-password"
              placeholder="Ulangi password"
              minLength={8}
              required
            />
            {fieldErrors.password_confirmation?.map((message, index) => (
              <p key={index} className="field-error">
                {message}
              </p>
            ))}
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Mendaftar...' : 'Daftar'}
          </button>
        </form>

        <p className="login-back">
          Sudah punya akun? <Link to={loginUrl}>Masuk di sini</Link>
        </p>
        <p className="login-back">
          <Link to={ROUTES.home}>Kembali ke beranda</Link>
        </p>
      </section>
    </main>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { OptimizedImage } from '../components/OptimizedImage';
import { PAGE_SEO } from '../config/site';
import { useSeo } from '../seo/useSeo';
import {
  ApiRequestError,
  clinicApi,
  resolveMediaUrl,
  type ValidationErrors,
} from '../services/clinicApi';
import type { Doctor, DoctorStatus, Service, ServiceStatus } from '../types/clinic';

type ManageTab = 'doctors' | 'services';

export function ManageClinicPage() {
  useSeo(PAGE_SEO.manage);
  const [tab, setTab] = useState<ManageTab>('doctors');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});

  // Doctor form state
  const [editingDocId, setEditingDocId] = useState<number | null>(null);
  const [docName, setDocName] = useState('');
  const [docSpec, setDocSpec] = useState('');
  const [docPatients, setDocPatients] = useState('1.0k+ Pasien');
  const [docStatus, setDocStatus] = useState<DoctorStatus>('available');
  const [docImage, setDocImage] = useState('/assets/Dokter1.jpg');

  // Service form state
  const [editingSrvId, setEditingSrvId] = useState<number | null>(null);
  const [srvName, setSrvName] = useState('');
  const [srvDesc, setSrvDesc] = useState('');
  const [srvStatus, setSrvStatus] = useState<ServiceStatus>('available');
  const [srvImage, setSrvImage] = useState('/assets/section.jpg');

  const loadAll = useCallback(async () => {
    try {
      const [docs, srvs] = await Promise.all([
        clinicApi.getDoctors(),
        clinicApi.getServices(),
      ]);
      setDoctors(docs);
      setServices(srvs);
    } catch (err) {
      setErrorMessages([(err as Error).message]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  function clearFeedback() {
    setSuccessMsg(null);
    setErrorMessages([]);
    setFieldErrors({});
  }

  function resetDoctorForm() {
    setEditingDocId(null);
    setDocName('');
    setDocSpec('');
    setDocPatients('1.0k+ Pasien');
    setDocStatus('available');
    setDocImage('/assets/Dokter1.jpg');
  }

  function resetServiceForm() {
    setEditingSrvId(null);
    setSrvName('');
    setSrvDesc('');
    setSrvStatus('available');
    setSrvImage('/assets/section.jpg');
  }

  function handleEditDoctor(doc: Doctor) {
    clearFeedback();
    setTab('doctors');
    setEditingDocId(doc.id);
    setDocName(doc.name);
    setDocSpec(doc.specialty);
    setDocPatients(doc.patients);
    setDocStatus(doc.status);
    setDocImage(doc.image);
  }

  function handleEditService(srv: Service) {
    clearFeedback();
    setTab('services');
    setEditingSrvId(srv.id);
    setSrvName(srv.name);
    setSrvDesc(srv.description);
    setSrvStatus(srv.status);
    setSrvImage(srv.image);
  }

  async function handleDoctorSubmit(e: React.FormEvent) {
    e.preventDefault();
    clearFeedback();
    setSaving(true);
    const payload = {
      name: docName,
      specialty: docSpec,
      patients: docPatients,
      status: docStatus,
      image: docImage || undefined,
    };

    try {
      if (editingDocId !== null) {
        const updated = await clinicApi.updateDoctor(editingDocId, payload);
        setDoctors((prev) => prev.map((d) => (d.id === editingDocId ? updated : d)));
        setSuccessMsg(`Data dokter "${updated.name}" berhasil diperbarui.`);
      } else {
        const created = await clinicApi.createDoctor(payload);
        setDoctors((prev) => [...prev, created]);
        setSuccessMsg(`Dokter "${created.name}" berhasil ditambahkan.`);
      }
      resetDoctorForm();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setFieldErrors(err.errors);
        setErrorMessages(err.allMessages);
      } else {
        setErrorMessages([(err as Error).message]);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleServiceSubmit(e: React.FormEvent) {
    e.preventDefault();
    clearFeedback();
    setSaving(true);
    const payload = {
      name: srvName,
      description: srvDesc,
      status: srvStatus,
      image: srvImage || undefined,
    };

    try {
      if (editingSrvId !== null) {
        const updated = await clinicApi.updateService(editingSrvId, payload);
        setServices((prev) => prev.map((s) => (s.id === editingSrvId ? updated : s)));
        setSuccessMsg(`Layanan "${updated.name}" berhasil diperbarui.`);
      } else {
        const created = await clinicApi.createService(payload);
        setServices((prev) => [...prev, created]);
        setSuccessMsg(`Layanan "${created.name}" berhasil ditambahkan.`);
      }
      resetServiceForm();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setFieldErrors(err.errors);
        setErrorMessages(err.allMessages);
      } else {
        setErrorMessages([(err as Error).message]);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteDoctor(id: number) {
    clearFeedback();
    try {
      await clinicApi.deleteDoctor(id);
      setDoctors((prev) => prev.filter((d) => d.id !== id));
      if (editingDocId === id) resetDoctorForm();
      setSuccessMsg('Dokter berhasil dihapus.');
    } catch (err) {
      setErrorMessages([(err as Error).message]);
    }
  }

  async function handleDeleteService(id: number) {
    clearFeedback();
    try {
      await clinicApi.deleteService(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
      if (editingSrvId === id) resetServiceForm();
      setSuccessMsg('Layanan berhasil dihapus.');
    } catch (err) {
      setErrorMessages([(err as Error).message]);
    }
  }

  return (
    <main id="konten-utama" className="page-container">
      <div className="page-head">
        <h1>Kelola Dokter &amp; Layanan</h1>
        <p className="page-sub">
          Tambah, ubah, atau hapus data dokter dan layanan Klinik Kecantikan Medis.
        </p>
      </div>

      <div className="crud-tabs">
        <button
          type="button"
          className={`crud-tab ${tab === 'doctors' ? 'active' : ''}`}
          onClick={() => {
            clearFeedback();
            setTab('doctors');
          }}
        >
          Dokter ({doctors.length})
        </button>
        <button
          type="button"
          className={`crud-tab ${tab === 'services' ? 'active' : ''}`}
          onClick={() => {
            clearFeedback();
            setTab('services');
          }}
        >
          Layanan ({services.length})
        </button>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {errorMessages.length > 0 && (
        <div className="alert alert-error">
          <strong>Validasi gagal:</strong>
          <ul>
            {errorMessages.map((msg, i) => (
              <li key={i}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'doctors' ? (
        <div className="programs-layout-grid">
          <section className="panel-card">
            <h2 className="card-title">
              {editingDocId !== null ? 'Edit Dokter' : 'Tambah Dokter'}
            </h2>
            <form onSubmit={handleDoctorSubmit}>
              <div className="form-field">
                <label htmlFor="doc-name">Nama Dokter</label>
                <input
                  id="doc-name"
                  className={`field-input ${fieldErrors.name ? 'is-invalid' : ''}`}
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="Contoh: Dr. Nadia Putri, Sp.KK"
                />
                {fieldErrors.name?.map((m, i) => (
                  <p key={i} className="field-error">
                    {m}
                  </p>
                ))}
              </div>

              <div className="form-field">
                <label htmlFor="doc-spec">Spesialisasi</label>
                <input
                  id="doc-spec"
                  className={`field-input ${fieldErrors.specialty ? 'is-invalid' : ''}`}
                  value={docSpec}
                  onChange={(e) => setDocSpec(e.target.value)}
                  placeholder="Contoh: Dermatologi Kosmetik"
                />
                {fieldErrors.specialty?.map((m, i) => (
                  <p key={i} className="field-error">
                    {m}
                  </p>
                ))}
              </div>

              <div className="form-field">
                <label htmlFor="doc-patients">Jumlah Pasien</label>
                <input
                  id="doc-patients"
                  className="field-input"
                  value={docPatients}
                  onChange={(e) => setDocPatients(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="doc-status">Status</label>
                <select
                  id="doc-status"
                  className="field-input"
                  value={docStatus}
                  onChange={(e) => setDocStatus(e.target.value as DoctorStatus)}
                >
                  <option value="available">Available (Tersedia)</option>
                  <option value="unavailable">Unavailable (Tidak Tersedia)</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="doc-image">Path / URL Gambar</label>
                <input
                  id="doc-image"
                  className="field-input"
                  value={docImage}
                  onChange={(e) => setDocImage(e.target.value)}
                />
              </div>

              <div className="crud-form-actions">
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan...' : editingDocId !== null ? 'Simpan Perubahan' : 'Tambah Dokter'}
                </button>
                {editingDocId !== null && (
                  <button type="button" className="btn-secondary" onClick={resetDoctorForm}>
                    Batal
                  </button>
                )}
              </div>
            </form>
          </section>

          <section>
            {loading ? (
              <div className="empty-state">Memuat daftar dokter...</div>
            ) : doctors.length === 0 ? (
              <div className="empty-state">Belum ada data dokter.</div>
            ) : (
              <div className="crud-list">
                {doctors.map((doc) => (
                  <article key={doc.id} className="crud-item">
                    <div className="crud-item-left">
                      <OptimizedImage
                        src={resolveMediaUrl(doc.image, '/assets/Dokter1.jpg')}
                        alt={`Foto ${doc.name}, ${doc.specialty}`}
                        fallbackSrc={resolveMediaUrl('/assets/Dokter1.jpg')}
                        className="crud-thumb"
                        sizes="64px"
                      />
                      <div>
                        <p className="crud-item-title">{doc.name}</p>
                        <p className="crud-item-sub">
                          {doc.specialty} · {doc.patients}
                        </p>
                        <span className={`status-badge ${doc.badge_class}`}>{doc.status_label}</span>
                      </div>
                    </div>
                    <div className="crud-item-actions">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => handleEditDoctor(doc)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-delete"
                        style={{ marginTop: 0 }}
                        onClick={() => handleDeleteDoctor(doc.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="programs-layout-grid">
          <section className="panel-card">
            <h2 className="card-title">
              {editingSrvId !== null ? 'Edit Layanan' : 'Tambah Layanan'}
            </h2>
            <form onSubmit={handleServiceSubmit}>
              <div className="form-field">
                <label htmlFor="srv-name">Nama Layanan</label>
                <input
                  id="srv-name"
                  className={`field-input ${fieldErrors.name ? 'is-invalid' : ''}`}
                  value={srvName}
                  onChange={(e) => setSrvName(e.target.value)}
                  placeholder="Contoh: Laser Rejuvenation"
                />
                {fieldErrors.name?.map((m, i) => (
                  <p key={i} className="field-error">
                    {m}
                  </p>
                ))}
              </div>

              <div className="form-field">
                <label htmlFor="srv-desc">Deskripsi</label>
                <textarea
                  id="srv-desc"
                  rows={3}
                  className={`field-input ${fieldErrors.description ? 'is-invalid' : ''}`}
                  value={srvDesc}
                  onChange={(e) => setSrvDesc(e.target.value)}
                  placeholder="Jelaskan manfaat dan detail perawatan..."
                />
                {fieldErrors.description?.map((m, i) => (
                  <p key={i} className="field-error">
                    {m}
                  </p>
                ))}
              </div>

              <div className="form-field">
                <label htmlFor="srv-status">Status</label>
                <select
                  id="srv-status"
                  className="field-input"
                  value={srvStatus}
                  onChange={(e) => setSrvStatus(e.target.value as ServiceStatus)}
                >
                  <option value="available">Available (Tersedia)</option>
                  <option value="limited">Limited (Terbatas)</option>
                  <option value="unavailable">Unavailable (Tidak Tersedia)</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="srv-image">Path / URL Gambar</label>
                <input
                  id="srv-image"
                  className="field-input"
                  value={srvImage}
                  onChange={(e) => setSrvImage(e.target.value)}
                />
              </div>

              <div className="crud-form-actions">
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving
                    ? 'Menyimpan...'
                    : editingSrvId !== null
                      ? 'Simpan Perubahan'
                      : 'Tambah Layanan'}
                </button>
                {editingSrvId !== null && (
                  <button type="button" className="btn-secondary" onClick={resetServiceForm}>
                    Batal
                  </button>
                )}
              </div>
            </form>
          </section>

          <section>
            {loading ? (
              <div className="empty-state">Memuat daftar layanan...</div>
            ) : services.length === 0 ? (
              <div className="empty-state">Belum ada data layanan.</div>
            ) : (
              <div className="crud-list">
                {services.map((srv) => (
                  <article key={srv.id} className="crud-item">
                    <div className="crud-item-left">
                      <OptimizedImage
                        src={resolveMediaUrl(srv.image, '/assets/section.jpg')}
                        alt={`Ilustrasi layanan ${srv.name}`}
                        fallbackSrc={resolveMediaUrl('/assets/section.jpg')}
                        className="crud-thumb"
                        sizes="64px"
                      />
                      <div>
                        <p className="crud-item-title">{srv.name}</p>
                        <p className="crud-item-sub">{srv.description}</p>
                        <span className={`status-badge ${srv.badge_class}`}>{srv.status_label}</span>
                      </div>
                    </div>
                    <div className="crud-item-actions">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => handleEditService(srv)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-delete"
                        style={{ marginTop: 0 }}
                        onClick={() => handleDeleteService(srv.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

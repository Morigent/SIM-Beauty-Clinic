import { useCallback, useEffect, useState } from 'react';
import { clinicApi } from '../services/clinicApi';
import type { Appointment, AppointmentStatus } from '../types/clinic';

function statusBadgeClass(status: AppointmentStatus): string {
  if (status === 'confirmed') return 'status-available';
  if (status === 'cancelled') return 'status-unavailable';
  return 'status-limited';
}

export function AppointmentsPanel() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);

  const loadAppointments = useCallback(async () => {
    try {
      const list = await clinicApi.getAppointments();
      setAppointments(list);
    } catch (err) {
      setErrorMessages([(err as Error).message]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  async function handleStatus(id: number, status: AppointmentStatus) {
    setBusyId(id);
    setSuccessMsg(null);
    setErrorMessages([]);
    try {
      const updated = await clinicApi.updateAppointmentStatus(id, status);
      setAppointments((prev) => prev.map((item) => (item.id === id ? updated : item)));
      setSuccessMsg(`Status janji temu #${id} diubah menjadi "${updated.status_label}".`);
    } catch (err) {
      setErrorMessages([(err as Error).message]);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: number) {
    setBusyId(id);
    setSuccessMsg(null);
    setErrorMessages([]);
    try {
      await clinicApi.deleteAppointment(id);
      setAppointments((prev) => prev.filter((item) => item.id !== id));
      setSuccessMsg(`Janji temu #${id} berhasil dihapus.`);
    } catch (err) {
      setErrorMessages([(err as Error).message]);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section aria-label="Kelola janji temu pasien">
      {successMsg && (
        <div className="alert alert-success" role="status">
          {successMsg}
        </div>
      )}
      {errorMessages.length > 0 && (
        <div className="alert alert-error" role="alert">
          <strong>Permintaan ditolak:</strong>
          <ul>
            {errorMessages.map((message, index) => (
              <li key={index}>{message}</li>
            ))}
          </ul>
        </div>
      )}

      {loading ? (
        <div className="empty-state">Memuat daftar janji temu...</div>
      ) : appointments.length === 0 ? (
        <div className="empty-state">Belum ada janji temu dari pasien.</div>
      ) : (
        <div className="crud-list">
          {appointments.map((appointment) => (
            <article key={appointment.id} className="crud-item">
              <div>
                <p className="crud-item-title">
                  {appointment.user_name ?? 'Pasien'} ·{' '}
                  {appointment.service_name ?? 'Layanan'}
                </p>
                <p className="crud-item-sub">
                  {appointment.user_email ?? '-'} · {appointment.doctor_name ?? 'Dokter'} ·{' '}
                  {appointment.appointment_date} pukul {appointment.time_slot}
                </p>
                {appointment.notes && (
                  <p className="crud-item-sub">Catatan: {appointment.notes}</p>
                )}
                <span className={`status-badge ${statusBadgeClass(appointment.status)}`}>
                  {appointment.status_label}
                </span>
              </div>

              <div className="crud-item-actions">
                {appointment.status !== 'confirmed' && (
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={busyId === appointment.id}
                    onClick={() => handleStatus(appointment.id, 'confirmed')}
                  >
                    Konfirmasi
                  </button>
                )}
                {appointment.status !== 'cancelled' && (
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={busyId === appointment.id}
                    onClick={() => handleStatus(appointment.id, 'cancelled')}
                  >
                    Batalkan
                  </button>
                )}
                <button
                  type="button"
                  className="btn-delete"
                  style={{ marginTop: 0 }}
                  disabled={busyId === appointment.id}
                  onClick={() => handleDelete(appointment.id)}
                >
                  {busyId === appointment.id ? 'Memproses...' : 'Hapus'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

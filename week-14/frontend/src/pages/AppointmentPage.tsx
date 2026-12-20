import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { PAGE_SEO } from '../config/site';
import { useSeo } from '../seo/useSeo';
import { ApiRequestError, clinicApi, type ValidationErrors } from '../services/clinicApi';
import type { Appointment, Doctor, Service } from '../types/clinic';

const TIME_SLOTS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];

function localToday(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function AppointmentPage() {
  useSeo(PAGE_SEO.appointment);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});

  const today = localToday();
  const [doctorId, setDoctorId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState('');
  const [notes, setNotes] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoadError(null);
      const [doctorList, serviceList, appointmentList] = await Promise.all([
        clinicApi.getDoctors(),
        clinicApi.getServices(),
        clinicApi.getAppointments(),
      ]);
      setDoctors(doctorList.filter((doctor) => doctor.status === 'available'));
      setServices(serviceList.filter((service) => service.status !== 'unavailable'));
      setAppointments(appointmentList);
    } catch (err) {
      setLoadError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSuccessMsg(null);
    setErrorMessages([]);
    setFieldErrors({});

    try {
      const created = await clinicApi.createAppointment({
        doctor_id: Number(doctorId),
        service_id: Number(serviceId),
        appointment_date: date,
        time_slot: timeSlot,
        notes: notes.trim() ? notes.trim() : undefined,
      });
      setAppointments((prev) =>
        [...prev, created].sort((a, b) =>
          `${a.appointment_date} ${a.time_slot}`.localeCompare(
            `${b.appointment_date} ${b.time_slot}`,
          ),
        ),
      );
      setSuccessMsg(
        `Janji temu berhasil dibuat untuk tanggal ${created.appointment_date} pukul ${created.time_slot}.`,
      );
      setDoctorId('');
      setServiceId('');
      setDate(today);
      setTimeSlot('');
      setNotes('');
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
        <div className="empty-state">Memuat data janji temu...</div>
      </main>
    );
  }

  return (
    <main id="konten-utama" className="page-container">
      <div className="page-head">
        <h1>Buat Janji Temu</h1>
        <p className="page-sub">
          Pilih dokter, layanan, dan jadwal kunjungan Anda di Klinik Kecantikan Medis.
        </p>
      </div>

      {loadError && (
        <div className="alert alert-error" role="alert">
          {loadError}
        </div>
      )}

      <div className="programs-layout-grid">
        <section className="panel-card" aria-labelledby="appointment-form-title">
          <h2 className="card-title" id="appointment-form-title">
            Form Janji Temu
          </h2>

          {successMsg && (
            <div className="alert alert-success" role="status">
              {successMsg}
            </div>
          )}

          {errorMessages.length > 0 && (
            <div className="alert alert-error" role="alert">
              <strong>Permintaan ditolak. Periksa input Anda:</strong>
              <ul>
                {errorMessages.map((message, index) => (
                  <li key={index}>{message}</li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="appointment-doctor">Dokter</label>
              <select
                id="appointment-doctor"
                className={`field-input ${fieldErrors.doctor_id ? 'is-invalid' : ''}`}
                value={doctorId}
                onChange={(event) => setDoctorId(event.target.value)}
                required
              >
                <option value="">Pilih dokter</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.name} - {doctor.specialty}
                  </option>
                ))}
              </select>
              {fieldErrors.doctor_id?.map((message, index) => (
                <p key={index} className="field-error">
                  {message}
                </p>
              ))}
            </div>

            <div className="form-field">
              <label htmlFor="appointment-service">Layanan</label>
              <select
                id="appointment-service"
                className={`field-input ${fieldErrors.service_id ? 'is-invalid' : ''}`}
                value={serviceId}
                onChange={(event) => setServiceId(event.target.value)}
                required
              >
                <option value="">Pilih layanan</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                    {service.status === 'limited' ? ' (Terbatas)' : ''}
                  </option>
                ))}
              </select>
              {fieldErrors.service_id?.map((message, index) => (
                <p key={index} className="field-error">
                  {message}
                </p>
              ))}
            </div>

            <div className="form-field">
              <label htmlFor="appointment-date">Tanggal</label>
              <input
                id="appointment-date"
                type="date"
                className={`field-input ${fieldErrors.appointment_date ? 'is-invalid' : ''}`}
                value={date}
                min={today}
                onChange={(event) => setDate(event.target.value)}
                required
              />
              {fieldErrors.appointment_date?.map((message, index) => (
                <p key={index} className="field-error">
                  {message}
                </p>
              ))}
            </div>

            <div className="form-field">
              <label htmlFor="appointment-time">Jam</label>
              <select
                id="appointment-time"
                className={`field-input ${fieldErrors.time_slot ? 'is-invalid' : ''}`}
                value={timeSlot}
                onChange={(event) => setTimeSlot(event.target.value)}
                required
              >
                <option value="">Pilih jam</option>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
              {fieldErrors.time_slot?.map((message, index) => (
                <p key={index} className="field-error">
                  {message}
                </p>
              ))}
            </div>

            <div className="form-field">
              <label htmlFor="appointment-notes">Catatan (Opsional)</label>
              <textarea
                id="appointment-notes"
                rows={3}
                className={`field-input ${fieldErrors.notes ? 'is-invalid' : ''}`}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Keluhan atau kebutuhan perawatan Anda..."
              />
              {fieldErrors.notes?.map((message, index) => (
                <p key={index} className="field-error">
                  {message}
                </p>
              ))}
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting || doctors.length === 0 || services.length === 0}
            >
              {submitting ? 'Menyimpan...' : 'Buat Janji Temu'}
            </button>
            {doctors.length === 0 || services.length === 0 ? (
              <p className="field-hint">
                Belum ada dokter atau layanan yang tersedia untuk janji temu.
              </p>
            ) : null}
          </form>
        </section>

        <section aria-labelledby="appointment-list-title">
          <h2 className="card-title" id="appointment-list-title">
            Janji Temu Saya
          </h2>

          {appointments.length === 0 ? (
            <div className="empty-state">Belum ada janji temu yang dibuat.</div>
          ) : (
            <div className="crud-list">
              {appointments.map((appointment) => (
                <article key={appointment.id} className="crud-item">
                  <div>
                    <p className="crud-item-title">
                      {appointment.service_name ?? 'Layanan'}
                    </p>
                    <p className="crud-item-sub">
                      {appointment.doctor_name ?? 'Dokter'} · {appointment.appointment_date}{' '}
                      pukul {appointment.time_slot}
                    </p>
                    {appointment.notes && (
                      <p className="crud-item-sub">Catatan: {appointment.notes}</p>
                    )}
                    <span
                      className={`status-badge ${
                        appointment.status === 'confirmed'
                          ? 'status-available'
                          : appointment.status === 'cancelled'
                            ? 'status-unavailable'
                            : 'status-limited'
                      }`}
                    >
                      {appointment.status_label}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

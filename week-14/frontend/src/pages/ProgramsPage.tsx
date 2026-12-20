import { useCallback, useEffect, useState } from 'react';
import { ProgramGrid } from '../components/ProgramGrid';
import { ProgramUploadForm } from '../components/ProgramUploadForm';
import { PAGE_SEO } from '../config/site';
import { useSeo } from '../seo/useSeo';
import {
  ApiRequestError,
  clinicApi,
  type ProgramUpdatePayload,
  type ValidationErrors,
} from '../services/clinicApi';
import type { Program } from '../types/clinic';

export function ProgramsPage() {
  useSeo(PAGE_SEO.programs);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});

  const loadPrograms = useCallback(async () => {
    try {
      const list = await clinicApi.getPrograms();
      setPrograms(list);
    } catch (err) {
      setErrorMessages([(err as Error).message]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPrograms();
  }, [loadPrograms]);

  function clearFeedback() {
    setSuccessMsg(null);
    setErrorMessages([]);
    setFieldErrors({});
  }

  async function handleCreate(formData: FormData, resetInputs: () => void) {
    setSubmitting(true);
    clearFeedback();

    try {
      const created = await clinicApi.uploadProgram(formData);
      setPrograms((prev) => [created, ...prev]);
      setSuccessMsg(`Program "${created.nama}" berhasil ditambahkan.`);
      resetInputs();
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

  async function handleUpdate(
    id: number,
    payload: ProgramUpdatePayload,
    resetInputs: () => void,
  ) {
    setSubmitting(true);
    clearFeedback();

    try {
      const updated = await clinicApi.updateProgram(id, payload);
      setPrograms((prev) => prev.map((item) => (item.id === id ? updated : item)));
      setEditingProgram(null);
      resetInputs();
      setSuccessMsg(`Program "${updated.nama}" berhasil diperbarui.`);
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

  async function handleDelete(id: number) {
    setDeletingId(id);
    clearFeedback();

    try {
      await clinicApi.deleteProgram(id);
      setPrograms((prev) => prev.filter((item) => item.id !== id));
      if (editingProgram?.id === id) {
        setEditingProgram(null);
      }
      setSuccessMsg(`Program #${id} berhasil dihapus.`);
    } catch (err) {
      setErrorMessages([(err as Error).message]);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main id="konten-utama" className="page-container">
      <div className="page-head">
        <h1>Program Kecantikan Klinik</h1>
        <p className="page-sub">
          Kelola dan unggah program perawatan kulit unggulan Klinik Kecantikan Medis.
        </p>
      </div>

      {successMsg && (
        <div className="alert alert-success" role="status">
          {successMsg}
        </div>
      )}

      {errorMessages.length > 0 && (
        <div className="alert alert-error" role="alert">
          <strong>Permintaan ditolak. Periksa input Anda:</strong>
          <ul>
            {errorMessages.map((msg, idx) => (
              <li key={idx}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="programs-layout-grid">
        <ProgramUploadForm
          submitting={submitting}
          editingProgram={editingProgram}
          fieldErrors={fieldErrors}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
          onCancelEdit={() => {
            clearFeedback();
            setEditingProgram(null);
          }}
        />

        <section className="programs-list-panel" aria-label="Daftar program kecantikan">
          {loading ? (
            <div className="empty-state">Memuat daftar program...</div>
          ) : (
            <ProgramGrid
              programs={programs}
              deletingId={deletingId}
              editingId={editingProgram?.id ?? null}
              onEdit={(prog) => {
                clearFeedback();
                setEditingProgram(prog);
              }}
              onDelete={handleDelete}
            />
          )}
        </section>
      </div>
    </main>
  );
}

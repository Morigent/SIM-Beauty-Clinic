import { useEffect, useRef, useState } from 'react';
import {
  resolveMediaUrl,
  type ProgramUpdatePayload,
  type ValidationErrors,
} from '../services/clinicApi';
import type { Program } from '../types/clinic';
import { OptimizedImage } from './OptimizedImage';

interface ProgramUploadFormProps {
  submitting: boolean;
  editingProgram: Program | null;
  fieldErrors: ValidationErrors;
  onCreate: (formData: FormData, resetInputs: () => void) => Promise<void>;
  onUpdate: (id: number, payload: ProgramUpdatePayload, resetInputs: () => void) => Promise<void>;
  onCancelEdit: () => void;
}

export function ProgramUploadForm({
  submitting,
  editingProgram,
  fieldErrors,
  onCreate,
  onUpdate,
  onCancelEdit,
}: ProgramUploadFormProps) {
  const [nama, setNama] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingProgram) {
      setNama(editingProgram.nama);
      setDeskripsi(editingProgram.deskripsi ?? '');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } else {
      setNama('');
      setDeskripsi('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [editingProgram]);

  useEffect(() => {
    if (!selectedFile || !selectedFile.type.startsWith('image/')) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  function resetInputs() {
    setNama('');
    setDeskripsi('');
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (editingProgram) {
      await onUpdate(
        editingProgram.id,
        {
          nama: nama.trim(),
          deskripsi: deskripsi.trim(),
          image: selectedFile,
        },
        resetInputs,
      );
      return;
    }

    const formData = new FormData();
    if (nama.trim() !== '') {
      formData.append('nama', nama.trim());
    }
    if (deskripsi.trim() !== '') {
      formData.append('deskripsi', deskripsi.trim());
    }
    if (selectedFile) {
      formData.append('image', selectedFile);
    }
    await onCreate(formData, resetInputs);
  }

  const existingPreview =
    !previewUrl && editingProgram?.image
      ? resolveMediaUrl(editingProgram.image_url ?? editingProgram.image)
      : null;

  return (
    <section className="panel-card">
      <h2 className="card-title">
        {editingProgram ? 'Edit Program' : 'Tambah Program'}
      </h2>

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <div className="form-field">
          <label htmlFor="nama">
            Nama Program {editingProgram ? '(Wajib)' : '(Opsional)'}
          </label>
          <input
            id="nama"
            name="nama"
            type="text"
            className={`field-input ${fieldErrors.nama ? 'is-invalid' : ''}`}
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Glowing Treatment 30 Hari"
          />
          {fieldErrors.nama?.map((msg, i) => (
            <p key={i} className="field-error">
              {msg}
            </p>
          ))}
        </div>

        <div className="form-field">
          <label htmlFor="deskripsi">Deskripsi Singkat (Opsional)</label>
          <textarea
            id="deskripsi"
            name="deskripsi"
            rows={3}
            className={`field-input ${fieldErrors.deskripsi ? 'is-invalid' : ''}`}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Deskripsi singkat manfaat program..."
          />
          {fieldErrors.deskripsi?.map((msg, i) => (
            <p key={i} className="field-error">
              {msg}
            </p>
          ))}
        </div>

        <div className="form-field">
          <label htmlFor="image">
            {editingProgram ? 'Ganti Gambar (Opsional)' : 'Pilih File Gambar'}
          </label>
          <input
            ref={fileInputRef}
            id="image"
            name="image"
            type="file"
            accept="image/*"
            className={`field-input ${fieldErrors.image ? 'is-invalid' : ''}`}
            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
          />
          <p className="field-hint">
            Format gambar (JPG, PNG, GIF, BMP, SVG, WEBP) maksimal 2048 KB (2 MB).
          </p>
          {fieldErrors.image?.map((msg, i) => (
            <p key={i} className="field-error">
              {msg}
            </p>
          ))}

          {(previewUrl || existingPreview) && (
            <div className="preview-box">
              <OptimizedImage
                src={previewUrl ?? existingPreview ?? ''}
                alt={`Pratinjau gambar program ${
                  editingProgram?.nama || nama.trim() || 'baru'
                }`}
                fallbackSrc="/assets/section.jpg"
                eager
                sizes="(max-width: 860px) 90vw, 340px"
              />
            </div>
          )}
        </div>

        <div className="crud-form-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting
              ? 'Menyimpan...'
              : editingProgram
                ? 'Simpan Perubahan'
                : 'Simpan Program'}
          </button>

          {editingProgram && (
            <button type="button" className="btn-secondary" onClick={onCancelEdit}>
              Batal
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

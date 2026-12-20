import { resolveMediaUrl } from '../services/clinicApi';
import type { Program } from '../types/clinic';
import { OptimizedImage } from './OptimizedImage';

interface ProgramGridProps {
  programs: Program[];
  deletingId: number | null;
  editingId?: number | null;
  onEdit?: (program: Program) => void;
  onDelete: (id: number) => void;
}

export function ProgramGrid({
  programs,
  deletingId,
  editingId,
  onEdit,
  onDelete,
}: ProgramGridProps) {
  if (programs.length === 0) {
    return (
      <div className="empty-state">
        Belum ada program tersimpan di database. Silakan unggah gambar melalui formulir di
        samping.
      </div>
    );
  }

  return (
    <div className="programs-grid">
      {programs.map((program) => {
        const publicUrl = resolveMediaUrl(program.image_url ?? program.image);
        const altText = `Gambar program ${program.nama}${
          program.deskripsi ? `: ${program.deskripsi}` : ''
        }`;

        return (
          <article
            key={program.id}
            className={`program-card ${editingId === program.id ? 'is-editing' : ''}`}
          >
            {program.image && (
              <OptimizedImage
                src={publicUrl}
                alt={altText}
                fallbackSrc="/assets/section.jpg"
                className="program-img"
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 360px"
              />
            )}

            <div className="program-body">
              <h3 className="program-name">{program.nama}</h3>
              {program.deskripsi && <p className="program-desc">{program.deskripsi}</p>}

              <div className="program-actions">
                {onEdit && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => onEdit(program)}
                  >
                    Edit
                  </button>
                )}
                <button
                  type="button"
                  className="btn-delete"
                  style={{ marginTop: 0 }}
                  disabled={deletingId === program.id}
                  onClick={() => onDelete(program.id)}
                >
                  {deletingId === program.id ? 'Menghapus...' : 'Hapus'}
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

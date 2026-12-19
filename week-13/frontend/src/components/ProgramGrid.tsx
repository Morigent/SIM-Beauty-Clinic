import { resolveMediaUrl } from '../services/clinicApi';
import type { Program } from '../types/clinic';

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

        return (
          <article
            key={program.id}
            className={`program-card ${editingId === program.id ? 'is-editing' : ''}`}
          >
            {program.image && (
              <img src={publicUrl} alt={program.nama} className="program-img" />
            )}

            <div className="program-body">
              <h3 className="program-name">{program.nama}</h3>
              {program.deskripsi && <p className="program-desc">{program.deskripsi}</p>}

              <div className="program-meta">
                <div>
                  <strong>ID #{program.id} · Path DB:</strong> {program.image}
                </div>
                {program.image && (
                  <div>
                    <strong>URL Publik:</strong>{' '}
                    <a href={publicUrl} target="_blank" rel="noopener noreferrer">
                      {publicUrl}
                    </a>
                  </div>
                )}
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
            </div>
          </article>
        );
      })}
    </div>
  );
}

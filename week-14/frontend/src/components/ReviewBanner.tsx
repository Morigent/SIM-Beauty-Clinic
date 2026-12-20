import { SECTION_IDS } from '../config/site';

export function ReviewBanner() {
  return (
    <section className="review-section" id={SECTION_IDS.ulasan} aria-labelledby="review-title">
      <h2 className="sr-only" id="review-title">
        Ulasan Pasien
      </h2>
      <p className="quote-icon" aria-hidden="true">
        &ldquo;
      </p>
      <blockquote className="review-text">
        <p>
          Perawatan yang sangat nyaman, dokter komunikatif, dan fasilitas klinik medis modern yang
          menenangkan.
        </p>
      </blockquote>
      <div className="reviewer">
        <div className="reviewer-avatar" aria-hidden="true">
          F
        </div>
        <div className="reviewer-info">
          <p className="reviewer-name">Fatima Al-Said</p>
          <div className="stars" role="img" aria-label="Penilaian 5 dari 5 bintang">
            &#9733;&#9733;&#9733;&#9733;&#9733;
          </div>
        </div>
      </div>
    </section>
  );
}

@php
    use App\Http\Controllers\DoctorPageController;

    $fallbackSvg = 'data:image/svg+xml;utf8,' . rawurlencode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260"><rect width="320" height="260" fill="#e8f6f3"/><circle cx="160" cy="96" r="44" fill="#6dbdad"/><path d="M84 232c8-46 38-74 76-74s68 28 76 74" fill="#6dbdad"/></svg>');
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Halaman daftar dokter klinik kecantikan beserta hasil foto Before dan After penanganan pasien.">
    <title>Dokter Kami — Klinik Kecantikan</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('style/output.css') }}">
    <link rel="stylesheet" href="{{ asset('style/week6.css') }}">
</head>
<body>
    <header id="header">
        <a href="{{ route('home') }}" class="logo" aria-label="Klinik, kembali ke beranda">
            <span class="logo-icon" aria-hidden="true">&#9829;</span>
            <span class="logo-text">Klinik</span>
        </a>
        <nav aria-label="Navigasi utama">
            <a href="{{ route('home') }}" class="nav-link">Beranda</a>
            <a href="{{ route('web.doctors.index') }}" class="nav-link active">Dokter</a>
            <a href="{{ route('web.doctors.create') }}" class="nav-link">Upload Before &amp; After</a>
            <a href="{{ route('programs.index') }}" class="nav-link">Program</a>
        </nav>
        <a class="btn-login" href="{{ route('web.doctors.create') }}">+ Before &amp; After</a>
    </header>

    <main>
        <section class="hero server-hero" id="hero" aria-label="Informasi dokter klinik">
            <article class="server-slide is-active" data-slide="0" aria-hidden="false">
                <div class="server-slide-copy">
                    <span class="hero-eyebrow">Ditangani Tenaga Ahli</span>
                    <h1 class="hero-title">Dokter &amp; Hasil Perawatan Pasien</h1>
                    <p class="server-slide-description">Lihat tim dokter klinik dan dokumentasi foto Before &amp; After pasien berdasarkan layanan spesifik yang ditangani.</p>
                    <p><a class="btn-daftar" href="{{ route('web.doctors.create') }}">Upload Foto Before &amp; After &rarr;</a></p>
                </div>
                <img class="server-slide-image"
                     src="{{ $doctors->isNotEmpty() ? DoctorPageController::resolveImageUrl($doctors->first()->image) : $fallbackSvg }}"
                     alt="Dokter klinik kecantikan"
                     onerror="this.onerror=null;this.src='{{ $fallbackSvg }}';">
            </article>
            <div class="hero-controls" id="hero-controls" aria-label="Pilih slide">
                <button class="hero-dot is-active" type="button" data-slide-to="0" aria-label="Tampilkan slide 1" aria-pressed="true"></button>
            </div>
        </section>

        <section class="section doctors-section" id="doctors">
            <div class="section-header">
                <h2 class="section-title">Dokter Kami</h2>
                <div class="section-underline"></div>
            </div>

            @if (session('success'))
                <div class="alert-box alert-success" role="status">
                    <strong>Berhasil!</strong> {{ session('success') }}
                </div>
            @endif

            <div class="doctors-toolbar">
                <p style="color: var(--gray-text); font-size: .92rem;">
                    Menampilkan <strong>{{ $doctors->count() }}</strong> dokter terdaftar di database.
                </p>
                <a class="btn-daftar" href="{{ route('web.doctors.create') }}">+ Upload Before &amp; After</a>
            </div>

            @if ($doctors->count() > 0)
                <div class="doctors-grid">
                    @foreach ($doctors as $index => $doctor)
                        @php $imageUrl = DoctorPageController::resolveImageUrl($doctor->image); @endphp
                        <article class="doctor-card" id="doctor-{{ $doctor->id }}">
                            <span class="doctor-number" aria-label="Dokter nomor {{ $index + 1 }}">{{ $index + 1 }}</span>
                            <div class="doctor-img-wrap">
                                <img src="{{ $imageUrl }}"
                                     alt="{{ $doctor->name }}"
                                     class="doctor-img"
                                     loading="lazy"
                                     onerror="this.onerror=null;this.src='{{ $fallbackSvg }}';">
                            </div>
                            <div class="doctor-info">
                                <p class="doctor-name">{{ $doctor->name }}</p>
                                <p class="doctor-spec">{{ $doctor->specialty }}</p>
                                <p class="doctor-stats">{{ $doctor->patients }}</p>
                                <span class="status-badge inline-flex items-center {{ $doctor->getStatusBadgeClass() }} doctor-status">{{ $doctor->getStatusLabel() }}</span>
                            </div>
                        </article>
                    @endforeach
                </div>
            @else
                <div style="text-align: center; padding: 2.5rem; background: #fff; border-radius: 16px; border: 1.5px dashed var(--teal-pale); color: var(--gray-text);">
                    Belum ada data dokter di database.
                </div>
            @endif
        </section>

        <section class="section" id="before-after">
            <div class="section-header">
                <h2 class="section-title">Hasil Penanganan Pasien (Before &amp; After)</h2>
                <div class="section-underline"></div>
            </div>

            @if ($treatments->count() > 0)
                <div class="treatments-grid">
                    @foreach ($treatments as $treatment)
                        <article class="treatment-card">
                            <div class="before-after-pair">
                                <div class="ba-box">
                                    <span class="ba-label ba-label-before">Before</span>
                                    <img src="{{ $treatment->before_image_url }}" alt="Before - {{ $treatment->service?->name }}">
                                </div>
                                <div class="ba-box">
                                    <span class="ba-label ba-label-after">After</span>
                                    <img src="{{ $treatment->after_image_url }}" alt="After - {{ $treatment->service?->name }}">
                                </div>
                            </div>
                            <div class="treatment-body">
                                <span class="treatment-service-badge">{{ $treatment->service?->name ?? 'Layanan Klinik' }}</span>
                                <p class="treatment-doctor">{{ $treatment->doctor?->name ?? 'Dokter Klinik' }}</p>
                                <p class="treatment-patient">Pasien: {{ $treatment->patient_name ?: 'Pasien Klinik' }}</p>
                                @if ($treatment->notes)
                                    <p class="treatment-notes">{{ $treatment->notes }}</p>
                                @endif
                                <div class="treatment-paths">
                                    <div><strong>Before:</strong> {{ $treatment->before_image }}</div>
                                    <div><strong>After:</strong> {{ $treatment->after_image }}</div>
                                </div>
                            </div>
                        </article>
                    @endforeach
                </div>
            @else
                <div style="text-align: center; padding: 2.5rem; background: #fff; border-radius: 16px; border: 1.5px dashed var(--teal-pale); color: var(--gray-text);">
                    Belum ada foto Before &amp; After penanganan pasien. Klik <strong>+ Upload Before &amp; After</strong> untuk menambahkan.
                </div>
            @endif
        </section>

        <section class="section review-section" id="review">
            <div class="review-bg">
                <div class="review-card">
                    <p class="quote-icon" aria-hidden="true">&ldquo;</p>
                    <p class="review-text">Perawatan yang nyaman, penjelasan dokter mudah dipahami, dan stafnya sangat ramah.</p>
                    <div class="reviewer">
                        <div class="reviewer-avatar" aria-hidden="true">F</div>
                        <div class="reviewer-info">
                            <p class="reviewer-name">Fatima Al-Said</p>
                            <div class="stars" aria-label="5 dari 5 bintang">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <footer id="footer">
        <div class="footer-inner">
            <div class="footer-logo"><span class="logo-text" style="color: #fff;">Klinik</span></div>
            <div class="footer-links">
                <div class="footer-col">
                    <a href="{{ route('web.doctors.index') }}" class="footer-link">Dokter kami</a>
                    <a href="{{ route('web.doctors.create') }}" class="footer-link">Upload Before &amp; After</a>
                    <a href="{{ route('programs.index') }}" class="footer-link">Program kami</a>
                </div>
                <div class="footer-col">
                    <p class="footer-contact-title">Hubungi kami</p>
                    <a href="mailto:info@klinik.com" class="footer-link">info@klinik.com</a>
                    <a href="tel:+6212345678" class="footer-link">+62 123-456-78</a>
                </div>
            </div>
        </div>
        <div class="footer-bottom"><p>&copy; {{ date('Y') }} Klinik Kecantikan.</p></div>
    </footer>

    <script src="{{ asset('script/script.js') }}"></script>
</body>
</html>

<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Klinik kecantikan dengan JWT Authentication, RESTful API CRUD dan Request-Response DTO.">
    <title>Week 10 — Klinik Kecantikan (JWT Auth, RESTful CRUD & DTO)</title>
    
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500;600;700&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
    
    <style>
        :root {
            --teal: #1a6b5e;
            --teal-dark: #0f453c;
            --orange: #e06c3a;
            --bg-light: #f7faf9;
            --text-dark: #1f2937;
            --blue: #2563eb;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: 'Inter', sans-serif;
            background-color: var(--bg-light);
            color: var(--text-dark);
            line-height: 1.6;
        }

        /* Top Announcement Bar */
        .api-banner {
            background: linear-gradient(90deg, #0f453c 0%, #1a6b5e 100%);
            color: #fff;
            padding: 0.6rem 2rem;
            text-align: center;
            font-size: 0.85rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 1rem;
            flex-wrap: wrap;
        }

        .api-badge {
            background: rgba(255, 255, 255, 0.2);
            padding: 0.2rem 0.6rem;
            border-radius: 999px;
            font-weight: 700;
            font-size: 0.75rem;
            letter-spacing: 0.05em;
        }

        .btn-api-modal {
            background: var(--orange);
            color: #fff;
            border: 0;
            padding: 0.35rem 0.9rem;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 600;
            font-size: 0.8rem;
            transition: background 0.2s;
        }

        .btn-api-modal:hover { background: #c55627; }

        /* Header */
        header {
            position: sticky;
            top: 0;
            z-index: 50;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1.2rem 3rem;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(8px);
            border-bottom: 1px solid rgba(0, 0, 0, 0.06);
        }

        .logo {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            text-decoration: none;
            color: var(--teal-dark);
        }

        .logo-icon { font-size: 1.4rem; color: var(--orange); }
        .logo-text { font-family: 'Playfair Display', serif; font-size: 1.6rem; font-weight: 700; }

        nav { display: flex; gap: 1.8rem; }
        .nav-link {
            text-decoration: none;
            color: #4b5563;
            font-weight: 500;
            font-size: 0.95rem;
            transition: color 0.2s;
        }
        .nav-link:hover, .nav-link.active { color: var(--teal-dark); font-weight: 600; }

        .btn-janji {
            background: var(--teal);
            color: #fff;
            padding: 0.65rem 1.4rem;
            border-radius: 999px;
            text-decoration: none;
            font-size: 0.9rem;
            font-weight: 600;
        }

        /* Hero */
        .server-hero {
            position: relative;
            padding: 4rem 3rem;
            background: linear-gradient(160deg, #e8f6f3 0%, #b2ddd5 40%, #6dbdad 80%, var(--teal) 100%);
            overflow: hidden;
        }

        .server-slide {
            display: none;
            max-width: 1200px;
            min-height: 430px;
            margin: 0 auto;
            grid-template-columns: minmax(0, 1.2fr) minmax(240px, 340px);
            align-items: center;
            gap: 3rem;
        }

        .server-slide.is-active { display: grid; }
        .server-slide-copy { max-width: 620px; }
        .hero-eyebrow {
            color: var(--teal-dark);
            font-size: 0.85rem;
            font-weight: 700;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }

        .hero-title {
            font-family: 'Playfair Display', serif;
            margin: 1rem 0;
            font-size: 3rem;
            line-height: 1.2;
            color: #111827;
        }

        .server-slide-description {
            max-width: 540px;
            margin-bottom: 2rem;
            color: var(--teal-dark);
            font-size: 1.05rem;
            line-height: 1.6;
        }

        .btn-action {
            display: inline-block;
            background: var(--teal-dark);
            color: #fff;
            padding: 0.8rem 1.8rem;
            border-radius: 999px;
            text-decoration: none;
            font-weight: 600;
        }

        .server-slide-image {
            width: 100%;
            height: 380px;
            object-fit: cover;
            border-radius: 130px 130px 18px 18px;
            box-shadow: 0 20px 60px rgba(13, 92, 78, 0.25);
        }

        .hero-controls {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.6rem;
            max-width: 1200px;
            margin: 2rem auto 0;
        }

        .hero-dot {
            width: 10px;
            height: 10px;
            border: 0;
            border-radius: 50%;
            background: rgba(26, 107, 94, 0.3);
            cursor: pointer;
        }

        .hero-dot.is-active { width: 28px; border-radius: 6px; background: var(--teal-dark); }

        /* Generic Section */
        .section { padding: 5rem 3rem; max-width: 1200px; margin: 0 auto; }
        .section-header { text-align: center; margin-bottom: 3.5rem; }
        .section-title {
            font-family: 'Playfair Display', serif;
            font-size: 2.3rem;
            color: var(--teal-dark);
            margin-bottom: 0.8rem;
        }
        .section-underline { width: 60px; height: 3px; background: var(--orange); margin: 0 auto; border-radius: 2px; }

        /* Doctors Grid */
        .doctors-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
            gap: 2rem;
        }

        .doctor-card {
            position: relative;
            background: #fff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        }

        .doctor-number {
            position: absolute;
            top: 0.85rem;
            left: 0.85rem;
            z-index: 2;
            display: grid;
            width: 2.2rem;
            height: 2.2rem;
            place-items: center;
            border-radius: 50%;
            color: #fff;
            background: var(--teal-dark);
            font-size: 0.85rem;
            font-weight: 700;
        }

        .doctor-img-wrap { width: 100%; height: 260px; overflow: hidden; }
        .doctor-img { width: 100%; height: 100%; object-fit: cover; }
        .doctor-info { padding: 1.5rem; text-align: left; }
        .doctor-name { font-size: 1.15rem; font-weight: 700; color: #111827; }
        .doctor-spec { color: #6b7280; font-size: 0.9rem; margin-bottom: 0.4rem; }
        .doctor-stats { color: var(--teal); font-size: 0.85rem; font-weight: 600; margin-bottom: 0.8rem; }

        .status-badge {
            display: inline-flex;
            align-items: center;
            padding: 0.3rem 0.8rem;
            border-radius: 999px;
            font-size: 0.75rem;
            font-weight: 700;
        }
        .status-available { color: #17664f; background: #dff5eb; }
        .status-limited { color: #8a5a00; background: #fff0c2; }
        .status-unavailable { color: #9b3543; background: #fde3e6; }

        /* Services */
        .services-layout {
            display: grid;
            grid-template-columns: minmax(240px, 320px) 1fr;
            gap: 2.5rem;
            background: #fff;
            padding: 2.5rem;
            border-radius: 20px;
            box-shadow: 0 4px 25px rgba(0, 0, 0, 0.05);
        }

        .services-sidebar { display: flex; flex-direction: column; gap: 0.8rem; }
        .service-btn {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1rem 1.2rem;
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            cursor: pointer;
            font-weight: 600;
        }
        .service-btn.active { background: var(--teal); color: #fff; border-color: var(--teal); }
        .service-btn:disabled { cursor: not-allowed; opacity: 0.5; }
        .service-content { background: #fdfefe; border-radius: 16px; padding: 1.5rem; }
        .service-img-wrap { width: 100%; height: 280px; border-radius: 14px; overflow: hidden; margin-bottom: 1.5rem; }
        .service-img { width: 100%; height: 100%; object-fit: cover; }

        /* API Tester Console */
        .api-tester-card {
            background: #111827;
            color: #f3f4f6;
            border-radius: 20px;
            padding: 2.5rem;
            margin-bottom: 4rem;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
        }

        .api-tester-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.5rem;
            border-bottom: 1px solid #374151;
            padding-bottom: 1rem;
            flex-wrap: wrap;
            gap: 1rem;
        }

        .api-tester-title {
            font-family: 'Fira Code', monospace;
            font-size: 1.2rem;
            color: #38bdf8;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .api-tabs { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .api-tab-btn {
            background: #1f2937;
            color: #9ca3af;
            border: 1px solid #374151;
            padding: 0.45rem 0.9rem;
            border-radius: 8px;
            cursor: pointer;
            font-family: 'Fira Code', monospace;
            font-size: 0.8rem;
        }
        .api-tab-btn.active, .api-tab-btn:hover { background: #0284c7; color: #fff; border-color: #0284c7; }
        .api-tab-btn.auth-tab { background: #9333ea; color: #fff; border-color: #a855f7; }
        .api-tab-btn.auth-tab.active { background: #7e22ce; border-color: #c084fc; }

        .api-console-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .api-form-panel { background: #1f2937; padding: 1.5rem; border-radius: 12px; }
        .form-group { margin-bottom: 0.9rem; }
        .form-group label {
            display: block;
            font-size: 0.75rem;
            font-family: 'Fira Code', monospace;
            color: #9ca3af;
            margin-bottom: 0.3rem;
        }
        .form-control {
            width: 100%;
            padding: 0.55rem 0.75rem;
            background: #111827;
            border: 1px solid #374151;
            border-radius: 6px;
            color: #fff;
            font-size: 0.85rem;
        }
        .form-control:focus { outline: none; border-color: #38bdf8; }

        .btn-submit-api {
            background: #059669;
            color: #fff;
            border: 0;
            padding: 0.7rem 1.2rem;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            width: 100%;
            font-family: 'Fira Code', monospace;
            font-size: 0.85rem;
        }
        .btn-submit-api.btn-auth { background: #9333ea; }
        .btn-submit-api.btn-auth:hover { background: #7e22ce; }

        .api-response-panel {
            background: #030712;
            border: 1px solid #1f2937;
            border-radius: 12px;
            padding: 1.2rem;
            display: flex;
            flex-direction: column;
        }

        .response-header {
            display: flex;
            justify-content: space-between;
            font-size: 0.8rem;
            font-family: 'Fira Code', monospace;
            color: #9ca3af;
            margin-bottom: 0.6rem;
            border-bottom: 1px solid #1f2937;
            padding-bottom: 0.4rem;
        }

        .status-badge-api { padding: 0.1rem 0.5rem; border-radius: 4px; font-weight: 700; }
        .status-200 { background: #065f46; color: #34d399; }
        .status-404, .status-401 { background: #991b1b; color: #f87171; }

        .api-output {
            font-family: 'Fira Code', monospace;
            font-size: 0.78rem;
            color: #a7f3d0;
            overflow: auto;
            max-height: 340px;
            white-space: pre-wrap;
            flex-grow: 1;
        }

        .jwt-token-box {
            background: #1e1b4b;
            border: 1px dashed #6366f1;
            padding: 0.6rem;
            border-radius: 6px;
            font-family: 'Fira Code', monospace;
            font-size: 0.75rem;
            color: #c7d2fe;
            word-break: break-all;
            margin-top: 0.8rem;
        }

        footer {
            background: #fff;
            border-top: 1px solid #e5e7eb;
            padding: 3rem;
            text-align: center;
            color: #6b7280;
            font-size: 0.9rem;
        }
        .footer-inner {
            max-width: 1200px;
            margin: 0 auto 2rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
        }
        .footer-links a { color: #4b5563; text-decoration: none; margin-left: 1.5rem; }

        .doctor-actions {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 1rem;
            flex-wrap: wrap;
            margin-bottom: 1.5rem;
        }
        .btn-outline-teal {
            display: inline-block;
            border: 1.5px solid var(--teal);
            color: var(--teal-dark);
            background: #fff;
            padding: 0.65rem 1.35rem;
            border-radius: 999px;
            text-decoration: none;
            font-weight: 600;
            font-size: 0.9rem;
            transition: background 0.2s, color 0.2s;
        }
        .btn-outline-teal:hover { background: var(--teal); color: #fff; }
        .doctor-upload-single {
            max-width: 760px;
            margin: 0 auto;
        }
        .doctor-upload-card {
            background: #fff;
            border-radius: 18px;
            padding: 2rem;
            box-shadow: 0 4px 25px rgba(0, 0, 0, 0.05);
            border: 1px solid #e5e7eb;
        }
        .doctor-upload-card h3 {
            font-family: 'Playfair Display', serif;
            font-size: 1.35rem;
            color: var(--teal-dark);
            margin-bottom: 0.35rem;
        }
        .doctor-upload-sub {
            color: #6b7280;
            font-size: 0.88rem;
            margin-bottom: 1.3rem;
        }
        .upload-row-2 {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1rem;
        }
        .upload-field { margin-bottom: 1rem; }
        .upload-field label {
            display: block;
            font-size: 0.85rem;
            font-weight: 600;
            color: #374151;
            margin-bottom: 0.35rem;
        }
        .upload-control {
            width: 100%;
            padding: 0.6rem 0.8rem;
            border: 1px solid #d1d5db;
            border-radius: 8px;
            font-size: 0.9rem;
            font-family: inherit;
            background: #fff;
        }
        .upload-control:focus { outline: none; border-color: var(--teal); }
        .upload-control.is-invalid { border-color: #dc2626; }
        .upload-hint { font-size: 0.78rem; color: #6b7280; margin-top: 0.3rem; }
        .upload-error { font-size: 0.82rem; color: #dc2626; font-weight: 600; margin-top: 0.3rem; }
        .upload-btn {
            width: 100%;
            background: var(--teal);
            color: #fff;
            border: 0;
            padding: 0.82rem 1.2rem;
            border-radius: 10px;
            font-weight: 600;
            font-size: 0.94rem;
            cursor: pointer;
            transition: background 0.2s;
        }
        .upload-btn:hover { background: var(--teal-dark); }
        .alert-banner {
            padding: 1rem 1.25rem;
            border-radius: 12px;
            margin-bottom: 1.5rem;
            font-size: 0.92rem;
        }
        .alert-banner-success { background: #dff5eb; color: #14532d; border: 1px solid #86efac; }
        .alert-banner-error { background: #fde3e6; color: #9b3543; border: 1px solid #f5b7bf; }
        .alert-banner-error ul { margin-top: 0.45rem; padding-left: 1.25rem; }
        .doctor-preview-wrap { display: none; margin-top: 0.7rem; }
        .doctor-preview-wrap.is-visible { display: block; }
        .doctor-preview-img {
            width: 100%;
            max-width: 220px;
            height: 150px;
            object-fit: cover;
            border-radius: 12px;
            border: 1px solid #d1d5db;
        }
        .ba-sub-heading {
            margin-top: 3rem;
            margin-bottom: 1.25rem;
            font-family: 'Playfair Display', serif;
            font-size: 1.5rem;
            color: var(--teal-dark);
        }
        .treatments-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
            gap: 1.5rem;
        }
        .treatment-card {
            background: #fff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
            border: 1px solid #e5e7eb;
        }
        .before-after-pair {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 2px;
            background: #e5e7eb;
        }
        .ba-box { position: relative; height: 200px; background: #f3f4f6; }
        .ba-box img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .ba-label {
            position: absolute;
            top: 0.6rem;
            left: 0.6rem;
            padding: 0.2rem 0.6rem;
            border-radius: 999px;
            font-size: 0.72rem;
            font-weight: 700;
            color: #fff;
            text-transform: uppercase;
        }
        .ba-label-before { background: rgba(31, 41, 55, 0.85); }
        .ba-label-after { background: var(--teal); }
        .treatment-body { padding: 1.15rem 1.25rem; }
        .treatment-service-badge {
            display: inline-block;
            background: #e8f6f3;
            color: var(--teal-dark);
            font-size: 0.76rem;
            font-weight: 700;
            padding: 0.25rem 0.7rem;
            border-radius: 999px;
            margin-bottom: 0.5rem;
        }
        .treatment-doctor { font-size: 1rem; font-weight: 700; color: #111827; }
        .treatment-patient { font-size: 0.85rem; color: var(--orange); font-weight: 600; margin-top: 0.15rem; }
        .treatment-notes { font-size: 0.85rem; color: #4b5563; margin-top: 0.4rem; }

        @media (max-width: 860px) {
            header { padding: 1rem 1.5rem; }
            .server-hero { padding: 2.5rem 1.5rem; }
            .server-slide, .server-slide.is-active { grid-template-columns: 1fr; text-align: center; }
            .server-slide-image { height: 260px; max-width: 280px; margin: 0 auto; }
            .section { padding: 3rem 1.5rem; }
            .services-layout, .api-console-layout, .upload-row-2 { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>

    <!-- Header Navigation -->
    <header id="header">
        <a href="#hero" class="logo">
            <span class="logo-icon">&#9829;</span>
            <span class="logo-text">Klinik</span>
        </a>
        <nav>
            <a href="#hero" class="nav-link active">Beranda</a>
            <a href="#doctors" class="nav-link">Dokter</a>
            <a href="{{ route('web.doctors.index') }}" class="nav-link">Halaman Dokter</a>
            <a href="#services" class="nav-link">Layanan</a>
            <a href="{{ route('programs.index') }}" class="nav-link">Program</a>
        </nav>
        <a class="btn-janji" href="{{ route('web.doctors.index') }}">Halaman Dokter</a>
    </header>

    <main>
        <!-- Hero Section dari Database via SlideResponseDTO -->
        <section class="hero server-hero" id="hero">
            @foreach ($slides as $index => $slide)
                <article class="server-slide {{ $index === 0 ? 'is-active' : '' }}" data-slide="{{ $index }}">
                    <div class="server-slide-copy">
                        <span class="hero-eyebrow">{{ $slide->eyebrow }}</span>
                        <h1 class="hero-title">{{ $slide->title }}</h1>
                        <p class="server-slide-description">{{ $slide->description }}</p>
                        <p><a class="btn-action" href="{{ $slide->target }}">{{ $slide->action }} &rarr;</a></p>
                    </div>
                    <img class="server-slide-image"
                         src="{{ asset(ltrim($slide->image, '/')) }}"
                         alt="{{ $slide->imageAlt ?? $slide->title }}"
                         onerror="this.src='../../assets/images/{{ basename($slide->image) }}';">
                </article>
            @endforeach

            <div class="hero-controls" id="hero-controls">
                @foreach ($slides as $index => $slide)
                    <button class="hero-dot {{ $index === 0 ? 'is-active' : '' }}"
                            type="button"
                            data-slide-to="{{ $index }}"
                            aria-label="Tampilkan slide {{ $index + 1 }}"></button>
                @endforeach
            </div>
        </section>

        <!-- Doctors Grid dari Database via DoctorResponseDTO -->
        <section class="section doctors-section" id="doctors">
            <div class="section-header">
                <h2 class="section-title">Dokter Kami</h2>
                <div class="section-underline"></div>
            </div>

            @if (session('success'))
                <div class="alert-banner alert-banner-success" role="status">
                    <strong>Berhasil!</strong> {{ session('success') }}
                </div>
            @endif

            <div class="doctor-actions">
                <a class="btn-outline-teal" href="{{ route('web.doctors.index') }}">Buka Halaman Dokter (/doctors) &rarr;</a>
                <a class="btn-janji" href="#doctor-upload">+ Upload Before &amp; After</a>
            </div>

            <div class="doctors-grid">
                @foreach ($doctors as $index => $doctor)
                    <article class="doctor-card" id="doctor-card-{{ $doctor->id }}">
                        <span class="doctor-number">{{ $index + 1 }}</span>
                        <div class="doctor-img-wrap">
                            <img src="{{ \App\Http\Controllers\DoctorPageController::resolveImageUrl($doctor->image) }}"
                                 alt="{{ $doctor->name }}"
                                 class="doctor-img"
                                 loading="lazy"
                                 onerror="this.onerror=null;this.src='../../assets/images/{{ basename($doctor->image) }}';">
                        </div>
                        <div class="doctor-info">
                            <p class="doctor-name">{{ $doctor->name }}</p>
                            <p class="doctor-spec">{{ $doctor->specialty }}</p>
                            <p class="doctor-stats">{{ $doctor->patients }}</p>
                            <span class="status-badge {{ $doctor->badgeClass }}">{{ $doctor->statusLabel }}</span>
                        </div>
                    </article>
                @endforeach
            </div>

            @if (isset($doctorTreatments) && $doctorTreatments->count() > 0)
                <h3 class="ba-sub-heading">Hasil Penanganan Pasien (Before &amp; After)</h3>
                <div class="treatments-grid">
                    @foreach ($doctorTreatments as $treatment)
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
                            </div>
                        </article>
                    @endforeach
                </div>
            @endif
        </section>

        <!-- Services Section dari Database via ServiceResponseDTO -->
        <section class="section services-section" id="services">
            <div class="section-header">
                <h2 class="section-title">Layanan Kami</h2>
                <div class="section-underline"></div>
            </div>
            <div class="services-layout">
                <aside class="services-sidebar">
                    @foreach ($services as $index => $service)
                        <button class="service-btn {{ $index === 0 ? 'active' : '' }}"
                                type="button"
                                data-service="{{ $index }}"
                                data-title="{{ $service->name }}"
                                data-description="{{ $service->description }}"
                                data-image="{{ asset(ltrim($service->image, '/')) }}"
                                data-fallback-image="../../assets/images/{{ basename($service->image) }}"
                                {{ $service->status === 'unavailable' ? 'disabled' : '' }}>
                            <span><span class="service-number">{{ $index + 1 }}.</span>{{ $service->name }}</span>
                            <span class="status-badge {{ $service->badgeClass }}">{{ $service->statusLabel }}</span>
                        </button>
                    @endforeach
                </aside>

                @if($services->count() > 0)
                    @php $firstService = $services->first(); @endphp
                    <div class="service-content" id="service-content">
                        <div class="service-img-wrap">
                            <img id="service-content-img"
                                 src="{{ asset(ltrim($firstService->image, '/')) }}"
                                 alt="{{ $firstService->name }}"
                                 class="service-img"
                                 onerror="this.src='../../assets/images/{{ basename($firstService->image) }}';">
                        </div>
                        <div class="service-desc-card">
                            <h3 id="service-title">{{ $firstService->name }}</h3>
                            <p class="service-desc" id="service-desc">{{ $firstService->description }}</p>
                        </div>
                    </div>
                @endif
            </div>
        </section>

        <!-- Halaman / Section Upload Foto Before & After Dokter -->
        <section class="section" id="doctor-upload">
            <div class="section-header">
                <h2 class="section-title">Upload Before &amp; After Penanganan Pasien</h2>
                <div class="section-underline"></div>
            </div>

            @if ($errors->any())
                <div class="alert-banner alert-banner-error" role="alert">
                    <strong>Upload gagal. Periksa kembali input Anda:</strong>
                    <ul>
                        @foreach ($errors->all() as $error)
                            <li>{{ $error }}</li>
                        @endforeach
                    </ul>
                </div>
            @endif

            <div class="doctor-upload-single">
                <div class="doctor-upload-card">
                    <h3>Dokumentasi Penanganan Dokter</h3>
                    <p class="doctor-upload-sub">Pilih dokter, pilih layanan spesifik yang diberikan, lalu unggah foto Before &amp; After pasien.</p>

                    <form action="{{ route('web.doctors.before-after.store') }}" method="POST" enctype="multipart/form-data">
                        @csrf
                        <input type="hidden" name="redirect_to" value="home">

                        <div class="upload-row-2">
                            <div class="upload-field">
                                <label for="idx-doctor-id">Dokter Penanggung Jawab</label>
                                <select id="idx-doctor-id"
                                        name="doctor_id"
                                        class="upload-control {{ $errors->has('doctor_id') ? 'is-invalid' : '' }}">
                                    <option value="">-- Pilih Dokter --</option>
                                    @foreach ($doctors as $doctor)
                                        <option value="{{ $doctor->id }}" {{ (string) old('doctor_id') === (string) $doctor->id ? 'selected' : '' }}>
                                            {{ $doctor->name }} ({{ $doctor->specialty }})
                                        </option>
                                    @endforeach
                                </select>
                                @error('doctor_id')
                                    <p class="upload-error">{{ $message }}</p>
                                @enderror
                            </div>

                            <div class="upload-field">
                                <label for="idx-service-id">Layanan Spesifik</label>
                                <select id="idx-service-id"
                                        name="service_id"
                                        class="upload-control {{ $errors->has('service_id') ? 'is-invalid' : '' }}">
                                    <option value="">-- Pilih Layanan --</option>
                                    @foreach ($services as $service)
                                        <option value="{{ $service->id }}" {{ (string) old('service_id') === (string) $service->id ? 'selected' : '' }}>
                                            {{ $service->name }}
                                        </option>
                                    @endforeach
                                </select>
                                @error('service_id')
                                    <p class="upload-error">{{ $message }}</p>
                                @enderror
                            </div>
                        </div>

                        <div class="upload-field">
                            <label for="idx-patient-name">Nama / Inisial Pasien (Opsional)</label>
                            <input type="text"
                                   id="idx-patient-name"
                                   name="patient_name"
                                   value="{{ old('patient_name') }}"
                                   placeholder="Contoh: Ibu Rina / Pasien #01"
                                   class="upload-control {{ $errors->has('patient_name') ? 'is-invalid' : '' }}">
                            @error('patient_name')
                                <p class="upload-error">{{ $message }}</p>
                            @enderror
                        </div>

                        <div class="upload-field">
                            <label for="idx-notes">Catatan Penanganan (Opsional)</label>
                            <textarea id="idx-notes"
                                      name="notes"
                                      rows="2"
                                      placeholder="Ringkasan tindakan atau hasil perawatan..."
                                      class="upload-control {{ $errors->has('notes') ? 'is-invalid' : '' }}">{{ old('notes') }}</textarea>
                            @error('notes')
                                <p class="upload-error">{{ $message }}</p>
                            @enderror
                        </div>

                        <div class="upload-row-2">
                            <div class="upload-field">
                                <label for="idx-before-image">Foto Before (<code>before_image</code>)</label>
                                <input type="file"
                                       id="idx-before-image"
                                       name="before_image"
                                       accept="image/*"
                                       data-preview-target="idx-preview-before"
                                       class="upload-control js-doctor-preview-input {{ $errors->has('before_image') ? 'is-invalid' : '' }}">
                                <p class="upload-hint">Gambar (JPG, PNG, WEBP, dll.), maks 2048 KB.</p>
                                @error('before_image')
                                    <p class="upload-error">{{ $message }}</p>
                                @enderror
                                <div class="doctor-preview-wrap" id="idx-preview-before">
                                    <img src="" alt="Preview foto Before" class="doctor-preview-img">
                                </div>
                            </div>

                            <div class="upload-field">
                                <label for="idx-after-image">Foto After (<code>after_image</code>)</label>
                                <input type="file"
                                       id="idx-after-image"
                                       name="after_image"
                                       accept="image/*"
                                       data-preview-target="idx-preview-after"
                                       class="upload-control js-doctor-preview-input {{ $errors->has('after_image') ? 'is-invalid' : '' }}">
                                <p class="upload-hint">Gambar (JPG, PNG, WEBP, dll.), maks 2048 KB.</p>
                                @error('after_image')
                                    <p class="upload-error">{{ $message }}</p>
                                @enderror
                                <div class="doctor-preview-wrap" id="idx-preview-after">
                                    <img src="" alt="Preview foto After" class="doctor-preview-img">
                                </div>
                            </div>
                        </div>

                        <button type="submit" class="upload-btn">Simpan Foto Before &amp; After</button>
                    </form>

                    <div style="margin-top: 1.25rem; text-align: center;">
                        <a class="btn-outline-teal" href="{{ route('web.doctors.index') }}">Lihat Halaman Dokter Khusus &rarr;</a>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <!-- Footer -->
    <footer id="footer">
        <div class="footer-inner">
            <div class="logo">
                <span class="logo-icon">&#9829;</span>
                <span class="logo-text">Klinik</span>
            </div>
            <div class="footer-links">
                <a href="#hero">Beranda</a>
                <a href="#doctors">Dokter</a>
                <a href="{{ route('web.doctors.index') }}">Halaman Dokter</a>
                <a href="#services">Layanan</a>
                <a href="{{ route('programs.index') }}">Program</a>
            </div>
        </div>
        <p>&copy; {{ date('Y') }} Klinik Kecantikan.</p>
    </footer>

    <!-- Interactive Client Script -->
    <script>
        document.addEventListener('DOMContentLoaded', () => {
            // Slider
            const slides = document.querySelectorAll('.server-slide');
            const dots = document.querySelectorAll('.hero-dot');
            let currentIndex = 0;
            let slideInterval;

            function goToSlide(index) {
                if (!slides.length) return;
                slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
                dots.forEach((d, i) => d.classList.toggle('is-active', i === index));
                currentIndex = index;
            }

            function nextSlide() { goToSlide((currentIndex + 1) % slides.length); }

            dots.forEach((dot, index) => {
                dot.addEventListener('click', () => {
                    goToSlide(index);
                    clearInterval(slideInterval);
                    slideInterval = setInterval(nextSlide, 4500);
                });
            });

            if (slides.length > 1) {
                slideInterval = setInterval(nextSlide, 4500);
            }

            // Services Tab
            const serviceBtns = document.querySelectorAll('.service-btn:not(:disabled)');
            const serviceTitle = document.getElementById('service-title');
            const serviceDesc = document.getElementById('service-desc');
            const serviceImg = document.getElementById('service-content-img');

            serviceBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('.service-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');

                    if (serviceTitle) serviceTitle.textContent = btn.dataset.title;
                    if (serviceDesc) serviceDesc.textContent = btn.dataset.description;
                    if (serviceImg && btn.dataset.image) {
                        serviceImg.src = btn.dataset.image;
                        serviceImg.onerror = function() {
                            if (btn.dataset.fallbackImage) serviceImg.src = btn.dataset.fallbackImage;
                        };
                    }
                });
            });

            // Preview Foto Dokter
            document.querySelectorAll('.js-doctor-preview-input').forEach(input => {
                input.addEventListener('change', (event) => {
                    const file = event.target.files && event.target.files[0];
                    const wrap = document.getElementById(input.dataset.previewTarget);
                    if (!wrap) return;
                    const img = wrap.querySelector('img');
                    if (file && file.type.startsWith('image/')) {
                        img.src = URL.createObjectURL(file);
                        wrap.classList.add('is-visible');
                    } else {
                        wrap.classList.remove('is-visible');
                    }
                });
            });
        });
    </script>
</body>
</html>

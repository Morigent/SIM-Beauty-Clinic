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

        @media (max-width: 860px) {
            header { padding: 1rem 1.5rem; }
            .server-hero { padding: 2.5rem 1.5rem; }
            .server-slide, .server-slide.is-active { grid-template-columns: 1fr; text-align: center; }
            .server-slide-image { height: 260px; max-width: 280px; margin: 0 auto; }
            .section { padding: 3rem 1.5rem; }
            .services-layout, .api-console-layout { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>

    <!-- Top API Banner -->
    <div class="api-banner">
        <span>🔐 <strong>Week 10 JWT Authentication & RESTful API Active</strong></span>
        <span class="api-badge">Endpoint Auth: POST /api/auth/login</span>
        <span class="api-badge">Testing Auth: GET /api/auth/me</span>
        <button class="btn-api-modal" onclick="document.getElementById('api-tester').scrollIntoView({behavior: 'smooth'})">Coba JWT & API Tester ↓</button>
    </div>

    <!-- Header Navigation -->
    <header id="header">
        <a href="#hero" class="logo">
            <span class="logo-icon">&#9829;</span>
            <span class="logo-text">Klinik</span>
        </a>
        <nav>
            <a href="#hero" class="nav-link active">Beranda</a>
            <a href="#doctors" class="nav-link">Dokter</a>
            <a href="#services" class="nav-link">Layanan</a>
            <a href="#api-tester" class="nav-link">JWT & REST API</a>
        </nav>
        <a class="btn-janji" href="#services">Buat Janji</a>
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
                <h2 class="section-title">Dokter Kami (Response DTO Loaded)</h2>
                <div class="section-underline"></div>
            </div>
            <div class="doctors-grid">
                @foreach ($doctors as $index => $doctor)
                    <article class="doctor-card" id="doctor-card-{{ $doctor->id }}">
                        <span class="doctor-number">{{ $index + 1 }}</span>
                        <div class="doctor-img-wrap">
                            <img src="{{ asset(ltrim($doctor->image, '/')) }}"
                                 alt="{{ $doctor->name }}"
                                 class="doctor-img"
                                 loading="lazy"
                                 onerror="this.src='../../assets/images/{{ basename($doctor->image) }}';">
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
        </section>

        <!-- Services Section dari Database via ServiceResponseDTO -->
        <section class="section services-section" id="services">
            <div class="section-header">
                <h2 class="section-title">Layanan Kami (Response DTO Loaded)</h2>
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

        <!-- LIVE REST API & JWT TESTER CONSOLE -->
        <section class="section" id="api-tester">
            <div class="api-tester-card">
                <div class="api-tester-header">
                    <div class="api-tester-title">
                        <span>🔐</span>
                        <span>Interactive JWT Auth & RESTful CRUD Console</span>
                    </div>
                    <div class="api-tabs">
                        <button class="api-tab-btn auth-tab active" onclick="switchApiTab('jwt-login')">🔑 POST /auth/login</button>
                        <button class="api-tab-btn auth-tab" onclick="switchApiTab('jwt-me')">🛡️ GET /auth/me (Testing Auth)</button>
                        <button class="api-tab-btn" onclick="switchApiTab('list-doctors')">GET /doctors</button>
                        <button class="api-tab-btn" onclick="switchApiTab('create-doctor')">POST /doctors</button>
                        <button class="api-tab-btn" onclick="switchApiTab('list-services')">GET /services</button>
                    </div>
                </div>

                <div class="api-console-layout">
                    <!-- Form Panel -->
                    <div class="api-form-panel">
                        <!-- Panel 1: JWT Login -->
                        <div id="panel-jwt-login" class="api-panel">
                            <p style="margin-bottom: 0.8rem; color: #c084fc; font-size: 0.85rem; font-weight: 600;">
                                1. ENDPOINT LOGIN: POST /api/auth/login (Mengambil user dari Database & Return JWT)
                            </p>
                            <div class="form-group">
                                <label>EMAIL PENGGUNA (DATABASE USER):</label>
                                <input type="email" id="login-email" class="form-control" value="admin@klinik.com">
                            </div>
                            <div class="form-group">
                                <label>PASSWORD:</label>
                                <input type="password" id="login-password" class="form-control" value="password123">
                            </div>
                            <button class="btn-submit-api btn-auth" onclick="executeJwtLogin()">LOGIN & DAPATKAN TOKEN JWT</button>

                            <div class="jwt-token-box" id="jwt-saved-preview">
                                <strong>Status Token JWT:</strong> Belum login. Klik tombol di atas untuk login.
                            </div>
                        </div>

                        <!-- Panel 2: Test Authentication /api/auth/me -->
                        <div id="panel-jwt-me" class="api-panel" style="display: none;">
                            <p style="margin-bottom: 0.8rem; color: #c084fc; font-size: 0.85rem; font-weight: 600;">
                                2. ENDPOINT TESTING AUTENTIKASI: GET /api/auth/me
                            </p>
                            <p style="margin-bottom: 1rem; color: #9ca3af; font-size: 0.8rem;">
                                Endpoint ini dilindungi oleh <code>JwtMiddleware</code>. Mengirimkan token JWT di header <code>Authorization: Bearer &lt;token&gt;</code> dan mengambil data user asli dari database.
                            </p>
                            <button class="btn-submit-api btn-auth" onclick="executeTestAuthMe()">KIRIM REQUEST: GET /api/auth/me (TEST AUTH)</button>
                        </div>

                        <!-- Panel 3: List Doctors -->
                        <div id="panel-list-doctors" class="api-panel" style="display: none;">
                            <p style="margin-bottom: 1rem; color: #9ca3af; font-size: 0.85rem;">
                                Mengambil seluruh data dokter lewat endpoint REST API via <code>DoctorResponseDTO</code>.
                            </p>
                            <button class="btn-submit-api" onclick="executeApiGet('/api/doctors')">KIRIM REQUEST: GET /api/doctors</button>
                        </div>

                        <!-- Panel 4: Create Doctor -->
                        <div id="panel-create-doctor" class="api-panel" style="display: none;">
                            <p style="margin-bottom: 0.8rem; color: #9ca3af; font-size: 0.85rem;">
                                Menambahkan dokter baru lewat <code>DoctorRequestDTO</code>.
                            </p>
                            <div class="form-group">
                                <label>NAMA DOKTER:</label>
                                <input type="text" id="doc-name" class="form-control" value="Dr. Sarah Amalia">
                            </div>
                            <div class="form-group">
                                <label>SPESIALISASI:</label>
                                <input type="text" id="doc-spec" class="form-control" value="Sp. Dermatologi Estetik">
                            </div>
                            <div class="form-group">
                                <label>JUMLAH PASIEN:</label>
                                <input type="text" id="doc-patients" class="form-control" value="950+ Pasien">
                            </div>
                            <div class="form-group">
                                <label>STATUS:</label>
                                <select id="doc-status" class="form-control">
                                    <option value="available">Available (Tersedia)</option>
                                    <option value="unavailable">Unavailable (Tidak Tersedia)</option>
                                </select>
                            </div>
                            <button class="btn-submit-api" onclick="executeCreateDoctor()">KIRIM REQUEST: POST /api/doctors</button>
                        </div>

                        <!-- Panel 5: List Services -->
                        <div id="panel-list-services" class="api-panel" style="display: none;">
                            <p style="margin-bottom: 1rem; color: #9ca3af; font-size: 0.85rem;">
                                Mengambil seluruh data layanan lewat endpoint REST API via <code>ServiceResponseDTO</code>.
                            </p>
                            <button class="btn-submit-api" onclick="executeApiGet('/api/services')">KIRIM REQUEST: GET /api/services</button>
                        </div>
                    </div>

                    <!-- Response Output Panel -->
                    <div class="api-response-panel">
                        <div class="response-header">
                            <span>RESPONSE JSON (DTO OUTPUT):</span>
                            <span id="api-status-code" class="status-badge-api status-200">READY</span>
                        </div>
                        <pre class="api-output" id="api-output">// Respon JSON akan muncul di sini secara real-time...</pre>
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
                <a href="#services">Layanan</a>
                <a href="#api-tester">JWT Auth & API</a>
            </div>
        </div>
        <p>&copy; {{ date('Y') }} Klinik Kecantikan. (Tugas Praktikum Week 10 — JWT Authentication, RESTful API & DTOs)</p>
    </footer>

    <!-- Interactive Client Script -->
    <script>
        let currentJwtToken = '';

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
        });

        function switchApiTab(tabName) {
            document.querySelectorAll('.api-tab-btn').forEach(b => b.classList.remove('active'));
            event.target.classList.add('active');

            document.querySelectorAll('.api-panel').forEach(p => p.style.display = 'none');
            const target = document.getElementById('panel-' + tabName);
            if (target) target.style.display = 'block';
        }

        async function executeJwtLogin() {
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            const outputEl = document.getElementById('api-output');
            const statusEl = document.getElementById('api-status-code');
            outputEl.textContent = 'Mengirim request login POST /api/auth/login ke database...';

            try {
                const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await res.json();
                statusEl.textContent = 'HTTP ' + res.status;
                statusEl.className = 'status-badge-api ' + (res.ok ? 'status-200' : 'status-401');
                outputEl.textContent = JSON.stringify(data, null, 2);

                if (res.ok && data.data && data.data.access_token) {
                    currentJwtToken = data.data.access_token;
                    document.getElementById('jwt-saved-preview').innerHTML = 
                        '<strong style="color:#34d399;">✓ Token JWT Tersimpan di Memory:</strong><br><span style="font-size:0.7rem; color:#a5b4fc;">' + currentJwtToken.substring(0, 40) + '...</span><br><em style="color:#9ca3af;">(Sekarang kamu bisa klik tab "GET /auth/me" untuk menguji token ini!)</em>';
                }
            } catch (err) {
                statusEl.textContent = 'ERROR';
                statusEl.className = 'status-badge-api status-401';
                outputEl.textContent = 'Gagal: ' + err.message;
            }
        }

        async function executeTestAuthMe() {
            const outputEl = document.getElementById('api-output');
            const statusEl = document.getElementById('api-status-code');
            outputEl.textContent = 'Mengirim GET /api/auth/me dengan Header Authorization: Bearer ' + (currentJwtToken ? currentJwtToken.substring(0, 15) + '...' : '(KOSONG)') + '...';

            try {
                const headers = { 'Accept': 'application/json' };
                if (currentJwtToken) {
                    headers['Authorization'] = 'Bearer ' + currentJwtToken;
                }

                const res = await fetch('/api/auth/me', { method: 'GET', headers });
                const data = await res.json();
                statusEl.textContent = 'HTTP ' + res.status;
                statusEl.className = 'status-badge-api ' + (res.ok ? 'status-200' : 'status-401');
                outputEl.textContent = JSON.stringify(data, null, 2);
            } catch (err) {
                statusEl.textContent = 'ERROR';
                statusEl.className = 'status-badge-api status-401';
                outputEl.textContent = 'Gagal: ' + err.message;
            }
        }

        async function executeApiGet(endpoint) {
            const outputEl = document.getElementById('api-output');
            const statusEl = document.getElementById('api-status-code');
            outputEl.textContent = 'Memuat dari ' + endpoint + '...';

            try {
                const res = await fetch(endpoint, { headers: { 'Accept': 'application/json' } });
                const data = await res.json();
                statusEl.textContent = 'HTTP ' + res.status;
                statusEl.className = 'status-badge-api ' + (res.ok ? 'status-200' : 'status-404');
                outputEl.textContent = JSON.stringify(data, null, 2);
            } catch (err) {
                statusEl.textContent = 'ERROR';
                statusEl.className = 'status-badge-api status-404';
                outputEl.textContent = 'Gagal: ' + err.message;
            }
        }

        async function executeCreateDoctor() {
            const name = document.getElementById('doc-name').value;
            const specialty = document.getElementById('doc-spec').value;
            const patients = document.getElementById('doc-patients').value;
            const status = document.getElementById('doc-status').value;

            const outputEl = document.getElementById('api-output');
            const statusEl = document.getElementById('api-status-code');
            outputEl.textContent = 'Mengirim POST /api/doctors via DoctorRequestDTO...';

            try {
                const res = await fetch('/api/doctors', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({ name, specialty, patients, status })
                });
                const data = await res.json();
                statusEl.textContent = 'HTTP ' + res.status;
                statusEl.className = 'status-badge-api ' + (res.ok ? 'status-200' : 'status-404');
                outputEl.textContent = JSON.stringify(data, null, 2);
            } catch (err) {
                statusEl.textContent = 'ERROR';
                statusEl.className = 'status-badge-api status-404';
                outputEl.textContent = 'Gagal: ' + err.message;
            }
        }
    </script>
</body>
</html>

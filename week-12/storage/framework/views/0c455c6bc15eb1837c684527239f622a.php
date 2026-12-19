<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Klinik kecantikan dengan RESTful API CRUD dan Request-Response DTO.">
    <title>Week 12 — Klinik Kecantikan (File Upload, Storage &amp; RESTful DTO)</title>
    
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

        .btn-api-modal:hover {
            background: #c55627;
        }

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

        .logo-image {
            width: 44px;
            height: 44px;
            border: 2px solid rgba(15, 69, 60, 0.15);
            border-radius: 50%;
            object-fit: cover;
        }

        .logo-text {
            font-family: 'Playfair Display', serif;
            font-size: 1.6rem;
            font-weight: 700;
        }

        nav {
            display: flex;
            gap: 1.8rem;
        }

        .nav-link {
            text-decoration: none;
            color: #4b5563;
            font-weight: 500;
            font-size: 0.95rem;
            transition: color 0.2s;
        }

        .nav-link:hover, .nav-link.active {
            color: var(--teal-dark);
            font-weight: 600;
        }

        .header-actions {
            display: flex;
            align-items: center;
            gap: 0.8rem;
        }

        .btn-janji {
            background: var(--teal);
            color: #fff;
            padding: 0.65rem 1.4rem;
            border-radius: 999px;
            text-decoration: none;
            font-size: 0.9rem;
            font-weight: 600;
            transition: background 0.2s;
        }

        .btn-janji:hover {
            background: var(--teal-dark);
        }

        /* Hero Carousel */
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

        .server-slide.is-active {
            display: grid;
        }

        .server-slide-copy {
            max-width: 620px;
        }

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
            transition: transform 0.2s, background 0.2s;
        }

        .btn-action:hover {
            background: #092c26;
            transform: translateY(-2px);
        }

        .server-slide-image {
            width: 100%;
            height: 380px;
            object-fit: cover;
            object-position: top center;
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
            transition: width 0.2s, border-radius 0.2s, background 0.2s;
        }

        .hero-dot.is-active {
            width: 28px;
            border-radius: 6px;
            background: var(--teal-dark);
        }

        /* Generic Section */
        .section {
            padding: 5rem 3rem;
            max-width: 1200px;
            margin: 0 auto;
        }

        .section-header {
            text-align: center;
            margin-bottom: 3.5rem;
        }

        .section-title {
            font-family: 'Playfair Display', serif;
            font-size: 2.3rem;
            color: var(--teal-dark);
            margin-bottom: 0.8rem;
        }

        .section-underline {
            width: 60px;
            height: 3px;
            background: var(--orange);
            margin: 0 auto;
            border-radius: 2px;
        }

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
            transition: transform 0.2s, box-shadow 0.2s;
        }

        .doctor-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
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

        .doctor-img-wrap {
            width: 100%;
            height: 260px;
            overflow: hidden;
        }

        .doctor-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform 0.3s;
        }

        .doctor-card:hover .doctor-img {
            transform: scale(1.03);
        }

        .doctor-info {
            padding: 1.5rem;
            text-align: left;
        }

        .doctor-name {
            font-size: 1.15rem;
            font-weight: 700;
            color: #111827;
            margin-bottom: 0.2rem;
        }

        .doctor-spec {
            color: #6b7280;
            font-size: 0.9rem;
            margin-bottom: 0.4rem;
        }

        .doctor-stats {
            color: var(--teal);
            font-size: 0.85rem;
            font-weight: 600;
            margin-bottom: 0.8rem;
        }

        /* Badges */
        .status-badge {
            display: inline-flex;
            align-items: center;
            width: fit-content;
            padding: 0.3rem 0.8rem;
            border-radius: 999px;
            font-size: 0.75rem;
            font-weight: 700;
        }

        .status-available { color: #17664f; background: #dff5eb; }
        .status-limited { color: #8a5a00; background: #fff0c2; }
        .status-unavailable { color: #9b3543; background: #fde3e6; }

        /* Services Layout */
        .services-layout {
            display: grid;
            grid-template-columns: minmax(240px, 320px) 1fr;
            gap: 2.5rem;
            background: #fff;
            padding: 2.5rem;
            border-radius: 20px;
            box-shadow: 0 4px 25px rgba(0, 0, 0, 0.05);
        }

        .services-sidebar {
            display: flex;
            flex-direction: column;
            gap: 0.8rem;
        }

        .service-btn {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 0.5rem;
            padding: 1rem 1.2rem;
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            cursor: pointer;
            text-align: left;
            font-size: 0.95rem;
            font-weight: 600;
            color: #374151;
            transition: all 0.2s;
        }

        .service-btn:hover:not(:disabled) {
            background: #eef8f5;
            border-color: var(--teal);
        }

        .service-btn.active {
            background: var(--teal);
            color: #fff;
            border-color: var(--teal);
        }

        .service-btn.active .service-number {
            color: #fff;
        }

        .service-btn:disabled {
            cursor: not-allowed;
            opacity: 0.5;
            background: #f3f4f6;
        }

        .service-number {
            color: var(--orange);
            font-weight: 700;
            margin-right: 0.4rem;
        }

        .service-content {
            display: flex;
            flex-direction: column;
            justify-content: center;
            background: #fdfefe;
            border-radius: 16px;
            padding: 1.5rem;
            border: 1px solid #f0fdf9;
        }

        .service-img-wrap {
            width: 100%;
            height: 280px;
            border-radius: 14px;
            overflow: hidden;
            margin-bottom: 1.5rem;
        }

        .service-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        .service-desc-card h3 {
            font-family: 'Playfair Display', serif;
            font-size: 1.6rem;
            color: var(--teal-dark);
            margin-bottom: 0.6rem;
        }

        .service-desc-card p {
            color: #4b5563;
            font-size: 1rem;
            line-height: 1.7;
        }

        /* Review Section */
        .review-section {
            background: linear-gradient(135deg, #0d5c4e 0%, var(--teal-dark) 100%);
            border-radius: 24px;
            padding: 3.5rem;
            color: #fff;
            text-align: center;
            margin: 2rem auto 5rem;
            max-width: 1200px;
        }

        .quote-icon {
            font-size: 3rem;
            color: var(--orange);
            line-height: 1;
            margin-bottom: 1rem;
        }

        .review-text {
            font-family: 'Playfair Display', serif;
            font-size: 1.4rem;
            font-style: italic;
            max-width: 750px;
            margin: 0 auto 2rem;
            line-height: 1.6;
        }

        .reviewer {
            display: inline-flex;
            align-items: center;
            gap: 1rem;
        }

        .reviewer-avatar {
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background: #fff;
            color: var(--teal-dark);
            display: grid;
            place-items: center;
            font-weight: 700;
            font-size: 1.2rem;
        }

        .reviewer-info { text-align: left; }
        .reviewer-name { font-weight: 700; font-size: 1rem; }
        .stars { color: #fbbf24; font-size: 0.9rem; }

        /* API Tester Section */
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
            font-size: 1.3rem;
            color: #38bdf8;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .api-tabs {
            display: flex;
            gap: 0.5rem;
            flex-wrap: wrap;
        }

        .api-tab-btn {
            background: #1f2937;
            color: #9ca3af;
            border: 1px solid #374151;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            cursor: pointer;
            font-family: 'Fira Code', monospace;
            font-size: 0.85rem;
            transition: all 0.2s;
        }

        .api-tab-btn.active, .api-tab-btn:hover {
            background: #0284c7;
            color: #fff;
            border-color: #0284c7;
        }

        .api-console-layout {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1.5rem;
        }

        .api-form-panel {
            background: #1f2937;
            padding: 1.5rem;
            border-radius: 12px;
        }

        .form-group {
            margin-bottom: 1rem;
        }

        .form-group label {
            display: block;
            font-size: 0.8rem;
            font-family: 'Fira Code', monospace;
            color: #9ca3af;
            margin-bottom: 0.3rem;
        }

        .form-control {
            width: 100%;
            padding: 0.6rem 0.8rem;
            background: #111827;
            border: 1px solid #374151;
            border-radius: 6px;
            color: #fff;
            font-family: 'Inter', sans-serif;
            font-size: 0.9rem;
        }

        .form-control:focus {
            outline: none;
            border-color: #38bdf8;
        }

        .btn-submit-api {
            background: #059669;
            color: #fff;
            border: 0;
            padding: 0.7rem 1.5rem;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            width: 100%;
            transition: background 0.2s;
            font-family: 'Fira Code', monospace;
        }

        .btn-submit-api:hover {
            background: #047857;
        }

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

        .status-badge-api {
            padding: 0.1rem 0.5rem;
            border-radius: 4px;
            font-weight: 700;
        }

        .status-200 { background: #065f46; color: #34d399; }
        .status-404 { background: #991b1b; color: #f87171; }

        .api-output {
            font-family: 'Fira Code', monospace;
            font-size: 0.8rem;
            color: #a7f3d0;
            overflow: auto;
            max-height: 320px;
            white-space: pre-wrap;
            flex-grow: 1;
        }

        /* Footer */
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
            gap: 1.5rem;
        }

        .footer-links a {
            color: #4b5563;
            text-decoration: none;
            margin-left: 1.5rem;
            font-weight: 500;
        }

        .footer-links a:hover { color: var(--teal); }

        @media (max-width: 860px) {
            header { padding: 1rem 1.5rem; }
            .server-hero { padding: 2.5rem 1.5rem; }
            .server-slide, .server-slide.is-active { grid-template-columns: 1fr; text-align: center; }
            .server-slide-image { height: 260px; max-width: 280px; margin: 0 auto; }
            .section { padding: 3rem 1.5rem; }
            .services-layout { grid-template-columns: 1fr; padding: 1.5rem; }
            .api-console-layout { grid-template-columns: 1fr; }
            .footer-inner { flex-direction: column; text-align: center; }
            .footer-links a { margin: 0 0.8rem; }
        }
    </style>
</head>
<body>

    <!-- Header Navigation -->
    <header id="header">
        <a href="#hero" class="logo">
            <img class="logo-image" src="<?php echo e(asset('assets/Logo.jpg')); ?>" alt="Foto logo Klinik"></img>
            <span class="logo-text">Klinik</span>
        </a>
        <nav>
            <a href="#hero" class="nav-link active">Beranda</a>
            <a href="#doctors" class="nav-link">Dokter</a>
            <a href="#services" class="nav-link">Layanan</a>
            <a href="<?php echo e(route('programs.index')); ?>" class="nav-link">Program</a>
            <a href="#api-tester" class="nav-link">REST API Tester</a>
        </nav>
        <div class="header-actions">
            <a class="btn-janji" href="#services">Buat Janji</a>
        </div>
    </header>

    <main>
        <!-- Hero Section dari SlideResponseDTO (Database via DTO) -->
        <section class="hero server-hero" id="hero">
            <?php $__currentLoopData = $slides; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $index => $slide): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                <article class="server-slide <?php echo e($index === 0 ? 'is-active' : ''); ?>" data-slide="<?php echo e($index); ?>">
                    <div class="server-slide-copy">
                        <span class="hero-eyebrow"><?php echo e($slide->eyebrow); ?></span>
                        <h1 class="hero-title"><?php echo e($slide->title); ?></h1>
                        <p class="server-slide-description"><?php echo e($slide->description); ?></p>
                        <p><a class="btn-action" href="<?php echo e($slide->target); ?>"><?php echo e($slide->action); ?> &rarr;</a></p>
                    </div>
                    <img class="server-slide-image"
                         src="<?php echo e(asset(ltrim($slide->image, '/'))); ?>"
                         alt="<?php echo e($slide->imageAlt ?? $slide->title); ?>"
                         onerror="this.onerror=null;this.src='<?php echo e(asset('assets/section.jpg')); ?>';">
                </article>
            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>

            <div class="hero-controls" id="hero-controls">
                <?php $__currentLoopData = $slides; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $index => $slide): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                    <button class="hero-dot <?php echo e($index === 0 ? 'is-active' : ''); ?>"
                            type="button"
                            data-slide-to="<?php echo e($index); ?>"
                            aria-label="Tampilkan slide <?php echo e($index + 1); ?>"></button>
                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
            </div>
        </section>

        <!-- Doctors Section dari DoctorResponseDTO (Database via DTO) -->
        <section class="section doctors-section" id="doctors">
            <div class="section-header">
                <h2 class="section-title">Dokter Kami</h2>
                <div class="section-underline"></div>
            </div>
            <div class="doctors-grid" id="doctors-container">
                <?php $__currentLoopData = $doctors; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $index => $doctor): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                    <article class="doctor-card" id="doctor-card-<?php echo e($doctor->id); ?>">
                        <span class="doctor-number"><?php echo e($index + 1); ?></span>
                        <div class="doctor-img-wrap">
                            <img src="<?php echo e(asset(ltrim($doctor->image, '/'))); ?>"
                                 alt="<?php echo e($doctor->name); ?>"
                                 class="doctor-img"
                                 loading="lazy"
                                 onerror="this.onerror=null;this.src='<?php echo e(asset('assets/Dokter' . ($index + 1) . '.jpg')); ?>';">
                        </div>
                        <div class="doctor-info">
                            <p class="doctor-name"><?php echo e($doctor->name); ?></p>
                            <p class="doctor-spec"><?php echo e($doctor->specialty); ?></p>
                            <p class="doctor-stats"><?php echo e($doctor->patients); ?></p>
                            <span class="status-badge <?php echo e($doctor->badgeClass); ?>">
                                <?php echo e($doctor->statusLabel); ?>

                            </span>
                        </div>
                    </article>
                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
            </div>
        </section>

        <!-- Services Section dari ServiceResponseDTO (Database via DTO) -->
        <section class="section services-section" id="services">
            <div class="section-header">
                <h2 class="section-title">Layanan Kami</h2>
                <div class="section-underline"></div>
            </div>
            <div class="services-layout">
                <aside class="services-sidebar">
                    <?php $__currentLoopData = $services; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $index => $service): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                        <button class="service-btn <?php echo e($index === 0 ? 'active' : ''); ?>"
                                type="button"
                                data-service="<?php echo e($index); ?>"
                                data-title="<?php echo e($service->name); ?>"
                                data-description="<?php echo e($service->description); ?>"
                                data-image="<?php echo e(asset(ltrim($service->image, '/'))); ?>"
                                data-fallback-image="<?php echo e(asset('assets/section.jpg')); ?>"
                                <?php echo e($service->status === 'unavailable' ? 'disabled' : ''); ?>>
                            <span><span class="service-number"><?php echo e($index + 1); ?>.</span><?php echo e($service->name); ?></span>
                            <span class="status-badge <?php echo e($service->badgeClass); ?>"><?php echo e($service->statusLabel); ?></span>
                        </button>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                </aside>

                <?php if($services->count() > 0): ?>
                    <?php $firstService = $services->first(); ?>
                    <div class="service-content" id="service-content">
                        <div class="service-img-wrap">
                            <img id="service-content-img"
                                 src="<?php echo e(asset(ltrim($firstService->image, '/'))); ?>"
                                 alt="<?php echo e($firstService->name); ?>"
                                 class="service-img"
                                 onerror="this.onerror=null;this.src='<?php echo e(asset('assets/section.jpg')); ?>';">
                        </div>
                        <div class="service-desc-card">
                            <h3 id="service-title"><?php echo e($firstService->name); ?></h3>
                            <p class="service-desc" id="service-desc"><?php echo e($firstService->description); ?></p>
                        </div>
                    </div>
                <?php endif; ?>
            </div>
        </section>

        <!-- LIVE REST API TESTER CONSOLE -->
        <section class="section" id="api-tester">
            <div class="api-tester-card">
                <div class="api-tester-header">
                    <div class="api-tester-title">
                        <span>REST API Tester</span>
                    </div>
                    <div class="api-tabs">
                        <button class="api-tab-btn active" onclick="switchApiTab('list-doctors')">GET /doctors</button>
                        <button class="api-tab-btn" onclick="switchApiTab('create-doctor')">POST /doctors</button>
                        <button class="api-tab-btn" onclick="switchApiTab('list-services')">GET /services</button>
                        <button class="api-tab-btn" onclick="switchApiTab('create-service')">POST /services</button>
                    </div>
                </div>

                <div class="api-console-layout">
                    <!-- Form Panel -->
                    <div class="api-form-panel">
                        <!-- Panel 1: List Doctors -->
                        <div id="panel-list-doctors" class="api-panel">
                            <p style="margin-bottom: 1rem; color: #9ca3af; font-size: 0.9rem;">
                                Mengambil seluruh data dokter lewat endpoint REST API. Output diformat lewat <code>DoctorResponseDTO</code>.
                            </p>
                            <button class="btn-submit-api" onclick="executeApiGet('/api/doctors')">KIRIM REQUEST: GET /api/doctors</button>
                        </div>

                        <!-- Panel 2: Create Doctor -->
                        <div id="panel-create-doctor" class="api-panel" style="display: none;">
                            <p style="margin-bottom: 1rem; color: #9ca3af; font-size: 0.9rem;">
                                Menambahkan dokter baru. Input ditransformasi ke <code>DoctorRequestDTO</code> sebelum disimpan ke DB.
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

                        <!-- Panel 3: List Services -->
                        <div id="panel-list-services" class="api-panel" style="display: none;">
                            <p style="margin-bottom: 1rem; color: #9ca3af; font-size: 0.9rem;">
                                Mengambil seluruh data layanan lewat endpoint REST API. Output diformat lewat <code>ServiceResponseDTO</code>.
                            </p>
                            <button class="btn-submit-api" onclick="executeApiGet('/api/services')">KIRIM REQUEST: GET /api/services</button>
                        </div>

                        <!-- Panel 4: Create Service -->
                        <div id="panel-create-service" class="api-panel" style="display: none;">
                            <p style="margin-bottom: 1rem; color: #9ca3af; font-size: 0.9rem;">
                                Menambahkan layanan baru lewat <code>ServiceRequestDTO</code>.
                            </p>
                            <div class="form-group">
                                <label>NAMA LAYANAN:</label>
                                <input type="text" id="srv-name" class="form-control" value="Collagen Booster Treatment">
                            </div>
                            <div class="form-group">
                                <label>DESKRIPSI:</label>
                                <textarea id="srv-desc" class="form-control" rows="2">Perawatan intensif peremajaan kulit untuk menstimulasi produksi kolagen alami wajah.</textarea>
                            </div>
                            <div class="form-group">
                                <label>STATUS:</label>
                                <select id="srv-status" class="form-control">
                                    <option value="available">Available (Tersedia)</option>
                                    <option value="limited">Limited (Terbatas)</option>
                                    <option value="unavailable">Unavailable (Tidak Tersedia)</option>
                                </select>
                            </div>
                            <button class="btn-submit-api" onclick="executeCreateService()">KIRIM REQUEST: POST /api/services</button>
                        </div>
                    </div>

                    <!-- Response Output Panel -->
                    <div class="api-response-panel">
                        <div class="response-header">
                            <span>RESPONSE JSON :</span>
                            <span id="api-status-code" class="status-badge-api status-200">READY</span>
                        </div>
                        <pre class="api-output" id="api-output">// Klik tombol "KIRIM REQUEST" untuk melihat respon JSON dari REST API...</pre>
                    </div>
                </div>
            </div>
        </section>

        <!-- Review Section -->
        <section class="review-section" id="review">
            <p class="quote-icon">&ldquo;</p>
            <p class="review-text">Perawatan yang sangat nyaman, dokter komunikatif, dan fasilitas klinik medis modern yang menenangkan.</p>
            <div class="reviewer">
                <div class="reviewer-avatar">F</div>
                <div class="reviewer-info">
                    <p class="reviewer-name">Fatima Al-Said</p>
                    <div class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
                </div>
            </div>
        </section>
    </main>

    <!-- Footer -->
    <footer id="footer">
        <div class="footer-inner">
            <div class="logo">
                            <img class="logo-image" src="<?php echo e(asset('assets/Logo.jpg')); ?>" alt="Foto logo Klinik">
                <span class="logo-text">Klinik</span>
            </div>
            <div class="footer-links">
                <a href="#hero">Beranda</a>
                <a href="#doctors">Dokter</a>
                <a href="#services">Layanan</a>
                <a href="<?php echo e(route('programs.index')); ?>">Program</a>
                <a href="#api-tester">REST API</a>
            </div>
        </div>
        <p>&copy; <?php echo e(date('Y')); ?> Klinik Kecantikan.</p>
    </footer>

    <!-- Interactive Client Script (Slider, Service Tab, & REST API Tester) -->
    <script>
        document.addEventListener('DOMContentLoaded', () => {
            // 1. Hero Slider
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

            function nextSlide() {
                goToSlide((currentIndex + 1) % slides.length);
            }

            dots.forEach((dot, index) => {
                dot.addEventListener('click', () => {
                    goToSlide(index);
                    resetTimer();
                });
            });

            function resetTimer() {
                clearInterval(slideInterval);
                slideInterval = setInterval(nextSlide, 4500);
            }

            if (slides.length > 1) {
                resetTimer();
            }

            // 2. Service Tab Selection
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
                            if (btn.dataset.fallbackImage) {
                                serviceImg.onerror = null;
                                serviceImg.src = btn.dataset.fallbackImage;
                            }
                        };
                    }
                });
            });
        });

        // 3. API Tester Functions
        function switchApiTab(tabName) {
            document.querySelectorAll('.api-tab-btn').forEach(b => b.classList.remove('active'));
            event.target.classList.add('active');

            document.querySelectorAll('.api-panel').forEach(p => p.style.display = 'none');
            const targetPanel = document.getElementById('panel-' + tabName);
            if (targetPanel) targetPanel.style.display = 'block';
        }

        async function executeApiGet(endpoint) {
            const outputEl = document.getElementById('api-output');
            const statusEl = document.getElementById('api-status-code');
            outputEl.textContent = 'Memuat dari ' + endpoint + '...';

            try {
                const res = await fetch(endpoint);
                const data = await res.json();
                statusEl.textContent = 'HTTP ' + res.status;
                statusEl.className = 'status-badge-api ' + (res.ok ? 'status-200' : 'status-404');
                outputEl.textContent = JSON.stringify(data, null, 2);
            } catch (err) {
                statusEl.textContent = 'ERROR';
                statusEl.className = 'status-badge-api status-404';
                outputEl.textContent = 'Gagal menghubungi server: ' + err.message;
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
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                    body: JSON.stringify({ name, specialty, patients, status })
                });
                const data = await res.json();
                statusEl.textContent = 'HTTP ' + res.status;
                statusEl.className = 'status-badge-api ' + (res.ok ? 'status-200' : 'status-404');
                outputEl.textContent = JSON.stringify(data, null, 2);
            } catch (err) {
                statusEl.textContent = 'ERROR';
                statusEl.className = 'status-badge-api status-404';
                outputEl.textContent = 'Gagal menghubungi server: ' + err.message;
            }
        }

        async function executeCreateService() {
            const name = document.getElementById('srv-name').value;
            const description = document.getElementById('srv-desc').value;
            const status = document.getElementById('srv-status').value;

            const outputEl = document.getElementById('api-output');
            const statusEl = document.getElementById('api-status-code');
            outputEl.textContent = 'Mengirim POST /api/services via ServiceRequestDTO...';

            try {
                const res = await fetch('/api/services', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                    body: JSON.stringify({ name, description, status })
                });
                const data = await res.json();
                statusEl.textContent = 'HTTP ' + res.status;
                statusEl.className = 'status-badge-api ' + (res.ok ? 'status-200' : 'status-404');
                outputEl.textContent = JSON.stringify(data, null, 2);
            } catch (err) {
                statusEl.textContent = 'ERROR';
                statusEl.className = 'status-badge-api status-404';
                outputEl.textContent = 'Gagal menghubungi server: ' + err.message;
            }
        }
    </script>
</body>
</html>
<?php /**PATH C:\kumpulansmt5\Pratikum\Prak_Mob\Project\week5\clinic\week-12\resources\views/index.blade.php ENDPATH**/ ?>
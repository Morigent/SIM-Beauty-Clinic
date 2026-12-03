<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Program Klinik — Upload & Galeri Storage</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600;700&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
    <style>
        :root {
            --teal: #1a6b5e;
            --teal-dark: #0f453c;
            --orange: #e06c3a;
            --bg-light: #f7faf9;
            --text-dark: #1f2937;
            --border: #e5e7eb;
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

        header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1.1rem 2.5rem;
            background: #fff;
            border-bottom: 1px solid var(--border);
        }

        .logo {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            text-decoration: none;
            color: var(--teal-dark);
            font-family: 'Playfair Display', serif;
            font-size: 1.5rem;
            font-weight: 700;
        }

        .logo-icon {
            color: var(--orange);
        }

        nav {
            display: flex;
            gap: 1.5rem;
            align-items: center;
        }

        .nav-link {
            text-decoration: none;
            color: #4b5563;
            font-weight: 500;
            font-size: 0.95rem;
        }

        .nav-link.active,
        .nav-link:hover {
            color: var(--teal-dark);
            font-weight: 700;
        }

        .container {
            max-width: 1120px;
            margin: 0 auto;
            padding: 2.5rem 1.5rem 4rem;
        }

        .page-header {
            margin-bottom: 2rem;
        }

        .page-title {
            font-family: 'Playfair Display', serif;
            font-size: 2.1rem;
            color: var(--teal-dark);
            margin-bottom: 0.4rem;
        }

        .page-subtitle {
            color: #4b5563;
            font-size: 0.95rem;
        }

        .alert {
            padding: 1rem 1.25rem;
            border-radius: 12px;
            margin-bottom: 1.5rem;
            font-size: 0.92rem;
        }

        .alert-success {
            background: #dff5eb;
            color: #14532d;
            border: 1px solid #86efac;
        }

        .alert-error {
            background: #fde8ea;
            color: #991b1b;
            border: 1px solid #fca5a5;
        }

        .alert-error ul {
            margin-top: 0.45rem;
            padding-left: 1.25rem;
        }

        .layout-grid {
            display: grid;
            grid-template-columns: minmax(300px, 400px) 1fr;
            gap: 2rem;
            align-items: start;
        }

        .card {
            background: #fff;
            border-radius: 16px;
            padding: 1.75rem;
            border: 1px solid var(--border);
            box-shadow: 0 4px 18px rgba(0, 0, 0, 0.04);
        }

        .card-title {
            font-size: 1.15rem;
            font-weight: 700;
            color: var(--teal-dark);
            margin-bottom: 1.1rem;
        }

        .form-group {
            margin-bottom: 1.1rem;
        }

        .form-group label {
            display: block;
            font-size: 0.88rem;
            font-weight: 600;
            margin-bottom: 0.4rem;
            color: #374151;
        }

        .form-control {
            width: 100%;
            padding: 0.65rem 0.85rem;
            border: 1px solid #d1d5db;
            border-radius: 10px;
            font-family: inherit;
            font-size: 0.92rem;
            background: #fff;
        }

        .form-control:focus {
            outline: none;
            border-color: var(--teal);
        }

        .form-control.is-invalid {
            border-color: #dc2626;
        }

        .field-hint {
            margin-top: 0.35rem;
            font-size: 0.8rem;
            color: #6b7280;
        }

        .field-error {
            margin-top: 0.35rem;
            font-size: 0.84rem;
            color: #dc2626;
            font-weight: 600;
        }

        .btn-submit {
            width: 100%;
            background: var(--teal);
            color: #fff;
            border: 0;
            padding: 0.8rem 1.2rem;
            border-radius: 10px;
            font-weight: 600;
            font-size: 0.95rem;
            cursor: pointer;
            transition: background 0.2s;
        }

        .btn-submit:hover {
            background: var(--teal-dark);
        }

        .programs-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
            gap: 1.25rem;
        }

        .program-card {
            background: #fff;
            border: 1px solid var(--border);
            border-radius: 14px;
            overflow: hidden;
            display: flex;
            flex-direction: column;
        }

        .program-img {
            width: 100%;
            height: 190px;
            object-fit: cover;
            background: #eef2f1;
            display: block;
        }

        .program-body {
            padding: 1rem 1.1rem;
            display: flex;
            flex-direction: column;
            gap: 0.45rem;
        }

        .program-name {
            font-weight: 700;
            font-size: 1rem;
            color: #111827;
        }

        .program-desc {
            font-size: 0.86rem;
            color: #4b5563;
        }

        .program-meta {
            margin-top: 0.35rem;
            padding-top: 0.55rem;
            border-top: 1px dashed var(--border);
            font-family: 'Fira Code', monospace;
            font-size: 0.74rem;
            color: #6b7280;
            word-break: break-all;
        }

        .program-meta a {
            color: var(--teal);
            text-decoration: none;
            font-weight: 600;
        }

        .program-meta a:hover {
            text-decoration: underline;
        }

        .empty-state {
            text-align: center;
            padding: 2.5rem 1.5rem;
            color: #6b7280;
            border: 1px dashed #cbd5e1;
            border-radius: 14px;
            background: #fff;
        }

        @media (max-width: 820px) {
            header {
                padding: 1rem 1.25rem;
            }
            .layout-grid {
                grid-template-columns: 1fr;
            }
        }
    </style>
</head>
<body>
    <header>
        <a href="{{ route('home') }}" class="logo">
            <span class="logo-icon">&#9829;</span>
            <span>Klinik</span>
        </a>
        <nav>
            <a href="{{ route('home') }}" class="nav-link">Beranda</a>
            <a href="{{ route('programs.index') }}" class="nav-link active">Program</a>
        </nav>
    </header>

    <main class="container">
        <div class="page-header">
            <h1 class="page-title">Halaman Program Klinik</h1>
            <p class="page-subtitle">Unggah gambar program melalui form <code>multipart/form-data</code>, simpan ke <code>storage/app/public</code>, dan tampilkan dari database.</p>
        </div>

        @if (session('success'))
            <div class="alert alert-success" role="status">
                <strong>Berhasil!</strong> {{ session('success') }}
            </div>
        @endif

        @if ($errors->any())
            <div class="alert alert-error" role="alert">
                <strong>Validasi gagal. Periksa kembali input Anda:</strong>
                <ul>
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        <div class="layout-grid">
            <section class="card">
                <h2 class="card-title">Tambah Program & Upload Gambar</h2>

                <form action="{{ route('programs.store') }}" method="POST" enctype="multipart/form-data">
                    @csrf

                    <div class="form-group">
                        <label for="name">Nama Program (Opsional)</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            class="form-control @error('name') is-invalid @enderror"
                            value="{{ old('name') }}"
                            placeholder="Contoh: Program Glowing 30 Hari">
                        @error('name')
                            <p class="field-error">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="form-group">
                        <label for="description">Deskripsi (Opsional)</label>
                        <textarea
                            id="description"
                            name="description"
                            rows="3"
                            class="form-control @error('description') is-invalid @enderror"
                            placeholder="Ringkasan singkat program klinik...">{{ old('description') }}</textarea>
                        @error('description')
                            <p class="field-error">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="form-group">
                        <label for="image">Gambar Program (<code>image</code>)</label>
                        <input
                            type="file"
                            id="image"
                            name="image"
                            accept="image/*"
                            class="form-control @error('image') is-invalid @enderror">
                        <p class="field-hint">Wajib diisi. Hanya menerima file gambar (JPG, JPEG, PNG, GIF, BMP, SVG, WEBP) maksimal 2048 KB (2 MB).</p>
                        @error('image')
                            <p class="field-error">{{ $message }}</p>
                        @enderror
                    </div>

                    <button type="submit" class="btn-submit">Simpan Program</button>
                </form>
            </section>

            <section>
                @if ($programs->count() > 0)
                    <div class="programs-grid">
                        @foreach ($programs as $program)
                            <article class="program-card">
                                @if ($program->image)
                                    <img
                                        src="{{ $program->image_url }}"
                                        alt="{{ $program->name }}"
                                        class="program-img">
                                @endif
                                <div class="program-body">
                                    <h3 class="program-name">{{ $program->name }}</h3>
                                    @if ($program->description)
                                        <p class="program-desc">{{ $program->description }}</p>
                                    @endif
                                    <div class="program-meta">
                                        <div><strong>DB Path:</strong> {{ $program->image }}</div>
                                        @if ($program->image_url)
                                            <div>
                                                <strong>URL Publik:</strong>
                                                <a href="{{ $program->image_url }}" target="_blank" rel="noopener noreferrer">
                                                    {{ $program->image_url }}
                                                </a>
                                            </div>
                                        @endif
                                    </div>
                                </div>
                            </article>
                        @endforeach
                    </div>
                @else
                    <div class="empty-state">
                        Belum ada data program yang tersimpan di database. Unggah gambar melalui form di samping untuk menampilkannya di sini.
                    </div>
                @endif
            </section>
        </div>
    </main>
</body>
</html>

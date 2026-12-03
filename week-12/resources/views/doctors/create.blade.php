<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Upload foto Before dan After penanganan pasien oleh dokter berdasarkan layanan spesifik.">
    <title>Upload Before &amp; After Pasien — Klinik Kecantikan</title>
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
            <a href="{{ route('web.doctors.index') }}" class="nav-link">Dokter</a>
            <a href="{{ route('web.doctors.create') }}" class="nav-link active">Upload Before &amp; After</a>
            <a href="{{ route('programs.index') }}" class="nav-link">Program</a>
        </nav>
        <a class="btn-login" href="{{ route('web.doctors.index') }}">Lihat Dokter</a>
    </header>

    <main>
        <section class="section">
            <div class="section-header">
                <h1 class="section-title">Upload Foto Before &amp; After Pasien</h1>
                <div class="section-underline"></div>
            </div>

            @if ($errors->any())
                <div class="alert-box alert-error" role="alert">
                    <strong>Upload gagal. Periksa kembali data Anda:</strong>
                    <ul>
                        @foreach ($errors->all() as $error)
                            <li>{{ $error }}</li>
                        @endforeach
                    </ul>
                </div>
            @endif

            <div class="doctor-form-single">
                <section class="doctor-form-card">
                    <h2 class="doctor-form-title">Dokumentasi Penanganan Pasien</h2>
                    <p class="doctor-form-desc">Pilih dokter, layanan spesifik yang diberikan, lalu unggah foto Before dan After pasien.</p>

                    <form action="{{ route('web.doctors.before-after.store') }}" method="POST" enctype="multipart/form-data">
                        @csrf

                        <div class="form-row-2">
                            <div class="form-field">
                                <label for="doctor_id">Dokter Penanggung Jawab</label>
                                <select id="doctor_id"
                                        name="doctor_id"
                                        class="form-input {{ $errors->has('doctor_id') ? 'is-invalid' : '' }}">
                                    <option value="">-- Pilih Dokter --</option>
                                    @foreach ($doctors as $doctor)
                                        <option value="{{ $doctor->id }}" {{ (string) old('doctor_id') === (string) $doctor->id ? 'selected' : '' }}>
                                            {{ $doctor->name }} ({{ $doctor->specialty }})
                                        </option>
                                    @endforeach
                                </select>
                                @error('doctor_id')
                                    <p class="form-error">{{ $message }}</p>
                                @enderror
                            </div>

                            <div class="form-field">
                                <label for="service_id">Layanan Spesifik</label>
                                <select id="service_id"
                                        name="service_id"
                                        class="form-input {{ $errors->has('service_id') ? 'is-invalid' : '' }}">
                                    <option value="">-- Pilih Layanan --</option>
                                    @foreach ($services as $service)
                                        <option value="{{ $service->id }}" {{ (string) old('service_id') === (string) $service->id ? 'selected' : '' }}>
                                            {{ $service->name }}
                                        </option>
                                    @endforeach
                                </select>
                                @error('service_id')
                                    <p class="form-error">{{ $message }}</p>
                                @enderror
                            </div>
                        </div>

                        <div class="form-field">
                            <label for="patient_name">Nama / Inisial Pasien (Opsional)</label>
                            <input type="text"
                                   id="patient_name"
                                   name="patient_name"
                                   value="{{ old('patient_name') }}"
                                   placeholder="Contoh: Ibu Rina / Pasien #01"
                                   class="form-input {{ $errors->has('patient_name') ? 'is-invalid' : '' }}">
                            @error('patient_name')
                                <p class="form-error">{{ $message }}</p>
                            @enderror
                        </div>

                        <div class="form-field">
                            <label for="notes">Catatan Penanganan (Opsional)</label>
                            <textarea id="notes"
                                      name="notes"
                                      rows="2"
                                      placeholder="Ringkasan tindakan atau hasil perawatan..."
                                      class="form-input {{ $errors->has('notes') ? 'is-invalid' : '' }}">{{ old('notes') }}</textarea>
                            @error('notes')
                                <p class="form-error">{{ $message }}</p>
                            @enderror
                        </div>

                        <div class="form-row-2">
                            <div class="form-field">
                                <label for="before_image">Foto Before (<code>before_image</code>)</label>
                                <input type="file"
                                       id="before_image"
                                       name="before_image"
                                       accept="image/*"
                                       data-preview-target="preview-before"
                                       class="form-input js-image-input {{ $errors->has('before_image') ? 'is-invalid' : '' }}">
                                <p class="form-hint">Gambar (JPG, PNG, WEBP, dll.), maks 2048 KB.</p>
                                @error('before_image')
                                    <p class="form-error">{{ $message }}</p>
                                @enderror
                                <div class="preview-wrap" id="preview-before">
                                    <img src="" alt="Preview foto Before" class="preview-img">
                                </div>
                            </div>

                            <div class="form-field">
                                <label for="after_image">Foto After (<code>after_image</code>)</label>
                                <input type="file"
                                       id="after_image"
                                       name="after_image"
                                       accept="image/*"
                                       data-preview-target="preview-after"
                                       class="form-input js-image-input {{ $errors->has('after_image') ? 'is-invalid' : '' }}">
                                <p class="form-hint">Gambar (JPG, PNG, WEBP, dll.), maks 2048 KB.</p>
                                @error('after_image')
                                    <p class="form-error">{{ $message }}</p>
                                @enderror
                                <div class="preview-wrap" id="preview-after">
                                    <img src="" alt="Preview foto After" class="preview-img">
                                </div>
                            </div>
                        </div>

                        <button type="submit" class="btn-daftar" style="width: 100%; text-align: center; margin-top: .5rem;">
                            Simpan Foto Before &amp; After
                        </button>
                    </form>
                </section>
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
    <script>
        document.querySelectorAll('.js-image-input').forEach((input) => {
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
    </script>
</body>
</html>

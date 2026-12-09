# Week 12 — Klinik Kecantikan (File Upload, Image Validation & Public Storage)

Project Laravel 11 berbasis `week-11` yang menambahkan fitur unggah gambar untuk tabel `programs`.

## Perubahan Utama Week 12
1. **Add Image Field**
   - `database/migrations/2026_01_01_000004_create_programs_table.php`: membuat tabel `programs` (`id`, `nama`, `deskripsi`, `timestamps`).
   - `database/migrations/2026_12_09_000001_add_image_to_programs_table.php`: menambahkan kolom `image` (`string()->nullable()`) melalui `Schema::table('programs', ...)`.
   - `app/Models/Program.php`: `$fillable = ['nama', 'deskripsi', 'image']` + accessor `image_url` dan `deleteImageFile()`.
2. **Build File Upload & Validasi (`required|image|max:2048`)**
   - Web: `GET /programs`, `POST /programs`, `DELETE /programs/{id}` di `App\Http\Controllers\ProgramController`.
   - API DTO: `GET /api/programs`, `POST /api/programs`, `GET /api/programs/{id}`, `DELETE /api/programs/{id}` lewat `ProgramRequest` & `ProgramResponseDTO`.
3. **Display Uploaded Image**
   - `resources/views/programs.blade.php`: formulir `multipart/form-data` dengan input `name="image"`, feedback error validasi, dan galeri `<img src="{{ asset('storage/' . $program->image) }}" alt="{{ $program->nama }}">`.

## Cara Menjalankan
```bash
cd week-12
php artisan storage:link
php artisan migrate
php artisan serve
```
Lalu buka `http://127.0.0.1:8000/programs`.

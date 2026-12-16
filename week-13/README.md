# Week 13 — Klinik Kecantikan (React SPA + Laravel REST API + CORS)

Arsitektur terpisah (lintas origin via CORS):
- `backend/`: Laravel 11 REST API + DTO + Public Storage (port `8000`, database `clinic_week10`, CORS `http://localhost:3000`).
- `frontend/`: React + TypeScript + Vite SPA (port `3000`, memanggil `http://localhost:8000/api/*` via Fetch API + CORS).

## Cara Menjalankan

1. **Pastikan MySQL aktif** (Laragon / MySQL port `3306`, database `clinic_week10`).
2. **Terminal 1 — Jalankan Backend Laravel (port 8000):**
   ```powershell
   cd week-13\backend
   php artisan serve --port=8000
   ```
3. **Terminal 2 — Jalankan Frontend React (port 3000):**
   ```powershell
   cd week-13\frontend
   npm install
   npm run dev
   ```
4. **Buka di browser:**
   - Beranda & REST API Tester: `http://localhost:3000`
   - Kelola Dokter & Layanan (CRUD): `http://localhost:3000/manage`
   - Program CRUD (`GET`, `POST`, `PUT`, `DELETE`) & Upload Gambar: `http://localhost:3000/programs`

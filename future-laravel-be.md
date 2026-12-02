# Future Backend Architecture & Transition Plan (Supabase → Laravel)

Dokumen ini menjadi acuan transisi backend **SIM Klinik Kecantikan — LuxeDerm** dari **Supabase** (yang dipakai sementara pada aplikasi Expo/React Native saat ini) ke **Laravel REST API** di masa depan, serta daftar modul SRS yang belum dibangun di backend.

Sumber acuan:
- [SRS_SIM_Klinik_Kecantikan (1).md](./SRS_SIM_Klinik_Kecantikan%20(1).md)
- [prd.md](./prd.md)
- [supabase/migrations/0001_init.sql](./supabase/migrations/0001_init.sql)
- [supabase/migrations/0002_demo5_api.sql](./supabase/migrations/0002_demo5_api.sql)

---

## 1. Status Arsitektur Saat Ini (Adapter Layer di Expo)

Seluruh screen di `src/app/` (`index.tsx`, `sign-in.tsx`, `profile.tsx`, `user/index.tsx`, `doctor/index.tsx`, `admin/index.tsx`) **sudah terisolasi dari SDK Supabase** dan hanya memanggil fungsi serta hook dari [src/utils/data.ts](./src/utils/data.ts):

- `useAuthSession()` — menggantikan `useSession()` milik Supabase; mengembalikan `{ userId, email } | null | undefined`.
- `signIn`, `signUp`, `signOut` — autentikasi dan pembacaan `role`.
- `loadProfile`, `saveProfile` — gabungan data `profiles` + `patient_details`.
- `loadCatalog`, `loadLandingContent` — katalog dokter, treatment, relasi, layanan unggulan, dan testimoni.
- `loadBookedSlots`, `loadUpcomingAppointment`, `createAppointment`, `cancelAppointment` — booking dan validasi bentrok slot.
- `loadAdminDashboard`, `updateAppointmentStatus` — statistik dan pengelolaan status booking admin.

### Strategi Swap ke Laravel (Tanpa Ubah UI)
Saat Laravel API sudah siap:
1. Pertahankan signature dan return type seluruh fungsi di `src/utils/data.ts`.
2. Ganti implementasi internal di `src/utils/data.ts` (atau pecah menjadi `src/services/supabaseAdapter.ts` dan `src/services/laravelAdapter.ts`) agar memanggil REST API Laravel dengan `fetch` dan token **Laravel Sanctum** yang disimpan di `AsyncStorage` (atau `expo-secure-store` untuk role `doctor`/`employee`/`admin`).
3. Tambahkan env var baru di `.env`, misalnya `EXPO_PUBLIC_API_URL_LARAVEL=https://api.luxederm.id/api`.

---

## 2. Parity API Laravel (Untuk Seluruh UI yang Sudah Ada Sekarang)

Endpoint berikut harus dibangun di Laravel lebih dulu agar semua layar Expo yang sudah ada langsung berjalan penuh melawan Laravel tanpa perubahan komponen UI.

### 2.1 Auth & Session (`FR-AUTH-01`, `FR-AUTH-02`)
| Fungsi Frontend | Method & Endpoint Laravel | Auth | Catatan Request / Response |
|---|---|---|---|
| `signUp` | `POST /api/auth/register` | Public | Body: `{ name, email, password }`. Buat `users` (`role = 'patient'`). Return `{ user, token }` atau `{ needs_confirmation: true }` jika verifikasi email aktif. |
| `signIn` | `POST /api/auth/login` | Public | Body: `{ email, password }`. Return `{ token, user: { id, email, role } }`. Gunakan Sanctum personal access token. |
| `signOut` | `POST /api/auth/logout` | `auth:sanctum` | Revoke token aktif (`$request->user()->currentAccessToken()->delete()`). |
| `useAuthSession` | `GET /api/auth/me` | `auth:sanctum` | Validasi token tersimpan saat app startup; return `{ id, email, role }`. |

### 2.2 Profile & Detail Medis Pasien (`FR-USR-01`)
| Fungsi Frontend | Method & Endpoint Laravel | Auth | Catatan Request / Response |
|---|---|---|---|
| `loadProfile` | `GET /api/profile` | `auth:sanctum` | Return `{ id, role, full_name, phone, dob, address, allergies: string[], medical_history, emergency_name, emergency_phone }`. |
| `saveProfile` | `PUT /api/profile` | `auth:sanctum` | Validasi `full_name` wajib, `dob` format `Y-m-d`. **Jangan izinkan field `role` diubah dari request ini.** Update `users` + `patient_details` dalam transaksi. |

### 2.3 Katalog & Landing Page (`FR-LP-01..05`)
| Fungsi Frontend | Method & Endpoint Laravel | Auth | Catatan Request / Response |
|---|---|---|---|
| `loadLandingContent` | `GET /api/landing-content` | Public | Return `{ services: [{ id, label, emoji }], testimonials: [{ id, name, service, initials, rating, text }] }` hanya yang `is_published = true`. |
| `loadCatalog` | `GET /api/catalog` | Public | Return `{ doctors: [{ slug, full_name, specialty, bio, avatar_url, treatment_slugs }], treatments: [{ slug, name, category, description, duration_min, price_idr }] }` hanya yang `is_active = true`. |

### 2.4 Booking & Slot (`FR-USR-02..06`, `NFR-06`)
| Fungsi Frontend | Method & Endpoint Laravel | Auth | Catatan Request / Response |
|---|---|---|---|
| `loadBookedSlots` | `GET /api/doctors/{slug}/booked-slots?date=YYYY-MM-DD` | Public | Return array jam terisi (atau timestamp ISO) untuk status `pending`/`confirmed` pada tanggal tersebut. **Jangan kembalikan data pasien.** |
| `loadUpcomingAppointment` | `GET /api/appointments/upcoming` | `auth:sanctum` | Ambil 1 appointment terdekat milik `$request->user()->id` dengan `status in ('pending','confirmed')` dan `starts_at >= now()`. |
| `createAppointment` | `POST /api/appointments` | `auth:sanctum` | Body: `{ doctor_slug, treatment_slug, starts_at }`. Hitung `ends_at = starts_at + duration_min` di server. Return **`409 Conflict`** jika slot bentrok. |
| `cancelAppointment` | `PATCH /api/appointments/{id}/cancel` | `auth:sanctum` | Policy memastikan hanya pemilik (`patient_id === auth.id`) atau admin/karyawan yang bisa cancel. |

### 2.5 Panel Admin Dasar
| Fungsi Frontend | Method & Endpoint Laravel | Auth | Catatan Request / Response |
|---|---|---|---|
| `loadAdminDashboard` | `GET /api/admin/dashboard` | `auth:sanctum`, `role:admin` | Return `{ bookings_count, clients_count, services_count, recent_appointments }`. |
| `updateAppointmentStatus` | `PATCH /api/admin/appointments/{id}/status` | `auth:sanctum`, `role:admin` | Body: `{ status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show' }`. Validasi transisi status via FormRequest/State Machine. |

---

## 3. Modul Backend Masa Depan (Belum Ada UI & Belum Dibangun di Supabase)

Modul-modul di bawah ini tercantum di [SRS](./SRS_SIM_Klinik_Kecantikan%20(1).md) dan [PRD](./prd.md), namun sengaja **tidak dibangun penuh di Supabase** karena lebih tepat diimplementasikan di Laravel:

### 3.1 Auth Lanjutan & Manajemen Akun Staf (`FR-AUTH-03..06`)
- **Reset password (`FR-AUTH-03`):** `POST /api/auth/forgot-password` & `POST /api/auth/reset-password` (atau deep link `clinic://reset-password`).
- **Pembuatan akun Dokter/Karyawan oleh Admin (`FR-AUTH-04`):** `POST /api/admin/staff` (menggantikan Edge Function `admin-users`). Tidak boleh ada self-register untuk role staf.
- **Audit trail login & idle session (`FR-AUTH-05`, `FR-AUTH-06`):** middleware/listener login mencatat `actor_id`, `role`, `ip`, `user_agent`; token expiry/refresh lebih ketat untuk role medis (`doctor`/`admin`).

### 3.2 Jadwal Praktik Dokter & Slot Real-Time (`FR-USR-03`, `FR-KRY-06`)
- Tabel `doctor_schedules` (`weekday`, `start_time`, `end_time`, `slot_min`) & `schedule_exceptions` (`off_date`, `reason`).
- Endpoint `GET /api/doctors/{slug}/available-slots?from=YYYY-MM-DD&to=YYYY-MM-DD` menggantikan grid `TIME_SLOTS` statis di client.

### 3.3 Operasional Karyawan: Kasir, Walk-In, Invoice, Stok (`FR-KRY-01..07`, `FR-USR-10`)
- Tabel: `employee_profiles`, `invoices`, `invoice_items`, `products`, `stock_movements`, `promos`.
- Endpoint:
  - `GET /api/staff/appointments` (daftar booking harian, approve/reject/reschedule, check-in `checked_in_at`)
  - `POST /api/staff/walk-in` (buat pasien walk-in + appointment dalam 1 transaksi)
  - `POST /api/staff/invoices` (hitung subtotal/diskon promo/DP, simpan item treatment + retail, potong `products.stock` & catat `stock_movements` secara atomik dalam `DB::transaction()`)
  - `GET /api/invoices/{id}/pdf` (generate PDF kuitansi dengan DomPDF/Snappy; pasien hanya boleh unduh miliknya sendiri)
  - `GET /api/staff/products?low_stock=1` & `POST /api/staff/stock-movements`

### 3.4 Modul Dokter & Rekam Medis Elektronik / RME (`FR-DOK-01..08`, `NFR-02`, `NFR-04`)
- Tabel: `medical_records`, `medical_record_revisions` (immutable/append-only), `photo_consents`, `medical_record_attachments`.
- Aturan wajib:
  - **Append-only (`FR-DOK-08`):** tidak ada endpoint `PUT`/`PATCH`/`DELETE` untuk `medical_record_revisions`; setiap edit membuat baris versi baru (`version = max + 1`).
  - **RBAC ketat (`NFR-02`):** Policy memastikan role `doctor` tidak bisa mengakses endpoint `invoices`/finansial, dan role `employee` tidak bisa membaca detail diagnosa/resep/foto RME.
  - **Storage privat (`FR-DOK-05`, `NFR-01`):** foto before/after diunggah ke disk privat (`storage/app/private/medical-records/...`), wajib terhubung ke `photo_consents` aktif, dan hanya diakses lewat signed temporary URL berdurasi singkat (`URL::temporarySignedRoute`).

### 3.5 Admin Penuh, Lokasi Klinik, Review, Notifikasi & Audit (`FR-ADM-01..08`, `FR-LP-06`, `FR-USR-08..09`)
- **Master data & CMS (`FR-ADM-01..02`, `FR-ADM-05`, `FR-ADM-08`):** CRUD `treatments`, `doctor_profiles`, `employee_profiles`, `promos`, dan `site_content` (testimoni, galeri before-after ber-consent `public_gallery`, artikel).
- **Dashboard & Export (`FR-ADM-03`, `FR-ADM-06`):** agregasi revenue harian/bulanan, treatment terpopuler, okupansi dokter, serta export Excel/PDF (`maatwebsite/excel` / DomPDF).
- **Lokasi Klinik (`FR-LP-06`):** tabel `clinics` + endpoint `GET /api/clinics/nearest?lat=...&lng=...` (menggantikan RPC `nearest_clinics`).
- **Review pasien (`FR-USR-09`):** tabel `reviews` (1 review per appointment `completed`, moderasi `is_published` oleh admin).
- **Reminder T-3 Jam (`FR-USR-08`):** tabel `push_tokens` + Laravel Scheduler (`php artisan schedule:run` setiap 5–15 menit) mengirim batch ke Expo Push API / email via Queue Worker dengan kolom dedupe `appointments.reminder_sent_at`.
- **Audit Log (`NFR-10`, `FR-ADM-07`):** tabel `audit_log` diisi otomatis oleh Model Observer / Event Listener pada perubahan `appointments`, `medical_record_revisions`, `invoices`, dan `users.role`.

---

## 4. Panduan Migrasi Schema & Logic (Supabase → Laravel)

| Konsep di Supabase (`0001_init.sql` & `0002_demo5_api.sql`) | Padanan di Laravel |
|---|---|
| `auth.users` + `public.profiles` + trigger `handle_new_user()` | Satu tabel `users` (punya `name`, `email`, `password`, `role`, `phone`, `dob`, `address`) + tabel relasi `patient_details`, `doctor_profiles`, `employee_profiles`. |
| RLS Policies (`profiles_select_self`, `appointments_select_patient`, dll.) | Laravel Middleware (`role:admin,employee`) + Eloquent Policies (`AppointmentPolicy`, `MedicalRecordPolicy`, `InvoicePolicy`) + scoped queries (`$user->appointments()`). |
| Trigger `protect_role_change()` | Jangan masukkan `role` ke `$fillable` pada endpoint profile user; ubah `role` hanya lewat Controller khusus Admin yang dilindungi Policy. |
| Trigger `set_updated_at()` | `timestamps()` bawaan Eloquent (`created_at`, `updated_at`). |
| RPC `list_doctors()` & `list_booked_slots()` | Controller publik yang memilih kolom aman (`Resource`/`select` eksplisit) tanpa mengembalikan data pribadi pasien. |

### Catatan Kritis: Anti Double-Booking (`NFR-06`) di MySQL vs PostgreSQL
Di Supabase (PostgreSQL), `0001_init.sql` mencegah double-booking dengan **partial unique index**:
```sql
create unique index appointments_no_double_booking
  on public.appointments (doctor_id, starts_at)
  where status in ('pending', 'confirmed');
```
Jika backend Laravel nanti memakai:
1. **PostgreSQL (disarankan):** pertahankan partial unique index yang sama di file migration Laravel menggunakan `DB::statement(...)`, lalu tangkap SQLSTATE `23505` dan kembalikan HTTP `409 Conflict`.
2. **MySQL / MariaDB:** MySQL **tidak mendukung** `WHERE` pada `UNIQUE INDEX`. Gunakan salah satu dari dua pendekatan berikut:
   - **Generated column unik** (paling kuat di level DB): tambah kolom `active_slot_lock` yang bernilai `CONCAT(doctor_id, '#', DATE_FORMAT(starts_at, '%Y-%m-%d %H:%i:%s'))` saat `status IN ('pending', 'confirmed')` dan `NULL` saat selain itu, lalu pasang `UNIQUE` index pada kolom tersebut (`NULL` di MySQL boleh berulang).
   - **Pessimistic locking** di dalam `DB::transaction()` (`->lockForUpdate()`) pada baris dokter/jadwal sebelum insert appointment.

---

## 5. Checklist Keputusan SRS §6 Sebelum Mulai Implementasi Laravel

Sebelum menulis migration & business logic Fase 3–5 di Laravel, kunci dulu 5 keputusan di [SRS §6](./SRS_SIM_Klinik_Kecantikan%20(1).md#L183-L190):
1. **Kebijakan cancel/reschedule:** batas jam minimal sebelum jadwal (mis. bebas sampai H-24, denda DP di H-24..H-3, tidak bisa cancel < H-3).
2. **Aturan DP:** apakah DP wajib untuk semua treatment atau hanya di atas nominal tertentu (dan dicatat sebagai `dp_amount_idr` di kasir offline).
3. **Consent foto before/after:** alur tanda tangan digital/checkbox consent terpisah antara arsip medis internal (`internal_record`) dan galeri publik (`public_gallery`).
4. **Struktur harga:** harga tetap per treatment atau perlu entitas paket bundling multi-sesi.
5. **Bahasa & mata uang:** standarisasi bahasa UI/pesan error API (Indonesia/Inggris) dan format harga (`price_idr` Rupiah, menggantikan placeholder USD di UI awal).

# 🏥 Week 10 — Klinik Kecantikan (RESTful API CRUD & PHP DTOs)

Project Laravel lengkap untuk tugas Praktikum Week 10 yang mengimplementasikan arsitektur **RESTful API CRUD** dengan pola **Request DTO** dan **Response DTO** di PHP.

---

## 🏗️ Arsitektur Alur DTO (Data Transfer Object)

```
[Client / HTTP Request]
         │
         ▼
[DoctorRequest / Validation] (Form Request)
         │
         ▼
[DoctorRequestDTO] (Membungkus & me-map payload input menjadi strongly-typed object)
         │
         ▼
[DoctorController@store / update]
         │
         ▼
[Eloquent Model & MySQL Database] (Menyimpan / memperbarui record)
         │
         ▼
[DoctorResponseDTO] (Membungkus data dari Model menjadi format respon type-safe)
         │
         ▼
[ApiResponseDTO] (JSON Wrapper Standar: success, message, code, data)
         │
         ▼
[Client / HTTP Response JSON]
```

---

## 📂 Struktur File Week 10

1. **Konfigurasi Database**:
   * [`.env`](.env) — Koneksi MySQL ke database `clinic_week10`
   * [`.env.example`](.env.example)

2. **DTOs (Data Transfer Objects)** di `app/DTOs/`:
   * `Requests/DoctorRequestDTO.php` — Request DTO dokter
   * `Requests/ServiceRequestDTO.php` — Request DTO layanan
   * `Responses/ApiResponseDTO.php` — Format respons API terstandarisasi
   * `Responses/DoctorResponseDTO.php` — Response DTO dokter
   * `Responses/ServiceResponseDTO.php` — Response DTO layanan
   * `Responses/SlideResponseDTO.php` — Response DTO slide

3. **Form Requests & Validation** di `app/Http/Requests/`:
   * `DoctorRequest.php` — Validasi create & update dokter
   * `ServiceRequest.php` — Validasi create & update layanan

4. **RESTful API Controllers** di `app/Http/Controllers/Api/`:
   * `DoctorController.php` — CRUD Dokter lengkap (index, store, show, update, destroy)
   * `ServiceController.php` — CRUD Layanan lengkap (index, store, show, update, destroy)
   * `SlideController.php` — API Slide Hero (index, show)

5. **Web Controller** di `app/Http/Controllers/`:
   * `ClinicController.php` — Mengirim data ke View Blade melalui Response DTOs

6. **Routes** di `routes/`:
   * `api.php` — Route RESTful API (`/api/doctors`, `/api/services`, `/api/slides`)
   * `web.php` — Route Web (`/` dan `/clinic`)

7. **Database Migrations & Seeder**:
   * `database/migrations/` (Tabel `slides`, `doctors`, `services`)
   * `database/seeders/DatabaseSeeder.php` (Data awal klinik)

8. **View & Live API Tester**:
   * `resources/views/index.blade.php` — Landing page klinik + Interactive REST API Console

---

## 📡 Daftar Endpoint RESTful API

### 👨‍⚕️ Endpoints Dokter (`/api/doctors`)
| Method | Endpoint | Deskripsi | Request Body / DTO | Response DTO |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/api/doctors` | Ambil semua dokter | - | `DoctorResponseDTO[]` |
| **POST** | `/api/doctors` | Tambah dokter baru | `DoctorRequestDTO` (JSON) | `DoctorResponseDTO` |
| **GET** | `/api/doctors/{id}` | Ambil detail 1 dokter | - | `DoctorResponseDTO` |
| **PUT/PATCH**| `/api/doctors/{id}` | Update data dokter | `DoctorRequestDTO` (JSON) | `DoctorResponseDTO` |
| **DELETE** | `/api/doctors/{id}` | Hapus dokter | - | `ApiResponseDTO` |

### 💆‍♀️ Endpoints Layanan (`/api/services`)
| Method | Endpoint | Deskripsi | Request Body / DTO | Response DTO |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/api/services` | Ambil semua layanan | - | `ServiceResponseDTO[]` |
| **POST** | `/api/services` | Tambah layanan baru | `ServiceRequestDTO` (JSON) | `ServiceResponseDTO` |
| **GET** | `/api/services/{id}`| Ambil detail 1 layanan | - | `ServiceResponseDTO` |
| **PUT/PATCH**| `/api/services/{id}`| Update data layanan | `ServiceRequestDTO` (JSON) | `ServiceResponseDTO` |
| **DELETE** | `/api/services/{id}`| Hapus layanan | - | `ApiResponseDTO` |

---

## 💻 Contoh Perintah cURL untuk Menguji API

### 1. Tambah Dokter Baru (POST):
```bash
curl -X POST http://127.0.0.1:8000/api/doctors \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "Dr. Sarah Amalia",
    "specialty": "Sp. Dermatologi Estetik",
    "patients": "950+ Pasien",
    "status": "available"
  }'
```

### 2. Update Dokter (PUT):
```bash
curl -X PUT http://127.0.0.1:8000/api/doctors/1 \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "Dr. Cevin",
    "specialty": "Spesialis Kulit & Kelamin",
    "patients": "2.0k+ Pasien",
    "status": "available"
  }'
```

### 3. Hapus Dokter (DELETE):
```bash
curl -X DELETE http://127.0.0.1:8000/api/doctors/1 \
  -H "Accept: application/json"
```

---

## 🚀 Cara Menjalankan

### 1. Masuk ke folder `week-10` dan install dependencies:
```bash
cd c:\kumpulansmt5\Pratikum\Prak_Mob\Project\week5\clinic\week-10
composer install
```

### 2. Buat database di MySQL (XAMPP / Laragon):
Buka `phpMyAdmin` atau terminal MySQL:
```sql
CREATE DATABASE clinic_week10;
```

### 3. Jalankan Migrasi & Seeder:
```bash
php artisan migrate --seed
```

### 4. Jalankan Server:
```bash
php artisan serve
```

Buka browser di **`http://127.0.0.1:8000`** untuk melihat website klinik sekaligus mencoba **Live REST API Console** bawaan!

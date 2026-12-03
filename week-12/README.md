# 🏥 Week 10 — Klinik Kecantikan (JWT Authentication & RESTful API CRUD)

Project Laravel lengkap untuk tugas Praktikum Week 10 yang mengimplementasikan arsitektur **RESTful API CRUD** dengan pola **Request DTO**, **Response DTO**, dan **JWT (JSON Web Token) Authentication** berbasis database MySQL.

---

## 🔐 1. Endpoint Autentikasi JWT

### A. Endpoint Login (Mereturn JWT Token)
* **Method:** `POST`
* **URL:** `http://127.0.0.1:8000/api/auth/login`
* **Headers:**
  ```http
  Content-Type: application/json
  Accept: application/json
  ```
* **Request Body (JSON):**
  ```json
  {
    "email": "admin@klinik.com",
    "password": "password123"
  }
  ```
* **Response (AuthResponseDTO):**
  ```json
  {
    "success": true,
    "message": "Login berhasil! Token JWT berhasil diterbitkan.",
    "code": 200,
    "data": {
      "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "token_type": "Bearer",
      "expires_in": 3600,
      "user": {
        "id": 1,
        "name": "Administrator Klinik",
        "email": "admin@klinik.com",
        "role": "admin",
        "created_at": "2026-11-25T19:00:00+07:00"
      }
    }
  }
  ```

---

### B. Endpoint Testing Autentikasi JWT
* **Method:** `GET`
* **URL:** `http://127.0.0.1:8000/api/auth/me`
* **Headers (Wajib menyertakan Bearer Token dari hasil login):**
  ```http
  Accept: application/json
  Authorization: Bearer <access_token_dari_login>
  ```
* **Response (UserResponseDTO):**
  ```json
  {
    "success": true,
    "message": "Autentikasi JWT valid! Profil pengguna berhasil diambil dari database.",
    "code": 200,
    "data": {
      "id": 1,
      "name": "Administrator Klinik",
      "email": "admin@klinik.com",
      "role": "admin",
      "created_at": "2026-11-25T19:00:00+07:00"
    }
  }
  ```

> [!NOTE]
> Jika token JWT salah, kedaluwarsa, atau tidak disertakan pada header, endpoint ini akan otomatis mengembalikan respon **401 Unauthorized**:
> ```json
> {
>   "success": false,
>   "message": "Akses ditolak. Token JWT (Bearer Token) tidak ditemukan pada header Authorization.",
>   "code": 401
> }
> ```

---

## 👥 Data Akun Default untuk Login (Sudah Ada di Seeder Database)

| Email | Password | Role |
| :--- | :--- | :--- |
| `admin@klinik.com` | `password123` | Administrator |
| `dokter@klinik.com` | `password123` | Dokter |
| `pasien@klinik.com` | `password123` | Pasien / User |

---

## 📡 Daftar Lengkap Endpoint RESTful API Lainnya

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| **POST** | `/api/auth/login` | Login & terbitkan JWT token |
| **GET** | `/api/auth/me` | **Testing autentikasi JWT** (ambil profil pengguna) |
| **POST** | `/api/auth/logout` | Logout |
| **GET** | `/api/doctors` | Ambil semua dokter (via DoctorResponseDTO) |
| **POST** | `/api/doctors` | Tambah dokter baru (via DoctorRequestDTO) |
| **GET** | `/api/doctors/{id}` | Ambil detail 1 dokter |
| **PUT** | `/api/doctors/{id}` | Update data dokter |
| **DELETE** | `/api/doctors/{id}` | Hapus dokter |
| **GET** | `/api/services` | Ambil semua layanan (via ServiceResponseDTO) |
| **POST** | `/api/services` | Tambah layanan baru (via ServiceRequestDTO) |
| **GET** | `/api/services/{id}`| Ambil detail 1 layanan |
| **PUT** | `/api/services/{id}`| Update data layanan |
| **DELETE** | `/api/services/{id}`| Hapus layanan |

---

## 🚀 Cara Menjalankan

```bash
# 1. Masuk ke folder week-10 dan unduh vendor
cd c:\kumpulansmt5\Pratikum\Prak_Mob\Project\week5\clinic\week-10
composer install

# 2. Jalankan migrasi tabel (users, slides, doctors, services) & isi data seeder
php artisan migrate --seed

# 3. Jalankan server lokal
php artisan serve
```

Buka **`http://127.0.0.1:8000`** di browsermu — kamu bisa langsung klik tombol login JWT dan testing endpoint `/api/auth/me` secara live!

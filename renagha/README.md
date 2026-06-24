# Renagha Game Top-Up API

Backend Laravel untuk katalog game, nominal top-up, autentikasi token, pesanan, dan pengelolaan admin. Frontend React akan memakai API ini pada tahap berikutnya.

## Stack

- PHP 8.3+
- Laravel 13
- MySQL 8+
- Laravel Sanctum (Bearer token)

## Modul yang tersedia

1. Katalog game publik dan produk aktif.
2. Data field top-up per game: Player/User ID, Zone ID opsional, instruksi.
3. Pembuatan pesanan top-up oleh tamu atau pengguna terautentikasi.
4. Snapshot harga, produk, dan game pada setiap pesanan.
5. Login, register customer, logout, dan profil pengguna dengan Sanctum token.
6. Admin: CRUD game, CRUD produk, pencarian pesanan, dan transisi status pesanan.
7. Pembatasan request untuk autentikasi dan pesanan.
8. CORS untuk React Vite di port 5173.

## Prasyarat

Aktifkan ekstensi PHP berikut pada PHP yang menjalankan Laravel:

```text
pdo_mysql, mbstring, dom, xml, xmlwriter
```

Gunakan MySQL 8+ dan PHP 8.3+.

## Instalasi lokal

```bash
cp .env.example .env
composer install
php artisan key:generate
```

Buat database MySQL bernama `renagha`, lalu isi `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=renagha
DB_USERNAME=root
DB_PASSWORD=
```

Atur akun admin awal di `.env` sebelum seeding:

```env
ADMIN_NAME="Renagha Administrator"
ADMIN_EMAIL=admin@renagha.test
ADMIN_PASSWORD="GantiDenganPasswordKuat"
```

Jalankan:

```bash
php artisan config:clear
php artisan migrate:fresh --seed
php artisan serve
```

API tersedia di `http://localhost:8000/api`.

## Endpoint publik

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Daftar customer dan menerima token |
| POST | `/api/auth/login` | Login dan menerima token |
| GET | `/api/games` | Daftar game aktif beserta produk aktif |
| GET | `/api/games/{slug}` | Detail satu game |
| GET | `/api/games/{slug}/products` | Produk aktif untuk satu game |
| GET | `/api/products?game_id={id}` | Produk aktif |
| POST | `/api/orders` | Membuat pesanan top-up |
| GET | `/api/orders/{order_number}` | Melacak pesanan |

## Endpoint terautentikasi

Kirim header berikut untuk setiap endpoint privat:

```http
Authorization: Bearer <token>
Accept: application/json
```

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/auth/me` | Profil pengguna aktif |
| POST | `/api/auth/logout` | Menghapus token saat ini |

## Endpoint admin

Semua endpoint berikut memerlukan user dengan `role=admin`.

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/admin/games` | Semua game |
| POST | `/api/admin/games` | Tambah game |
| PATCH | `/api/admin/games/{slug}` | Ubah game |
| DELETE | `/api/admin/games/{slug}` | Hapus game tanpa produk/transaksi |
| GET | `/api/admin/products` | Semua produk |
| POST | `/api/admin/products` | Tambah produk |
| PATCH | `/api/admin/products/{id}` | Ubah produk |
| DELETE | `/api/admin/products/{id}` | Hapus produk tanpa transaksi |
| GET | `/api/admin/orders` | Daftar pesanan dan filter |
| GET | `/api/admin/orders/{order_number}` | Detail pesanan |
| PATCH | `/api/admin/orders/{order_number}/status` | Ubah status pesanan/pembayaran |

## Contoh order

```json
{
  "game_id": 1,
  "product_id": 1,
  "player_id": "12345678",
  "zone_id": "1234",
  "customer_name": "Tuan Muda",
  "customer_email": "customer@example.com",
  "customer_phone": "081234567890",
  "payment_method": "qris"
}
```

Pilihan `payment_method`: `qris`, `bank_transfer`, `ewallet`.

## Aturan status

- Order: `pending -> processing -> success`, atau `pending/processing -> failed/cancelled`.
- Payment: `unpaid -> paid -> refunded`, atau `unpaid -> expired`.
- Order hanya boleh menjadi `success` ketika payment berstatus `paid`.

## Pengujian

```bash
php artisan test
```

## Catatan payment gateway

Endpoint ini mengelola pesanan dan status internal. Integrasi QRIS, e-wallet, virtual account, dan webhook payment gateway belum dipasang karena provider pembayaran belum ditentukan. Jangan menandai pembayaran sebagai `paid` dari frontend; lakukan melalui endpoint admin atau webhook provider yang terverifikasi.

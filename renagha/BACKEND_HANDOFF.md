# Handoff Backend Renagha

## Hasil implementasi

- Laravel API game top-up lengkap.
- Katalog game dan produk dengan status aktif/nonaktif.
- Field input per game: Player/User ID, Zone ID opsional, instruksi.
- Order dengan nomor unik, snapshot produk/harga, status pesanan, dan status pembayaran.
- Register/login/logout/me melalui Laravel Sanctum Bearer token.
- Role `customer` dan `admin`; route admin dilindungi middleware `admin`.
- CRUD game/produk untuk admin.
- Filter dan pembaruan status order untuk admin.
- CORS untuk React Vite (`localhost:5173`).
- Seeder admin, game, dan produk contoh.
- Feature test untuk katalog, order, dan status admin.

## File penting

| Area | Lokasi |
|---|---|
| Routes | `routes/api.php` |
| Model | `app/Models/Game.php`, `Product.php`, `Order.php`, `User.php` |
| Controller API | `app/Http/Controllers/Api/` |
| Request validation | `app/Http/Requests/` |
| Resource JSON | `app/Http/Resources/` |
| Status transition | `app/Services/OrderStatusService.php` |
| Migration | `database/migrations/2026_06_24_*` |
| Seed data | `database/seeders/` |
| API contract | `docs/API.md` |

## Validasi yang sudah dilakukan

- Semua file PHP baru/diubah: lolos `php -l`.
- Laravel berhasil bootstrap dan mendaftarkan 22 route API.
- Test integrasi belum dapat dieksekusi di lingkungan kerja ini karena ekstensi PHP berikut tidak ada: `pdo_mysql`, `mbstring`, `dom`, `xml`, dan `xmlwriter`.

## Perintah pertama di komputer pengembangan

```bash
composer install
copy .env.example .env
php artisan key:generate
php artisan config:clear
php artisan migrate:fresh --seed
php artisan test
php artisan serve
```

Pada macOS/Linux gunakan `cp .env.example .env`.

## Data admin hasil seeding

Gunakan nilai `ADMIN_EMAIL` dan `ADMIN_PASSWORD` di `.env`. Ganti password default sebelum `php artisan migrate:fresh --seed`.

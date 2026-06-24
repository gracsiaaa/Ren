# Menjalankan Backend Lokal

1. Pastikan Apache/PHP dan MySQL pada Laragon aktif.
2. Sesuaikan `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, dan `DB_PORT` pada `.env`.
3. Jalankan:

```powershell
php artisan optimize:clear
php artisan storage:link
php artisan migrate:fresh --seed
php artisan test
php artisan serve
```

`storage:link` diperlukan hanya untuk gambar game yang diunggah dari dashboard admin. Gambar bawaan seeder berada di `public/images` dan tidak memerlukannya.

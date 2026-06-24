# Renagha API — Lokal

Base URL default: `http://127.0.0.1:8000/api`

## Publik

| Method | Endpoint | Kegunaan |
|---|---|---|
| GET | `/health` | Cek API aktif |
| GET | `/games` | Katalog game aktif, termasuk produk aktif |
| GET | `/games/{slug}` | Detail game dan nominal top up |
| POST | `/orders` | Buat pesanan top up / invoice manual |
| GET | `/orders/{order_number}` | Tracking invoice / status pesanan |

`POST /orders` menggunakan `payment_method`: `manual_transfer`, `manual_ewallet`, atau `cash`. Tidak ada endpoint payment gateway maupun QRIS otomatis.

## Admin Sanctum

Login melalui `POST /auth/login`, lalu kirim header:

```text
Authorization: Bearer TOKEN_ADMIN
Accept: application/json
```

| Method | Endpoint | Kegunaan |
|---|---|---|
| GET | `/admin/dashboard` | Ringkasan katalog dan transaksi |
| GET/POST | `/admin/games` | List dan tambah game |
| PATCH/DELETE | `/admin/games/{slug}` | Ubah/hapus game |
| GET/POST | `/admin/products` | List dan tambah produk |
| PATCH/DELETE | `/admin/products/{id}` | Ubah/hapus produk |
| GET | `/admin/orders` | List/filter pesanan |
| GET | `/admin/orders/{order_number}` | Detail pesanan |
| PATCH | `/admin/orders/{order_number}/status` | Ubah pembayaran/proses pesanan |
| DELETE | `/admin/orders/{order_number}` | Hapus pesanan lokal |

Untuk upload gambar game, kirim form `multipart/form-data` ke endpoint create/update game dengan field `image`.

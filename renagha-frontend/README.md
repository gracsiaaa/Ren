# Renagha Top Up — Frontend React

Frontend React untuk katalog game, proses top up manual, invoice, pelacakan pesanan, dan dashboard admin CRUD.

## Jalankan Lokal

```powershell
copy .env.example .env
npm install
npm run dev
```

Buka alamat yang dicetak Vite, umumnya `http://127.0.0.1:5173`.

Backend Laravel harus berjalan di `http://127.0.0.1:8000`. Bila alamatnya berbeda, ubah `VITE_API_URL` di `.env`.

## Fitur

- Katalog game langsung pada halaman awal, pencarian, game populer, dan halaman top up.
- Invoice biasa dan instruksi pembayaran manual. Tidak ada payment gateway atau QRIS otomatis.
- Tracking invoice/status pesanan.
- Login admin Sanctum.
- CRUD game, upload gambar, pilihan game populer, CRUD produk, dan kelola/delete pesanan.

## Informasi Pembayaran Demo

Ubah rekening/e-wallet demo pada `src/config/store.js`.

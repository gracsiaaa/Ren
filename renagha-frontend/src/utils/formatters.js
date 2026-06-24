export function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function formatDateTime(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function paymentLabel(value) {
  const labels = {
    manual_transfer: 'Transfer Bank Manual',
    manual_ewallet: 'E-Wallet Manual',
    cash: 'Bayar Tunai',
    qris: 'QRIS',
    bank_transfer: 'Transfer Bank',
    ewallet: 'E-Wallet',
  };
  return labels[value] || value || '-';
}

export function statusLabel(value) {
  const labels = {
    unpaid: 'Belum Dibayar',
    paid: 'Sudah Dibayar',
    expired: 'Kedaluwarsa',
    refunded: 'Dikembalikan',
    pending: 'Menunggu',
    processing: 'Diproses',
    success: 'Selesai',
    failed: 'Gagal',
    cancelled: 'Dibatalkan',
  };
  return labels[value] || value || '-';
}

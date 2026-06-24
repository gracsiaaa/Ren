export const storeConfig = {
  name: 'Renagha Top Up',
  shortName: 'Renagha',
  payment: {
    bankName: 'BCA',
    accountNumber: '1234567890',
    accountHolder: 'Renagha Top Up',
    ewalletName: 'DANA',
    ewalletNumber: '0812-3456-7890',
  },
};

export const paymentOptions = [
  {
    value: 'manual_transfer',
    title: 'Transfer Bank',
    description: 'Konfirmasi manual oleh admin',
  },
  {
    value: 'manual_ewallet',
    title: 'E-Wallet Manual',
    description: 'Transfer ke nomor e-wallet demo',
  },
  {
    value: 'cash',
    title: 'Bayar Tunai',
    description: 'Status dibantu admin secara manual',
  },
];

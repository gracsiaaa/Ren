import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { LoadingBlock, Notice } from '../components/Feedback';
import { storeConfig } from '../config/store';
import { formatDateTime, formatRupiah, paymentLabel } from '../utils/formatters';
import { StatusPill } from '../components/StatusPill';

export default function InvoicePage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function loadOrder() {
      try {
        setError('');
        const response = await api.getOrder(orderNumber, { signal: controller.signal });
        setOrder(response.data);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError(requestError.message || 'Invoice tidak ditemukan.');
      }
    }
    loadOrder();
    return () => controller.abort();
  }, [orderNumber]);

  if (error) return <Notice kind="error">{error} <Link to="/track">Cek pesanan</Link></Notice>;
  if (!order) return <LoadingBlock label="Memuat invoice..." />;

  const isCash = order.payment_method === 'cash';
  const isEwallet = order.payment_method === 'manual_ewallet';

  return (
    <section className="invoice-page">
      <div className="invoice-actions no-print">
        <Link className="back-link" to="/">← Kembali ke katalog</Link>
        <button type="button" className="outline-button" onClick={() => window.print()}>Cetak Invoice</button>
      </div>
      <article className="invoice-box">
        <div className="invoice-brand">
          <div><span className="invoice-mark">R</span><strong>{storeConfig.name}</strong></div>
          <p>INVOICE PESANAN</p>
        </div>
        <header className="invoice-header">
          <div>
            <p>Nomor Invoice</p>
            <h1>{order.order_number}</h1>
            <small>Dibuat {formatDateTime(order.created_at)}</small>
          </div>
          <div className="invoice-statuses">
            <StatusPill type="payment" value={order.payment_status} />
            <StatusPill type="order" value={order.order_status} />
          </div>
        </header>

        <div className="invoice-divider" />
        <div className="invoice-grid">
          <div><span>Game</span><strong>{order.game.name}</strong></div>
          <div><span>Item</span><strong>{order.product.nominal || order.product.name}</strong></div>
          <div><span>ID Akun</span><strong>{order.player.player_id}{order.player.zone_id ? ` (${order.player.zone_id})` : ''}</strong></div>
          <div><span>Metode</span><strong>{paymentLabel(order.payment_method)}</strong></div>
        </div>

        <div className="invoice-total"><span>Total Pembayaran</span><strong>{formatRupiah(order.amount)}</strong></div>

        {order.payment_status === 'unpaid' && (
          <section className="manual-payment-box">
            <h2>Instruksi Pembayaran Manual</h2>
            {isCash ? (
              <p>Pilih pembayaran tunai. Hubungi admin untuk konfirmasi pembayaran dan proses pesanan.</p>
            ) : isEwallet ? (
              <p>Transfer ke {storeConfig.payment.ewalletName} <strong>{storeConfig.payment.ewalletNumber}</strong> atas nama <strong>{storeConfig.payment.accountHolder}</strong>.</p>
            ) : (
              <p>Transfer ke {storeConfig.payment.bankName} <strong>{storeConfig.payment.accountNumber}</strong> atas nama <strong>{storeConfig.payment.accountHolder}</strong>.</p>
            )}
            <p className="manual-payment-box__note">Setelah pembayaran, simpan nomor invoice ini. Admin akan mengubah status pembayaran secara manual.</p>
          </section>
        )}

        <div className="invoice-footer">
          <p>Invoice ini dibuat oleh sistem lokal {storeConfig.name}.</p>
          <Link className="submit-button no-print" to={`/track/${order.order_number}`}>Cek Status Pesanan</Link>
        </div>
      </article>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { Notice } from '../components/Feedback';
import { formatDateTime, formatRupiah, paymentLabel } from '../utils/formatters';
import { StatusPill } from '../components/StatusPill';

export default function TrackOrderPage() {
  const { orderNumber: routeOrderNumber } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(routeOrderNumber || '');
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(routeOrderNumber));
  const [error, setError] = useState('');

  async function fetchOrder(number) {
    if (!number) return;
    setIsLoading(true);
    setError('');
    setOrder(null);
    try {
      const response = await api.getOrder(number.trim().toUpperCase());
      setOrder(response.data);
    } catch (requestError) {
      setError(requestError.message || 'Pesanan tidak ditemukan.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (routeOrderNumber) fetchOrder(routeOrderNumber);
  }, [routeOrderNumber]);

  function submit(event) {
    event.preventDefault();
    const number = input.trim().toUpperCase();
    if (!number) {
      setError('Masukkan nomor invoice terlebih dahulu.');
      return;
    }
    navigate(`/track/${number}`);
  }

  return (
    <section className="tracking-page narrow-page">
      <div className="tracking-heading">
        <p className="eyebrow">CEK PESANAN</p>
        <h1>Status Top Up</h1>
        <p>Masukkan nomor invoice yang diberikan setelah pesanan dibuat.</p>
      </div>
      <form className="track-form" onSubmit={submit}>
        <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Contoh: TOP-20260624-ABCDEFGH" />
        <button className="submit-button" type="submit">Cek Pesanan</button>
      </form>
      {error && <Notice kind="error">{error}</Notice>}
      {isLoading && <div className="loading-block">Memuat status pesanan...</div>}
      {order && (
        <article className="order-detail">
          <header className="order-detail__header">
            <div>
              <p className="eyebrow">INVOICE</p>
              <h2>{order.order_number}</h2>
              <p>{formatDateTime(order.created_at)}</p>
            </div>
            <div className="status-stack"><StatusPill type="payment" value={order.payment_status} /><StatusPill type="order" value={order.order_status} /></div>
          </header>
          <div className="detail-grid">
            <div className="detail-card"><span>Game</span><strong>{order.game.name}</strong></div>
            <div className="detail-card"><span>Nominal</span><strong>{order.product.nominal || order.product.name}</strong></div>
            <div className="detail-card"><span>ID Akun</span><strong>{order.player.player_id}{order.player.zone_id ? ` (${order.player.zone_id})` : ''}</strong></div>
            <div className="detail-card"><span>Metode Pembayaran</span><strong>{paymentLabel(order.payment_method)}</strong></div>
            <div className="detail-card"><span>Total</span><strong>{formatRupiah(order.amount)}</strong></div>
            <div className="detail-card"><span>Terakhir diperbarui</span><strong>{formatDateTime(order.updated_at)}</strong></div>
          </div>
          {order.failure_reason && <div className="notice notice--error">Alasan: {order.failure_reason}</div>}
          <Link className="outline-button" to={`/invoice/${order.order_number}`}>Buka Invoice</Link>
        </article>
      )}
    </section>
  );
}

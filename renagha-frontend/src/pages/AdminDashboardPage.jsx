import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { LoadingBlock, Notice } from '../components/Feedback';
import { useAuth } from '../contexts/AuthContext';
import { formatDateTime, formatRupiah } from '../utils/formatters';
import { StatusPill } from '../components/StatusPill';

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.getAdminDashboard(token)
      .then((response) => { if (active) setDashboard(response.data); })
      .catch((requestError) => { if (active) setError(requestError.message || 'Dashboard tidak dapat dimuat.'); });
    return () => { active = false; };
  }, [token]);

  if (error) return <Notice kind="error">{error}</Notice>;
  if (!dashboard) return <LoadingBlock label="Memuat ringkasan admin..." />;
  const summary = dashboard.summary;

  return (
    <section className="admin-page">
      <header className="admin-page__heading"><div><p className="eyebrow">DASHBOARD</p><h1>Ringkasan Toko</h1><p>Pantau katalog dan pesanan top up manual.</p></div><Link className="outline-button" to="/">Lihat Katalog</Link></header>
      <div className="metric-grid">
        <article className="metric-card"><span>Game Aktif</span><strong>{summary.active_games}</strong><small>{summary.games} total game</small></article>
        <article className="metric-card"><span>Produk Aktif</span><strong>{summary.active_products}</strong><small>{summary.products} total produk</small></article>
        <article className="metric-card"><span>Menunggu Pembayaran</span><strong>{summary.unpaid_orders}</strong><small>perlu verifikasi manual</small></article>
        <article className="metric-card"><span>Nilai Pesanan Dibayar</span><strong>{formatRupiah(summary.paid_revenue)}</strong><small>{summary.processing_orders} sedang diproses</small></article>
      </div>
      <section className="admin-card">
        <header className="card-heading"><div><h2>Pesanan Terbaru</h2><p>5 transaksi terakhir yang masuk.</p></div><Link to="/admin/orders">Kelola Pesanan →</Link></header>
        <div className="table-wrap">
          <table className="admin-table"><thead><tr><th>Invoice</th><th>Game & Akun</th><th>Nilai</th><th>Status</th><th>Waktu</th></tr></thead>
            <tbody>{dashboard.recent_orders.length === 0 ? <tr><td colSpan="5" className="table-empty">Belum ada pesanan.</td></tr> : dashboard.recent_orders.map((order) => <tr key={order.order_number}><td><strong>{order.order_number}</strong></td><td>{order.game.name}<small>{order.player.player_id}{order.player.zone_id ? ` (${order.player.zone_id})` : ''}</small></td><td>{formatRupiah(order.amount)}</td><td><div className="status-stack"><StatusPill type="payment" value={order.payment_status} /><StatusPill type="order" value={order.order_status} /></div></td><td>{formatDateTime(order.created_at)}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
    </section>
  );
}

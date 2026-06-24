import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { EmptyState, LoadingBlock, Notice } from '../components/Feedback';
import Modal from '../components/Modal';
import { useAuth } from '../contexts/AuthContext';
import { formatDateTime, formatRupiah, paymentLabel } from '../utils/formatters';
import { StatusPill } from '../components/StatusPill';

const initialFilters = { search: '', payment_status: '', order_status: '', page: 1 };

function editorFromOrder(order) {
  return {
    payment_status: order.payment_status,
    order_status: order.order_status,
    payment_reference: order.payment_reference || '',
    failure_reason: order.failure_reason || '',
  };
}

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const [filters, setFilters] = useState(initialFilters);
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [changes, setChanges] = useState({});
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isSaving, setIsSaving] = useState('');

  async function loadOrders(nextFilters = filters) {
    setIsLoading(true); setError('');
    try {
      const response = await api.getAdminOrders({ ...nextFilters, per_page: 15 }, token);
      setOrders(response.data || []); setMeta(response.meta || null);
      setChanges(Object.fromEntries((response.data || []).map((order) => [order.order_number, editorFromOrder(order)])));
    } catch (requestError) { setError(requestError.message || 'Pesanan tidak dapat dimuat.'); }
    finally { setIsLoading(false); }
  }

  useEffect(() => { loadOrders(); }, [token]);

  function setFilter(key, value) { setFilters((current) => ({ ...current, [key]: value, page: 1 })); }
  function applyFilters(event) { event.preventDefault(); loadOrders({ ...filters, page: 1 }); }
  function setChange(orderNumber, key, value) { setChanges((current) => ({ ...current, [orderNumber]: { ...current[orderNumber], [key]: value } })); }

  async function saveOrder(order) {
    const payload = changes[order.order_number] || editorFromOrder(order);
    setIsSaving(order.order_number); setError(''); setNotice('');
    try {
      const response = await api.updateOrderStatus(order.order_number, payload, token);
      setNotice(response.message || 'Status pesanan berhasil diperbarui.');
      await loadOrders();
      if (selectedOrder?.order_number === order.order_number) setSelectedOrder(response.data);
    } catch (requestError) { setError(requestError.message || 'Status pesanan gagal diubah.'); }
    finally { setIsSaving(''); }
  }

  async function remove(order) {
    if (!window.confirm(`Hapus pesanan ${order.order_number}? Data transaksi akan hilang dari database lokal.`)) return;
    try {
      const response = await api.deleteOrder(order.order_number, token);
      setNotice(response.message || 'Pesanan berhasil dihapus.'); await loadOrders();
      if (selectedOrder?.order_number === order.order_number) setSelectedOrder(null);
    } catch (requestError) { setError(requestError.message || 'Pesanan tidak dapat dihapus.'); }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__heading"><div><p className="eyebrow">TRANSAKSI</p><h1>Kelola Pesanan</h1><p>Verifikasi pembayaran manual lalu proses top up pelanggan.</p></div></header>
      {notice && <Notice kind="success">{notice}</Notice>}{error && <Notice kind="error">{error}</Notice>}
      <section className="admin-card">
        <form className="filter-bar" onSubmit={applyFilters}>
          <label className="input-field"><span>Cari invoice, ID akun, nama, email, atau WhatsApp</span><input value={filters.search} onChange={(event) => setFilter('search', event.target.value)} placeholder="Kata kunci..." /></label>
          <label className="input-field"><span>Status Pembayaran</span><select value={filters.payment_status} onChange={(event) => setFilter('payment_status', event.target.value)}><option value="">Semua</option><option value="unpaid">Belum Dibayar</option><option value="paid">Sudah Dibayar</option><option value="expired">Kedaluwarsa</option><option value="refunded">Dikembalikan</option></select></label>
          <label className="input-field"><span>Status Pesanan</span><select value={filters.order_status} onChange={(event) => setFilter('order_status', event.target.value)}><option value="">Semua</option><option value="pending">Menunggu</option><option value="processing">Diproses</option><option value="success">Selesai</option><option value="failed">Gagal</option><option value="cancelled">Dibatalkan</option></select></label>
          <button className="small-button" type="submit">Terapkan</button>
        </form>
        {isLoading ? <LoadingBlock label="Memuat pesanan..." /> : orders.length === 0 ? <EmptyState title="Tidak ada pesanan" description="Pesanan yang cocok dengan filter akan tampil di sini." /> : <div className="table-wrap"><table className="admin-table admin-table--orders"><thead><tr><th>Invoice</th><th>Pelanggan / Akun</th><th>Item</th><th>Nilai</th><th>Status</th><th>Ubah Status</th><th>Aksi</th></tr></thead><tbody>{orders.map((order) => {
          const editor = changes[order.order_number] || editorFromOrder(order);
          return <tr key={order.order_number}><td><strong>{order.order_number}</strong><small>{formatDateTime(order.created_at)}</small></td><td><strong>{order.customer?.name || '-'}</strong><small>{order.game.name}<br />ID: {order.player.player_id}{order.player.zone_id ? ` (${order.player.zone_id})` : ''}<br />{order.customer?.phone || order.customer?.email || '-'}</small></td><td><strong>{order.product.nominal || order.product.name}</strong><small>{paymentLabel(order.payment_method)}</small></td><td>{formatRupiah(order.amount)}</td><td><div className="status-stack"><StatusPill type="payment" value={order.payment_status} /><StatusPill type="order" value={order.order_status} /></div></td><td><div className="order-editor"><select value={editor.payment_status} onChange={(event) => setChange(order.order_number, 'payment_status', event.target.value)}><option value="unpaid">Belum Dibayar</option><option value="paid">Sudah Dibayar</option><option value="expired">Kedaluwarsa</option><option value="refunded">Dikembalikan</option></select><select value={editor.order_status} onChange={(event) => setChange(order.order_number, 'order_status', event.target.value)}><option value="pending">Menunggu</option><option value="processing">Diproses</option><option value="success">Selesai</option><option value="failed">Gagal</option><option value="cancelled">Dibatalkan</option></select><input value={editor.payment_reference} onChange={(event) => setChange(order.order_number, 'payment_reference', event.target.value)} placeholder="Referensi pembayaran" /><button className="small-button" disabled={isSaving === order.order_number} onClick={() => saveOrder(order)}>{isSaving === order.order_number ? '...' : 'Simpan'}</button></div></td><td><div className="admin-row-actions"><button className="small-button" onClick={() => setSelectedOrder(order)}>Detail</button><Link className="small-button" to={`/invoice/${order.order_number}`} target="_blank">Invoice</Link><button className="small-button small-button--danger" onClick={() => remove(order)}>Hapus</button></div></td></tr>;
        })}</tbody></table></div>}
        {meta && meta.last_page > 1 && <div className="pagination"><button className="small-button" disabled={meta.current_page === 1} onClick={() => { const next = { ...filters, page: meta.current_page - 1 }; setFilters(next); loadOrders(next); }}>← Sebelumnya</button><span>Halaman {meta.current_page} dari {meta.last_page} · {meta.total} pesanan</span><button className="small-button" disabled={meta.current_page === meta.last_page} onClick={() => { const next = { ...filters, page: meta.current_page + 1 }; setFilters(next); loadOrders(next); }}>Berikutnya →</button></div>}
      </section>
      {selectedOrder && <Modal title={`Detail ${selectedOrder.order_number}`} onClose={() => setSelectedOrder(null)}><div className="order-detail-modal"><div><span>Pelanggan</span><strong>{selectedOrder.customer?.name || '-'}</strong><small>{selectedOrder.customer?.email || '-'} · {selectedOrder.customer?.phone || '-'}</small></div><div><span>Game / Produk</span><strong>{selectedOrder.game.name}</strong><small>{selectedOrder.product.nominal || selectedOrder.product.name}</small></div><div><span>ID Akun</span><strong>{selectedOrder.player.player_id}{selectedOrder.player.zone_id ? ` (${selectedOrder.player.zone_id})` : ''}</strong></div><div><span>Nominal</span><strong>{formatRupiah(selectedOrder.amount)}</strong></div><div><span>Status</span><div className="status-stack"><StatusPill type="payment" value={selectedOrder.payment_status} /><StatusPill type="order" value={selectedOrder.order_status} /></div></div><div><span>Referensi Pembayaran</span><strong>{selectedOrder.payment_reference || '-'}</strong></div><div><span>Dibuat</span><strong>{formatDateTime(selectedOrder.created_at)}</strong></div></div></Modal>}
    </section>
  );
}

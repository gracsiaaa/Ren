import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { LoadingBlock, Notice, ValidationErrors } from '../components/Feedback';
import { paymentOptions } from '../config/store';
import { formatRupiah } from '../utils/formatters';

const initialForm = {
  player_id: '',
  zone_id: '',
  customer_name: '',
  customer_email: '',
  customer_phone: '',
  payment_method: 'manual_transfer',
};

export default function TopUpPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [game, setGame] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const controller = new AbortController();

    async function loadGame() {
      try {
        setIsLoading(true);
        setError('');
        const response = await api.getGame(slug, { signal: controller.signal });
        setGame(response.data);
        setForm(initialForm);
        setSelectedProductId('');
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Game tidak dapat dimuat.');
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadGame();

    return () => controller.abort();
  }, [slug]);

  const selectedProduct = useMemo(() => {
    return game?.products?.find((product) => String(product.id) === String(selectedProductId));
  }, [game, selectedProductId]);

  const fields = game?.top_up_fields || {};

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submitOrder(event) {
    event.preventDefault();

    if (!selectedProductId) {
      setError('Pilih nominal top up terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setFieldErrors({});

    try {
      const response = await api.createOrder({
        game_id: game.id,
        product_id: Number(selectedProductId),
        ...form,
      });

      navigate(`/invoice/${response.data.order_number}`);
    } catch (requestError) {
      setError(requestError.message || 'Pesanan gagal dibuat.');
      setFieldErrors(requestError.errors || {});
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <LoadingBlock label="Membuka halaman top up..." />;

  if (error && !game) {
    return (
      <Notice kind="error">
        {error} <Link to="/">Kembali ke katalog</Link>
      </Notice>
    );
  }

  if (!game) return null;

  return (
    <section className="topup-board">
      <div className="topup-board__header">
        <Link className="back-link" to="/">← Kembali ke katalog</Link>

        <div className="topup-identity">
          <div className="topup-identity__image">
            {game.image_url ? (
              <img src={api.asset(game.image_url)} alt={game.name} />
            ) : (
              <span>{game.name.slice(0, 1)}</span>
            )}
          </div>

          <div>
            <p className="page-kicker">Top Up Board</p>
            <h1>{game.name}</h1>
            <p>{game.publisher || 'Top up game lokal'}</p>
          </div>
        </div>
      </div>

      <form className="topup-board__grid" onSubmit={submitOrder}>
        <section className="product-dock">
          <div className="panel-heading">
            <p className="page-kicker">Nominal</p>
            <h2>Pilih paket</h2>
          </div>

          <div className="product-stack">
            {(game.products || []).map((product) => (
              <label className="product-ticket" key={product.id}>
                <input
                  type="radio"
                  name="product"
                  value={product.id}
                  checked={String(selectedProductId) === String(product.id)}
                  onChange={() => setSelectedProductId(String(product.id))}
                />
                <span>
                  <strong>{product.nominal || product.name}</strong>
                  <small>{product.sku || 'Produk top up'}</small>
                </span>
                <b>{formatRupiah(product.price)}</b>
              </label>
            ))}
          </div>
        </section>

        <section className="form-dock">
          <ValidationErrors errors={fieldErrors} />
          {error && <Notice kind="error">{error}</Notice>}

          <div className="panel-heading">
            <p className="page-kicker">Data Pesanan</p>
            <h2>Isi tujuan top up</h2>
          </div>

          <div className="dock-form">
            <label className="input-field">
              <span>{fields.player_id_label || 'User ID'} <b>*</b></span>
              <input
                name="player_id"
                value={form.player_id}
                onChange={updateForm}
                placeholder={`Masukkan ${fields.player_id_label || 'User ID'}`}
                required
              />
            </label>

            {fields.requires_zone_id && (
              <label className="input-field">
                <span>{fields.zone_id_label || 'Zone ID'} <b>*</b></span>
                <input
                  name="zone_id"
                  value={form.zone_id}
                  onChange={updateForm}
                  placeholder={fields.zone_id_label || 'Zone ID'}
                  required
                />
              </label>
            )}

            <label className="input-field">
              <span>Nama Pembeli <b>*</b></span>
              <input
                name="customer_name"
                value={form.customer_name}
                onChange={updateForm}
                placeholder="Nama pada invoice"
                required
              />
            </label>

            <label className="input-field">
              <span>Nomor WhatsApp <b>*</b></span>
              <input
                name="customer_phone"
                value={form.customer_phone}
                onChange={updateForm}
                placeholder="081234567890"
                required
              />
            </label>

            <label className="input-field input-field--full">
              <span>Email <small>Opsional</small></span>
              <input
                name="customer_email"
                type="email"
                value={form.customer_email}
                onChange={updateForm}
                placeholder="email@contoh.com"
              />
            </label>
          </div>

          <div className="payment-dock">
            <span>Metode pembayaran manual</span>
            <div>
              {paymentOptions.map((option) => (
                <label key={option.value} className="payment-chip">
                  <input
                    type="radio"
                    name="payment_method"
                    value={option.value}
                    checked={form.payment_method === option.value}
                    onChange={updateForm}
                  />
                  <span>
                    <strong>{option.title}</strong>
                    <small>{option.description}</small>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </section>

        <aside className="summary-dock">
          <div className="summary-card">
            <p className="page-kicker">Ringkasan</p>

            <div className="summary-line">
              <span>Game</span>
              <strong>{game.name}</strong>
            </div>

            <div className="summary-line">
              <span>Akun</span>
              <strong>
                {form.player_id ? `${form.player_id}${form.zone_id ? ` / ${form.zone_id}` : ''}` : '-'}
              </strong>
            </div>

            <div className="summary-line">
              <span>Paket</span>
              <strong>{selectedProduct ? selectedProduct.nominal || selectedProduct.name : '-'}</strong>
            </div>

            <div className="summary-total">
              <span>Total</span>
              <strong>{selectedProduct ? formatRupiah(selectedProduct.price) : '-'}</strong>
            </div>

            <button className="primary-button summary-button" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Membuat invoice...' : 'Buat Invoice'}
            </button>
          </div>

          {game.instructions && (
            <div className="game-note">
              <strong>Catatan</strong>
              <p>{game.instructions}</p>
            </div>
          )}
        </aside>
      </form>
    </section>
  );
}
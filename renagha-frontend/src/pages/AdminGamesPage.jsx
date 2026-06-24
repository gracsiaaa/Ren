import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { EmptyState, LoadingBlock, Notice, ValidationErrors } from '../components/Feedback';
import Modal from '../components/Modal';
import { useAuth } from '../contexts/AuthContext';
import { formatRupiah } from '../utils/formatters';

const freshGame = {
  name: '',
  slug: '',
  publisher: '',
  image_url: '',
  image: null,
  user_id_label: 'User ID',
  zone_id_label: 'Zone ID',
  requires_zone_id: false,
  instructions: '',
  is_active: true,
  is_popular: false,
  remove_image: false,
};

const freshProduct = {
  game_id: '',
  sku: '',
  name: '',
  nominal: '',
  price: '',
  is_active: true,
};

function GameForm({ value, onChange, onSubmit, isSaving, errors }) {
  const field = (name) => ({
    value: value[name] ?? '',
    onChange: (event) => onChange({ ...value, [name]: event.target.value }),
  });

  return (
    <form className="admin-form" onSubmit={onSubmit}>
      <ValidationErrors errors={errors} />
      <div className="form-two-columns">
        <label className="input-field"><span>Nama Game <b>*</b></span><input required placeholder="Mobile Legends" {...field('name')} /></label>
        <label className="input-field"><span>Slug URL</span><input placeholder="mobile-legends" {...field('slug')} /><small>Kosongkan untuk slug otomatis.</small></label>
        <label className="input-field"><span>Publisher</span><input placeholder="MOONTON" {...field('publisher')} /></label>
        <label className="input-field"><span>Label ID Akun</span><input placeholder="User ID" {...field('user_id_label')} /></label>
      </div>
      <label className="check-field"><input type="checkbox" checked={Boolean(value.requires_zone_id)} onChange={(event) => onChange({ ...value, requires_zone_id: event.target.checked })} /><span>Butuh Zone/Server ID</span></label>
      {value.requires_zone_id && <label className="input-field"><span>Label Zone/Server ID</span><input placeholder="Zone ID" {...field('zone_id_label')} /></label>}
      <label className="input-field"><span>Petunjuk Top Up</span><textarea rows="3" placeholder="Petunjuk singkat untuk pembeli" {...field('instructions')} /></label>
      <div className="form-two-columns">
        <label className="input-field"><span>URL Gambar</span><input placeholder="/images/ml.jpeg atau https://..." {...field('image_url')} /></label>
        <label className="input-field"><span>Upload Gambar</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => onChange({ ...value, image: event.target.files?.[0] || null })} /></label>
      </div>
      <div className="check-row">
        <label className="check-field"><input type="checkbox" checked={Boolean(value.is_active)} onChange={(event) => onChange({ ...value, is_active: event.target.checked })} /><span>Aktif</span></label>
        <label className="check-field"><input type="checkbox" checked={Boolean(value.is_popular)} onChange={(event) => onChange({ ...value, is_popular: event.target.checked })} /><span>Populer</span></label>
        <label className="check-field"><input type="checkbox" checked={Boolean(value.remove_image)} onChange={(event) => onChange({ ...value, remove_image: event.target.checked })} /><span>Hapus gambar</span></label>
      </div>
      <button className="submit-button" disabled={isSaving}>{isSaving ? 'Menyimpan...' : 'Simpan Game'}</button>
    </form>
  );
}

function ProductForm({ value, onChange, onSubmit, isSaving, errors }) {
  const field = (name) => ({
    value: value[name] ?? '',
    onChange: (event) => onChange({ ...value, [name]: event.target.value }),
  });

  return (
    <form className="admin-form" onSubmit={onSubmit}>
      <ValidationErrors errors={errors} />
      <div className="form-two-columns">
        <label className="input-field"><span>Nama Produk <b>*</b></span><input required placeholder="86 Diamonds" {...field('name')} /></label>
        <label className="input-field"><span>Nominal</span><input placeholder="86 Diamonds" {...field('nominal')} /></label>
        <label className="input-field"><span>SKU</span><input placeholder="ML-86" {...field('sku')} /><small>Kosongkan untuk SKU otomatis.</small></label>
        <label className="input-field"><span>Harga <b>*</b></span><input type="number" min="1" required placeholder="20000" {...field('price')} /></label>
      </div>
      <label className="check-field"><input type="checkbox" checked={Boolean(value.is_active)} onChange={(event) => onChange({ ...value, is_active: event.target.checked })} /><span>Produk aktif</span></label>
      <button className="submit-button" disabled={isSaving}>{isSaving ? 'Menyimpan...' : 'Simpan Produk'}</button>
    </form>
  );
}

export default function AdminGamesPage() {
  const { token } = useAuth();
  const [games, setGames] = useState([]);
  const [expandedGameId, setExpandedGameId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [gameErrors, setGameErrors] = useState({});
  const [productErrors, setProductErrors] = useState({});
  const [gameForm, setGameForm] = useState(null);
  const [productForm, setProductForm] = useState(null);
  const [isSavingGame, setIsSavingGame] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  async function loadGames() {
    setIsLoading(true);
    try {
      const response = await api.getAdminGames(token);
      const list = response.data || [];
      setGames(list);
      if (!expandedGameId && list[0]?.id) setExpandedGameId(String(list[0].id));
    } catch (requestError) {
      setError(requestError.message || 'Data game tidak dapat dimuat.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { loadGames(); }, [token]);

  const gameFormTitle = useMemo(() => gameForm?.id ? `Edit ${gameForm.name}` : 'Tambah Game', [gameForm]);
  const productFormTitle = useMemo(() => productForm?.id ? `Edit ${productForm.name}` : 'Tambah Produk', [productForm]);

  function resetMessages() {
    setNotice('');
    setError('');
    setGameErrors({});
    setProductErrors({});
  }

  function openCreateGame() {
    resetMessages();
    setGameForm({ ...freshGame });
  }

  function openEditGame(game) {
    resetMessages();
    setGameForm({
      ...freshGame,
      ...game,
      original_slug: game.slug,
      image: null,
      remove_image: false,
      user_id_label: game.top_up_fields?.player_id_label || 'User ID',
      zone_id_label: game.top_up_fields?.zone_id_label || 'Zone ID',
      requires_zone_id: Boolean(game.top_up_fields?.requires_zone_id),
    });
  }

  function openCreateProduct(game) {
    resetMessages();
    setExpandedGameId(String(game.id));
    setProductForm({ ...freshProduct, game_id: game.id });
  }

  function openEditProduct(product) {
    resetMessages();
    setExpandedGameId(String(product.game_id));
    setProductForm({ ...freshProduct, ...product, price: String(product.price) });
  }

  async function saveGame(event) {
    event.preventDefault();
    setIsSavingGame(true);
    setGameErrors({});
    setError('');
    const data = new FormData();
    ['name', 'slug', 'publisher', 'image_url', 'user_id_label', 'zone_id_label', 'instructions'].forEach((key) => data.append(key, gameForm[key] ?? ''));
    ['requires_zone_id', 'is_active', 'is_popular', 'remove_image'].forEach((key) => data.append(key, gameForm[key] ? '1' : '0'));
    if (gameForm.image) data.append('image', gameForm.image);

    try {
      const response = gameForm.id ? await api.updateGame(gameForm.original_slug || gameForm.slug, data, token) : await api.createGame(data, token);
      setNotice(response.message || 'Game berhasil disimpan.');
      setGameForm(null);
      await loadGames();
    } catch (requestError) {
      setError(requestError.message || 'Game gagal disimpan.');
      setGameErrors(requestError.errors || {});
    } finally {
      setIsSavingGame(false);
    }
  }

  async function saveProduct(event) {
    event.preventDefault();
    setIsSavingProduct(true);
    setProductErrors({});
    setError('');
    const payload = {
      ...productForm,
      game_id: Number(productForm.game_id),
      price: Number(productForm.price),
      is_active: Boolean(productForm.is_active),
    };

    try {
      const response = productForm.id ? await api.updateProduct(productForm.id, payload, token) : await api.createProduct(payload, token);
      setNotice(response.message || 'Produk berhasil disimpan.');
      setProductForm(null);
      await loadGames();
    } catch (requestError) {
      setError(requestError.message || 'Produk gagal disimpan.');
      setProductErrors(requestError.errors || {});
    } finally {
      setIsSavingProduct(false);
    }
  }

  async function removeGame(game) {
    if (!window.confirm(`Hapus ${game.name}?`)) return;
    resetMessages();
    try {
      const response = await api.deleteGame(game.slug, token);
      setNotice(response.message || 'Game berhasil dihapus.');
      await loadGames();
    } catch (requestError) {
      setError(requestError.message || 'Game tidak dapat dihapus.');
    }
  }

  async function removeProduct(product) {
    if (!window.confirm(`Hapus ${product.name}?`)) return;
    resetMessages();
    try {
      const response = await api.deleteProduct(product.id, token);
      setNotice(response.message || 'Produk berhasil dihapus.');
      await loadGames();
    } catch (requestError) {
      setError(requestError.message || 'Produk tidak dapat dihapus.');
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page__heading">
        <div>
          <p className="eyebrow">Katalog</p>
          <h1>Kelola Game</h1>
        </div>
        <button className="primary-button" onClick={openCreateGame}>Tambah Game</button>
      </header>

      {notice && <Notice kind="success">{notice}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}

      {isLoading ? <LoadingBlock label="Memuat game..." /> : games.length === 0 ? <EmptyState title="Belum ada game" description="Tambahkan game pertama." /> : (
        <div className="admin-game-grid">
          {games.map((game) => {
            const isExpanded = String(expandedGameId) === String(game.id);
            const products = game.products || [];
            return (
              <article className={`admin-game-card ${isExpanded ? 'admin-game-card--active' : ''}`} key={game.id}>
                <div className="admin-game-card__top">
                  <div className="admin-game-thumb">
                    {game.image_url ? <img src={api.asset(game.image_url)} alt={game.name} /> : <span>{game.name.slice(0, 1)}</span>}
                  </div>
                  <div className="admin-game-card__main">
                    <h2>{game.name}</h2>
                    <p>{game.publisher || 'Tanpa publisher'}</p>
                    <div className="chips">
                      <span className={`chip ${game.is_active ? 'chip--active' : 'chip--inactive'}`}>{game.is_active ? 'Aktif' : 'Nonaktif'}</span>
                      {game.is_popular && <span className="chip chip--popular">Populer</span>}
                      <span className="chip">{products.length} Produk</span>
                    </div>
                  </div>
                </div>
                <div className="admin-row-actions">
                  <button className="small-button" onClick={() => setExpandedGameId(isExpanded ? '' : String(game.id))}>{isExpanded ? 'Tutup Produk' : 'Kelola Produk'}</button>
                  <button className="small-button" onClick={() => openEditGame(game)}>Edit Game</button>
                  <button className="small-button small-button--danger" onClick={() => removeGame(game)}>Hapus</button>
                </div>
                {isExpanded && (
                  <div className="product-panel">
                    <div className="product-panel__heading">
                      <strong>Produk {game.name}</strong>
                      <button className="small-button" onClick={() => openCreateProduct(game)}>Tambah Produk</button>
                    </div>
                    {products.length === 0 ? <div className="mini-empty">Belum ada produk.</div> : (
                      <div className="product-list">
                        {products.map((product) => (
                          <div className="product-row" key={product.id}>
                            <div>
                              <strong>{product.nominal || product.name}</strong>
                              <span>{product.sku || '-'} · {formatRupiah(product.price)}</span>
                            </div>
                            <span className={`chip ${product.is_active ? 'chip--active' : 'chip--inactive'}`}>{product.is_active ? 'Aktif' : 'Nonaktif'}</span>
                            <div className="admin-row-actions">
                              <button className="small-button" onClick={() => openEditProduct(product)}>Edit</button>
                              <button className="small-button small-button--danger" onClick={() => removeProduct(product)}>Hapus</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {gameForm && <Modal title={gameFormTitle} onClose={() => setGameForm(null)} width="wide"><GameForm value={gameForm} onChange={setGameForm} onSubmit={saveGame} isSaving={isSavingGame} errors={gameErrors} /></Modal>}
      {productForm && <Modal title={productFormTitle} onClose={() => setProductForm(null)}><ProductForm value={productForm} onChange={setProductForm} onSubmit={saveProduct} isSaving={isSavingProduct} errors={productErrors} /></Modal>}
    </section>
  );
}
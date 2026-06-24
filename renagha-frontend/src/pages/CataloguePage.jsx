import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { EmptyState, LoadingBlock, Notice } from '../components/Feedback';
import GameCard from '../components/GameCard';

export default function CataloguePage() {
  const [games, setGames] = useState([]);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('all');
  const [focusedGame, setFocusedGame] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadGames() {
      try {
        setIsLoading(true);
        setError('');
        const response = await api.getGames({ signal: controller.signal });
        const list = response.data || [];
        setGames(list);
        setFocusedGame(list[0] || null);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Katalog game tidak dapat dimuat.');
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadGames();

    return () => controller.abort();
  }, []);

  const statistic = useMemo(() => {
    return {
      total: games.length,
      popular: games.filter((game) => game.is_popular).length,
      active: games.filter((game) => game.is_active !== false).length,
    };
  }, [games]);

  const visibleGames = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    return games.filter((game) => {
      const searchable = `${game.name} ${game.publisher || ''}`.toLowerCase();
      const matchKeyword = !keyword || searchable.includes(keyword);
      const matchMode = mode === 'all' || (mode === 'popular' && game.is_popular);
      return matchKeyword && matchMode;
    });
  }, [games, query, mode]);

  const previewGame = focusedGame || visibleGames[0] || null;

  return (
    <section className="catalogue-console">
      <aside className="console-panel">
        <div className="console-panel__top">
          <p className="page-kicker">Renagha Console</p>
          <h1>Top up game dalam satu dashboard.</h1>
          <p>Pilih game dari katalog, masuk ke form top-up, lalu sistem membuat invoice manual.</p>
        </div>

        <div className="console-search">
          <label>
            <span>Cari game</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Mobile Legends, Free Fire, PUBG"
            />
          </label>
        </div>

        <div className="console-filter">
          <button type="button" className={mode === 'all' ? 'is-active' : ''} onClick={() => setMode('all')}>
            Semua
            <span>{statistic.total}</span>
          </button>
          <button type="button" className={mode === 'popular' ? 'is-active' : ''} onClick={() => setMode('popular')}>
            Populer
            <span>{statistic.popular}</span>
          </button>
        </div>


        <Link to="/track" className="console-track-link">
          Cek status pesanan
          <b>→</b>
        </Link>
      </aside>

      <main className="console-main">
        {previewGame && (
          <section className="game-spotlight">
            <div className="game-spotlight__visual">
              {previewGame.image_url ? (
                <img src={api.asset(previewGame.image_url)} alt={previewGame.name} />
              ) : (
                <span>{previewGame.name.slice(0, 1)}</span>
              )}
            </div>

            <div className="game-spotlight__content">
              <p className="page-kicker">Game terpilih</p>
              <h2>{previewGame.name}</h2>
              <p>{previewGame.publisher || 'Top up game lokal'}</p>

              <div className="spotlight-metrics">
                <div>
                  <span>Produk</span>
                  <strong>{previewGame.products_count || previewGame.products?.length || 0}</strong>
                </div>
                <div>
                  <span>Status</span>
                  <strong>{previewGame.is_active === false ? 'Nonaktif' : 'Aktif'}</strong>
                </div>
              </div>

              <Link to={`/topup/${previewGame.slug}`} className="primary-button">
                Masuk Top Up
              </Link>
            </div>
          </section>
        )}

        <section className="game-library">
          <div className="section-line">
            <div>
              <p className="page-kicker">Katalog</p>
              <h2>{query ? `Hasil untuk "${query}"` : 'Pilih Game'}</h2>
            </div>
            <span>{visibleGames.length} game</span>
          </div>

          {isLoading && <LoadingBlock label="Memuat katalog game..." />}
          {!isLoading && error && <Notice kind="error">{error}</Notice>}
          {!isLoading && !error && visibleGames.length === 0 && (
            <EmptyState title="Game tidak ditemukan" description="Gunakan kata kunci lain atau tampilkan semua game." />
          )}
          {!isLoading && !error && visibleGames.length > 0 && (
            <div className="game-grid">
              {visibleGames.map((game, index) => (
                <GameCard key={game.id} game={game} index={index} onFocusGame={setFocusedGame} />
              ))}
            </div>
          )}
        </section>
      </main>
    </section>
  );
}
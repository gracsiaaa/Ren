import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { EmptyState, InlineMessage, PageLoader } from '../components/Feedback';
import GameCard from '../components/GameCard';

export default function HomePage() {
  const [games, setGames] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadGames() {
      try {
        const response = await api.getGames({ signal: controller.signal });
        setGames(response.data || []);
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

  return (
    <section className="catalogue-page">
      <div className="container">
        <div className="catalogue-heading">
          <div>
            <p className="eyebrow">PILIH GAME</p>
            <h1>Top up game</h1>
            <p>Pilih game untuk langsung melanjutkan ke halaman top up.</p>
          </div>
          <Link to="/track" className="button button--secondary">
            Cek pesanan
          </Link>
        </div>

        {isLoading && <PageLoader label="Memuat katalog game..." />}
        {!isLoading && error && <InlineMessage kind="error">{error}</InlineMessage>}
        {!isLoading && !error && games.length === 0 && (
          <EmptyState
            title="Belum ada game aktif"
            description="Admin belum menambahkan game aktif ke katalog."
          />
        )}
        {!isLoading && !error && games.length > 0 && (
          <div className="game-grid">
            {games.map((game) => <GameCard key={game.id} game={game} />)}
          </div>
        )}
      </div>
    </section>
  );
}

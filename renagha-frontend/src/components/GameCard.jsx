import { Link } from 'react-router-dom';
import { api } from '../api/client';

function GameImage({ game }) {
  if (game.image_url) {
    return <img src={api.asset(game.image_url)} alt={game.name} loading="lazy" />;
  }

  return <span className="game-card__fallback">{game.name.slice(0, 1)}</span>;
}

export default function GameCard({ game, index = 0, onFocusGame }) {
  return (
    <Link
      className="game-card"
      to={`/topup/${game.slug}`}
      style={{ '--card-index': index }}
      onMouseEnter={() => onFocusGame?.(game)}
      onFocus={() => onFocusGame?.(game)}
    >
      <div className="game-card__image">
        <GameImage game={game} />
      </div>

      <div className="game-card__content">
        <div>
          <span className="game-card__meta">{game.publisher || 'Top up game'}</span>
          <h3>{game.name}</h3>
        </div>

        <div className="game-card__bottom">
          <span>{game.products_count || game.products?.length || 0} produk</span>
          <b>Top Up</b>
        </div>
      </div>
    </Link>
  );
}
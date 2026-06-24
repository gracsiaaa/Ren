import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <section className="not-found"><h1>404</h1><p>Halaman yang dicari tidak tersedia.</p><Link className="submit-button" to="/">Kembali ke Katalog</Link></section>;
}

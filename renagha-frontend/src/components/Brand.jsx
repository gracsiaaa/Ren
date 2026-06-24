import { Link } from 'react-router-dom';

export function Brand({ to = '/', compact = false }) {
  return (
    <Link to={to} className="brand" aria-label="Renagha beranda">
      <span className="brand__mark">R</span>
      {!compact && <span className="brand__name">renagha</span>}
    </Link>
  );
}

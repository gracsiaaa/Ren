import { statusLabel } from '../utils/formatters';

export default function StatusBadge({ status }) {
  return <span className={`status-badge status-badge--${status}`}>{statusLabel(status)}</span>;
}

import { statusLabel } from '../utils/formatters';

export function StatusPill({ type = 'order', value }) {
  return <span className={`status-pill status-pill--${type}-${value}`}>{statusLabel(value)}</span>;
}

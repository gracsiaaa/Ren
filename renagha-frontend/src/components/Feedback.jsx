export function LoadingBlock({ label = 'Memuat data...' }) {
  return <div className="loading-block">{label}</div>;
}

export function Notice({ kind = 'info', children }) {
  if (!children) return null;
  return <div className={`notice notice--${kind}`}>{children}</div>;
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function ValidationErrors({ errors }) {
  if (!errors || Object.keys(errors).length === 0) return null;
  return (
    <ul className="validation-errors">
      {Object.entries(errors).flatMap(([field, messages]) =>
        (Array.isArray(messages) ? messages : [messages]).map((message) => (
          <li key={`${field}-${message}`}>{message}</li>
        )),
      )}
    </ul>
  );
}

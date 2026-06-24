import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { storeConfig } from '../config/store';
import { useAuth } from '../contexts/AuthContext';

export function PublicLayout() {
  return (
    <div className="public-shell">
      <header className="site-header">
        <div className="site-header__inner">
          <NavLink to="/" className="brand-lockup" aria-label={`${storeConfig.name} beranda`}>
            <span className="brand-lockup__mark">R</span>
            <span className="brand-lockup__text">{storeConfig.shortName}</span>
          </NavLink>

          <nav className="site-nav" aria-label="Navigasi utama">
            <NavLink to="/">Katalog</NavLink>
            <NavLink to="/track">Cek Pesanan</NavLink>
          </nav>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <strong>{storeConfig.name}</strong>
          <span>Local top-up system</span>
        </div>
      </footer>
    </div>
  );
}

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/admin/login');
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <NavLink to="/" className="admin-brand">
          <span className="admin-brand__mark">R</span>
          <span>{storeConfig.shortName}</span>
        </NavLink>

        <p className="admin-sidebar__caption">Panel Lokal</p>

        <nav className="admin-menu">
          <NavLink end to="/admin">Dashboard</NavLink>
          <NavLink to="/admin/games">Kelola Game</NavLink>
          <NavLink to="/admin/orders">Pesanan</NavLink>
        </nav>

        <div className="admin-sidebar__bottom">
          <strong>{user?.name}</strong>
          <span>{user?.email}</span>
          <button type="button" className="admin-logout" onClick={handleLogout}>Keluar</button>
        </div>
      </aside>

      <section className="admin-content">
        <Outlet />
      </section>
    </div>
  );
}
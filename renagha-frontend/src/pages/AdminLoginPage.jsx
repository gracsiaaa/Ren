import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Notice } from '../components/Feedback';
import { useAuth } from '../contexts/AuthContext';

export default function AdminLoginPage() {
  const { isAdmin, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isLoading && isAdmin) return <Navigate to="/admin" replace />;

  async function submit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      await login(form);
      navigate('/admin');
    } catch (requestError) {
      setError(requestError.message || 'Login admin gagal.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="admin-login-page">
      <div className="login-card glass-panel">
        <p className="eyebrow">ADMINISTRATOR</p>
        <h1>Masuk Dashboard</h1>
        <p>Kelola katalog game, nominal top up, dan status pesanan dari satu tempat.</p>
        {error && <Notice kind="error">{error}</Notice>}
        <form className="admin-login-form" onSubmit={submit}>
          <label className="input-field"><span>Email</span><input type="email" required value={form.email} onChange={(event) => setForm((value) => ({ ...value, email: event.target.value }))} /></label>
          <label className="input-field"><span>Password</span><input type="password" required value={form.password} onChange={(event) => setForm((value) => ({ ...value, password: event.target.value }))} /></label>
          <button className="submit-button" disabled={isSubmitting}>{isSubmitting ? 'Memeriksa akun...' : 'Login Admin'}</button>
        </form>
      </div>
    </section>
  );
}

import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout, PublicLayout } from './components/Layouts';
import { LoadingBlock } from './components/Feedback';
import { useAuth } from './contexts/AuthContext';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminGamesPage from './pages/AdminGamesPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import CataloguePage from './pages/CataloguePage';
import InvoicePage from './pages/InvoicePage';
import NotFoundPage from './pages/NotFoundPage';
import TopUpPage from './pages/TopUpPage';
import TrackOrderPage from './pages/TrackOrderPage';

function AdminRoute({ children }) {
  const { isLoading, isAdmin } = useAuth();
  if (isLoading) return <main className="admin-content"><LoadingBlock label="Memeriksa sesi admin..." /></main>;
  return isAdmin ? children : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<CataloguePage />} />
        <Route path="/topup/:slug" element={<TopUpPage />} />
        <Route path="/invoice/:orderNumber" element={<InvoicePage />} />
        <Route path="/track" element={<TrackOrderPage />} />
        <Route path="/track/:orderNumber" element={<TrackOrderPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="games" element={<AdminGamesPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
      </Route>
    </Routes>
  );
}
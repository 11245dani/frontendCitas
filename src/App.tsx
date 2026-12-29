import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { GuestRoute } from './routes/GuestRoute';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { PlatformLandingPage } from './pages/public/PlatformLandingPage';
import { PublicBusinessPage } from './pages/public/PublicBusinessPage';
import { PublicExplorePage } from './pages/public/PublicExplorePage';
import { AdminLayout } from './components/layout/AdminLayout';
import { ServicesPage } from './pages/admin/ServicesPage';
import { SchedulePage } from './pages/admin/SchedulePage';
import { AppointmentsPage } from './pages/admin/AppointmentsPage';
import { ClientLayout } from './components/layout/ClientLayout';
import { ClientDashboardPage } from './pages/client/ClientDashboardPage';
import { ClientHistoryPage } from './pages/client/ClientHistoryPage';
import { ClientReviewsPage } from './pages/client/ClientReviewsPage';
import { FavoritesPage } from './pages/client/FavoritesPage';
import { MyAppointmentsPage } from './pages/client/MyAppointmentsPage';
import { BookAppointmentPage } from './pages/client/BookAppointmentPage';
import { WaitlistPage } from './pages/client/WaitlistPage';
import { ClientsPage } from './pages/admin/ClientsPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { ReportsPage } from './pages/admin/ReportsPage';
import { ReviewsAdminPage } from './pages/admin/ReviewsAdminPage';
import { TrashPage } from './pages/admin/TrashPage';
import { WorkersPage } from './pages/admin/WorkersPage';
import { GalleriesPage } from './pages/admin/GalleriesPage';
import { PromotionsPage } from './pages/admin/PromotionsPage';


function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/app'} replace />;
  return <PlatformLandingPage />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />

          <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/registro" element={<GuestRoute><RegisterPage /></GuestRoute>} />
          <Route path="/olvide-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
          <Route path="/restablecer-password" element={<ResetPasswordPage />} />
          <Route path="/explorar" element={<PublicExplorePage />} />
          <Route path="/negocio/:businessId" element={<PublicBusinessPage />} />

            <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
              <Route index element={<DashboardPage />} />
              <Route path="trabajadores" element={<WorkersPage />} />
              <Route path="servicios" element={<ServicesPage />} />
              <Route path="horarios" element={<SchedulePage />} />
              <Route path="citas" element={<AppointmentsPage />} />
              <Route path="clientes" element={<ClientsPage />} />
              <Route path="reportes" element={<ReportsPage />} />
              <Route path="resenas" element={<ReviewsAdminPage />} />
              <Route path="galerias" element={<GalleriesPage />} />
              <Route path="promociones" element={<PromotionsPage />} />
              <Route path="papelera" element={<TrashPage />} />
            </Route>

            <Route path="/app" element={<ProtectedRoute role="cliente"><ClientLayout /></ProtectedRoute>}>
              <Route index element={<ClientDashboardPage />} />
              <Route path="citas" element={<MyAppointmentsPage />} />
              <Route path="historial" element={<ClientHistoryPage />} />
              <Route path="resenas" element={<ClientReviewsPage />} />
              <Route path="favoritos" element={<FavoritesPage />} />
              <Route path="reservar" element={<BookAppointmentPage />} />
              <Route path="espera" element={<WaitlistPage />} />
            </Route>

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
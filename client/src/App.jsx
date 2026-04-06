import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import POS from './pages/POS';
import KitchenView from './pages/KitchenView';
import CashierDashboard from './pages/CashierDashboard';
import MobileMenu from './pages/MobileMenu';
import PrivateRoute from './components/PrivateRoute';
import GlobalBottomNav from './components/GlobalBottomNav';
import GlobalNotifications from './components/GlobalNotifications';
import { Toaster } from 'react-hot-toast';
import { PERMISSIONS } from './config/roles';
import { AuthContext } from './contexts/AuthContext';
import { useContext } from 'react';

const AppContent = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const showNav = user && location.pathname !== '/login' && location.pathname !== '/' && !location.pathname.startsWith('/menu');

  return (
    <div className="flex h-screen bg-light-bg dark:bg-dark-900 font-sans text-light-text dark:text-white overflow-hidden transition-colors duration-200">
      <Toaster position="top-right" toastOptions={{
        style: {
          background: '#1E2130',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.1)',
        },
      }} />
      <GlobalNotifications />

      {/* Left sidebar nav — only when logged in */}
      <GlobalBottomNav />

      {/* Main content area — offset by sidebar width when nav is shown */}
      <div className={`flex-1 overflow-hidden flex flex-col ${showNav ? 'ml-[72px]' : ''}`}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/menu/:tableNumber" element={<MobileMenu />} />

          <Route path="/dashboard" element={
            <PrivateRoute requiredPermission={PERMISSIONS.MANAGE_SETTINGS}>
              <Dashboard />
            </PrivateRoute>
          } />

          <Route path="/reports" element={
            <PrivateRoute requiredPermission={PERMISSIONS.VIEW_GLOBAL_REPORTS}>
              <Reports />
            </PrivateRoute>
          } />

          <Route path="/pos" element={
            <PrivateRoute requiredPermission={PERMISSIONS.CREATE_ORDERS}>
              <POS />
            </PrivateRoute>
          } />

          <Route path="/kitchen" element={
            <PrivateRoute requiredPermission={PERMISSIONS.VIEW_KITCHEN_ORDERS}>
              <KitchenView />
            </PrivateRoute>
          } />

          <Route path="/cashier" element={
            <PrivateRoute requiredPermission={PERMISSIONS.MANAGE_OWN_SESSION}>
              <CashierDashboard />
            </PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </div>
  );
};


function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;

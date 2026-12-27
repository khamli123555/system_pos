import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import POS from './pages/POS';
import KitchenView from './pages/KitchenView';
import CashierDashboard from './pages/CashierDashboard';
import PrivateRoute from './components/PrivateRoute';
import Sidebar from './components/Sidebar';
import MobileBottomNav from './components/MobileBottomNav';
import { Toaster } from 'react-hot-toast';
import { PERMISSIONS } from './config/roles';
import { AuthContext } from './contexts/AuthContext';
import { useContext } from 'react';

const AppContent = () => {
  const { user } = useContext(AuthContext);
  const showSidebar = user && (user.role === 'admin' || user.role === 'cashier');

  return (
    <div className="flex h-screen max-h-screen bg-[#F7F5F0] dark:bg-[#0B0C0E] font-sans text-[#141413] dark:text-[#F4F3EF] overflow-hidden transition-colors duration-300">
      <Toaster position="top-right" toastOptions={{
        className: 'font-sans text-sm font-semibold rounded-2xl shadow-xl border border-black/5 dark:border-white/10',
        style: {
          background: '#14161B',
          color: '#F4F3EF',
          padding: '12px 16px',
        },
      }} />

      {showSidebar && <Sidebar />}

      <div className="flex-1 h-full overflow-hidden w-full">
        <Routes>
          <Route path="/login" element={<Login />} />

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

          <Route path="/" element={<Navigate to="/pos" />} />
        </Routes>
      </div>

      <MobileBottomNav />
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

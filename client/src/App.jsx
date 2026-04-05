import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import POS from './pages/POS';
import KitchenView from './pages/KitchenView';
import CashierDashboard from './pages/CashierDashboard';
import MobileMenu from './pages/MobileMenu';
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
    <div className="flex min-h-screen bg-dark-950 font-sans text-gray-100 overflow-hidden">
      <Toaster position="top-right" toastOptions={{
        style: {
          background: '#064e3b',
          color: '#fff',
        },
      }} />

      {showSidebar && <Sidebar />}

      <div className={`flex-1 h-screen overflow-y-auto w-full ${!showSidebar ? 'pb-20 lg:pb-20' : 'pb-20 lg:pb-0'}`}>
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

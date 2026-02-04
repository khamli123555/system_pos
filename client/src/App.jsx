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

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex min-h-screen bg-dark-950 font-sans text-gray-100 overflow-hidden">
          <Toaster position="top-right" toastOptions={{
            style: {
              background: '#064e3b',
              color: '#fff',
            },
          }} />
          <Sidebar />
          <div className="flex-1 h-screen overflow-y-auto">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={
                <PrivateRoute role="admin">
                  <Dashboard />
                </PrivateRoute>
              } />
              <Route path="/reports" element={
                <PrivateRoute role="admin">
                  <Reports />
                </PrivateRoute>
              } />
              <Route path="/pos" element={
                <PrivateRoute role={['admin', 'waiter']}>
                  <POS />
                </PrivateRoute>
              } />
              <Route path="/kitchen" element={
                <PrivateRoute role={['kitchen', 'admin', 'waiter']}>
                  <KitchenView />
                </PrivateRoute>
              } />
              <Route path="/cashier" element={
                <PrivateRoute role="admin">
                  <CashierDashboard />
                </PrivateRoute>
              } />
              <Route path="/" element={<Navigate to="/pos" />} />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

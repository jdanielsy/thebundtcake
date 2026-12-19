import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Customers } from './pages/Customers';
import { LoyaltyCards } from './pages/LoyaltyCards';
import { Coupons } from './pages/Coupons';
import { Sidebar } from './components/Sidebar';

function App() {
  const { user, loading, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'customers' | 'loyalty-cards' | 'coupons'>('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-jordy-blue"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onLogout={() => {
          logout();
          setCurrentPage('dashboard');
        }}
      />

      <main className="flex-1 overflow-y-auto">
        {currentPage === 'dashboard' && <Dashboard />}
        {currentPage === 'customers' && <Customers />}
        {currentPage === 'loyalty-cards' && <LoyaltyCards />}
        {currentPage === 'coupons' && <Coupons />}
      </main>
    </div>
  );
}

export default App;


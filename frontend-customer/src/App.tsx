import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { Login } from './pages/Login';
import { Wallet } from './pages/Wallet';
import { RegisterFromQr } from './pages/RegisterFromQr';
import { CreateAccount } from './pages/CreateAccount';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-jordy-blue"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Registro desde QR - Accesible sin autenticación */}
      <Route path="/register" element={<RegisterFromQr />} />

      {/* Crear Cuenta Manual - Accesible sin autenticación */}
      <Route path="/create-account" element={<CreateAccount />} />

      {/* Rutas protegidas */}
      {user ? (
        <>
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/" element={<Navigate to="/wallet" replace />} />
          <Route path="*" element={<Navigate to="/wallet" replace />} />
        </>
      ) : (
        <>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      )}
    </Routes>
  );
}

function App() {
  try {
    return (
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    );
  } catch (error: any) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 font-bold mb-4">Error Loading App</p>
          <p className="text-gray-600">{error?.message || 'Unknown error'}</p>
        </div>
      </div>
    );
  }
}

export default App;

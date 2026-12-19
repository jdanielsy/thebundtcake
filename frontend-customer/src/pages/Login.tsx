import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Lock, Phone } from 'lucide-react';

export const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [phone, setPhone] = useState('+56912345678');
  const [password, setPassword] = useState('cliente123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(phone, password);
    } catch (err: any) {
      const message = err.message || 'Login failed';
      if (message.includes('not found') || message.includes('Customer not found')) {
        setError('❌ Cuenta no existe. ¿Deseas crear una nueva?');
      } else if (message.includes('password') || message.includes('Invalid')) {
        setError('❌ Teléfono o contraseña incorrectos');
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-jordy-blue via-periwinkle to-amaranth flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-jordy-blue to-periwinkle rounded-full mb-4">
            <span className="text-2xl">🧁</span>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-jordy-blue to-periwinkle bg-clip-text text-transparent">
            The Bundt Cake
          </h1>
          <p className="text-gray-600 mt-2 font-medium">My Wallet</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Teléfono / Phone (10 dígitos)
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-3.5 text-gray-400" size={20} />
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  // Solo acepta 10 dígitos
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setPhone(digits);
                }}
                maxLength={10}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jordy-blue focus:border-transparent outline-none transition"
                placeholder="912345678"
                disabled={loading}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Ej: 912345678 (sin +56)</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-gray-400" size={20} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jordy-blue focus:border-transparent outline-none transition"
                placeholder="••••••••"
                disabled={loading}
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-jordy-blue to-periwinkle text-white font-semibold py-2.5 rounded-lg hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Create Account Link */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-center text-sm text-gray-700 mb-3">
            ¿Primera vez aquí?
          </p>
          <button
            onClick={() => navigate('/create-account')}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-2.5 rounded-lg hover:shadow-lg transition"
          >
            ✨ Crear Nueva Cuenta
          </button>
        </div>

        <p className="text-center text-xs text-gray-500 mt-6 pt-6 border-t border-gray-200">
          Demo: 912345678 / cliente123
        </p>
      </div>
    </div>
  );
};

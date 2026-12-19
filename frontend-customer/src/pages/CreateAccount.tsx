import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../services/api';

export const CreateAccount = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      setError('El nombre es obligatorio');
      return false;
    }
    if (!formData.phone.trim()) {
      setError('El teléfono es obligatorio');
      return false;
    }
    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return false;
    }
    return true;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Para el registro manual, usamos una locationId dummy o el primero disponible
      const result = await apiClient.register({
        fullName: formData.fullName,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
        locationId: 'cmxsq67160002eqxhbjzls6xk', // Location by default
        userType: 'customer',
      });

      localStorage.setItem('token', result.token);
      localStorage.setItem('refreshToken', result.refreshToken);

      setSuccess(true);

      // Redirigir a wallet después de 2 segundos
      setTimeout(() => {
        navigate('/wallet');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Error al crear la cuenta');
      console.error('Register error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-jordy-blue/5 via-gray-50 to-periwinkle/5">
      <div className="max-w-md w-full">
        {success ? (
          <div className="text-center animate-fadeIn">
            <div className="text-6xl mb-4">🎉</div>
            <h1 className="text-3xl font-bold mb-2">¡Bienvenido!</h1>
            <p className="text-gray-600 mb-4">
              Tu cuenta ha sido creada exitosamente.
            </p>
            <p className="text-sm text-gray-500">
              Redirigiendo a tu wallet...
            </p>
          </div>
        ) : (
          <>
            <div className="text-center mb-8 animate-fadeIn">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-jordy-blue to-periwinkle bg-clip-text text-transparent mb-2">
                🍰 Crear tu Cuenta
              </h1>
              <p className="text-gray-600">
                Únete a The Bundt Cake y comienza a acumular puntos
              </p>
            </div>

            {error && (
              <div className="bg-red-50 p-4 rounded-lg mb-6 border border-red-200 animate-slideInRight">
                <p className="text-red-600 font-semibold">{error}</p>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              {/* Nombre Completo */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  placeholder="Juan Pérez"
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-jordy-blue"
                  required
                />
              </div>

              {/* Teléfono */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Teléfono (10 dígitos) *
                </label>
                <input
                  type="tel"
                  placeholder="987654321"
                  value={formData.phone}
                  onChange={(e) => {
                    // Solo acepta 10 dígitos
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData({ ...formData, phone: digits });
                  }}
                  maxLength={10}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-jordy-blue"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Ej: 987654321 (sin +56)
                </p>
              </div>

              {/* Email (Opcional) */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email (Opcional)
                </label>
                <input
                  type="email"
                  placeholder="juan@example.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-jordy-blue"
                />
              </div>

              {/* Contraseña */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Contraseña *
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-jordy-blue"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Mínimo 6 caracteres
                </p>
              </div>

              {/* Confirmar Contraseña */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Confirmar Contraseña *
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-jordy-blue"
                  required
                />
              </div>

              {/* Botón de Registro */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-jordy-blue to-periwinkle text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="inline-block animate-spin">⏳</span>
                    Creando wallet...
                  </span>
                ) : (
                  '✨ Crear Cuenta'
                )}
              </button>

              {/* Volver a Login */}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
              >
                ← Volver al Login
              </button>
            </form>

            <p className="text-xs text-gray-500 text-center mt-6">
              Al registrarte, aceptas los términos y condiciones de The Bundt Cake.
            </p>
          </>
        )}
      </div>
    </div>
  );
};

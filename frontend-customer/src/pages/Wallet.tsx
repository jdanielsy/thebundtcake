import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { apiClient } from '../services/api';
import { Gift, TrendingUp, LogOut, Smartphone } from 'lucide-react';
import QRCode from 'react-qr-code';

export const Wallet = () => {
  const { user, logout } = useAuth();
  const [wallet, setWallet] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showQR, setShowQR] = useState(false);
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null);

  const fetchWallet = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getWallet();
      setWallet(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async (couponId: string) => {
    setRedeemingId(couponId);
    try {
      await apiClient.redeemCoupon(couponId);
      setRedeemSuccess(couponId);
      setTimeout(() => {
        setRedeemSuccess(null);
        fetchWallet();
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setRedeemingId(null);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-jordy-blue"></div>
          <p className="mt-4 text-gray-600">Loading your wallet...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-red-600 font-semibold mb-4">{error}</p>
          <button
            onClick={() => logout()}
            className="btn-primary"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-jordy-blue/5 via-gray-50 to-periwinkle/5 p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 animate-fadeIn">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-jordy-blue to-periwinkle bg-clip-text text-transparent">
            My Wallet
          </h1>
          <p className="text-gray-600 text-sm mt-1">Welcome back, {user?.fullName} 👋</p>
        </div>
        <button
          onClick={() => logout()}
          className="p-3 hover:bg-gray-200 hover:scale-110 rounded-full transition-all duration-200 shadow-sm hover:shadow-md"
        >
          <LogOut size={24} className="text-gray-600" />
        </button>
      </div>

      {/* QR Code Section */}
      <div className="card mb-6 bg-gradient-to-br from-jordy-blue/10 to-periwinkle/10 border-2 border-jordy-blue/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] transform">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Your QR Code</h2>
          <Smartphone className="text-jordy-blue animate-pulse" size={24} />
        </div>

        {showQR ? (
          <div className="bg-white p-6 rounded-lg inline-block shadow-lg animate-fadeIn border border-gray-200">
            <div className="mb-4">
              <QRCode
                value={wallet?.qrCode?.code || user?.id || 'NO_QR'}
                size={200}
                level="H"
              />
            </div>
            <p className="text-xs text-gray-500 text-center font-mono break-all">{wallet?.qrCode?.code}</p>
            <button
              onClick={() => setShowQR(false)}
              className="mt-4 w-full px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded transition-colors"
            >
              Hide QR
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowQR(true)}
            className="w-full btn-primary hover:scale-105 transform transition-all duration-200 shadow-md hover:shadow-lg"
          >
            ✨ Show My QR Code
          </button>
        )}
      </div>

      {/* Mobile Wallets - Apple Pay & Google Pay */}
      <div className="mb-6 animate-fadeIn">
        <h2 className="text-lg font-bold text-gray-900 mb-4">📱 Agregar a tu Teléfono</h2>
        <div className="grid grid-cols-2 gap-3">
          {/* Apple Wallet */}
          <a
            href={`${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/wallets/pass/${user?.id}.pkpass`}
            download
            className="card bg-gradient-to-br from-gray-900 to-gray-800 text-white hover:shadow-lg hover:scale-105 transition-all duration-200 transform flex flex-col items-center justify-center py-6 cursor-pointer"
          >
            <div className="text-3xl mb-2">🍎</div>
            <p className="font-semibold text-sm">Apple Wallet</p>
            <p className="text-xs text-gray-300 mt-1">Descargar Pass</p>
          </a>

          {/* Google Pay */}
          <a
            href={`${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/wallets/google-pay/${user?.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="card bg-gradient-to-br from-blue-600 to-blue-700 text-white hover:shadow-lg hover:scale-105 transition-all duration-200 transform flex flex-col items-center justify-center py-6 cursor-pointer"
          >
            <div className="text-3xl mb-2">🤖</div>
            <p className="font-semibold text-sm">Google Pay</p>
            <p className="text-xs text-blue-100 mt-1">Agregar Tarjeta</p>
          </a>
        </div>
        <p className="text-xs text-gray-500 text-center mt-3">
          Guarda tu wallet digitalmente para usar en el mostrador
        </p>
      </div>
      {wallet?.loyaltyCards && wallet.loyaltyCards.length > 0 && (
        <div className="mb-6 animate-fadeIn">
          <h2 className="text-xl font-bold text-gray-900 mb-4">My Cards</h2>
          <div className="space-y-3">
            {wallet.loyaltyCards.map((card: any, idx: number) => (
              <div
                key={card.cardId}
                className="card bg-gradient-to-br from-white to-gray-50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 transform border border-gray-200 hover:border-jordy-blue/50 group"
                style={{ transitionDelay: `${idx * 50}ms` }}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-gray-900 text-lg group-hover:text-jordy-blue transition-colors">
                    {card.cardName}
                  </h3>
                  <TrendingUp className="text-jordy-blue group-hover:scale-125 transition-transform" size={20} />
                </div>
                <div className="bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
                  <div
                    className="bg-gradient-to-r from-jordy-blue via-periwinkle to-amaranth h-full transition-all duration-500 ease-out rounded-full"
                    style={{ width: `${(card.currentValue / card.maxValue) * 100}%` }}
                  ></div>
                </div>
                <div className="flex justify-between mt-3 text-sm">
                  <span className="text-gray-600 font-medium">{card.currentValue} / {card.maxValue}</span>
                  <span className="font-bold bg-gradient-to-r from-jordy-blue to-periwinkle bg-clip-text text-transparent">
                    {Math.round((card.currentValue / card.maxValue) * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Coupons */}
      {wallet?.availableCoupons && wallet.availableCoupons.length > 0 && (
        <div className="animate-fadeIn">
          <h2 className="text-xl font-bold text-gray-900 mb-4">🎁 Available Coupons</h2>
          <div className="space-y-3">
            {wallet.availableCoupons.map((coupon: any, idx: number) => (
              <div
                key={coupon.id}
                className="card bg-gradient-to-br from-amaranth/5 via-white to-periwinkle/5 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 transform border-2 border-amaranth/20 hover:border-amaranth/50 group"
                style={{ transitionDelay: `${idx * 50}ms` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-amaranth transition-colors">
                      {coupon.title}
                    </h3>
                    {coupon.description && (
                      <p className="text-sm text-gray-600 mt-1">{coupon.description}</p>
                    )}
                    <div className="flex gap-2 mt-3">
                      {coupon.discountPercent && (
                        <span className="text-sm font-bold bg-gradient-to-r from-amaranth to-pink-500 bg-clip-text text-transparent">
                          💰 {coupon.discountPercent}% OFF
                        </span>
                      )}
                      {coupon.discountFixed && (
                        <span className="text-sm font-bold bg-gradient-to-r from-amaranth to-pink-500 bg-clip-text text-transparent">
                          💰 ${coupon.discountFixed} OFF
                        </span>
                      )}
                    </div>
                  </div>
                  <Gift className="text-amaranth group-hover:scale-125 group-hover:rotate-12 transition-transform flex-shrink-0" size={28} />
                </div>
                <button
                  onClick={() => handleRedeem(coupon.id)}
                  disabled={redeemingId === coupon.id}
                  className="w-full mt-4 btn-primary hover:scale-105 transform transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50"
                >
                  {redeemingId === coupon.id ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="inline-block animate-spin">⏳</span> Redeeming...
                    </span>
                  ) : (
                    '✨ Redeem Now'
                  )}
                </button>
                {redeemSuccess === coupon.id && (
                  <p className="text-sm text-green-600 mt-3 font-bold text-center animate-fadeIn">
                    ✅ Coupon Redeemed!
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {(!wallet?.availableCoupons || wallet.availableCoupons.length === 0) && (
        <div className="text-center py-12">
          <Gift className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-600">No coupons available yet</p>
        </div>
      )}
    </div>
  );
};

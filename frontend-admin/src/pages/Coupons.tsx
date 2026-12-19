import { useEffect, useState } from 'react';
import { apiClient } from '../services/api';
import { Ticket, Plus } from 'lucide-react';

export const Coupons = () => {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    loyaltyCardId: '',
    title: '',
    description: '',
    discountPercent: '',
    discountFixed: '',
    validUntil: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [couponsRes, cardsRes] = await Promise.all([
          apiClient.getCoupons(),
          apiClient.getLoyaltyCards(),
        ]);
        setCoupons(couponsRes.data);
        setCards(cardsRes.data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await apiClient.createCoupon({
        loyaltyCardId: formData.loyaltyCardId,
        title: formData.title,
        description: formData.description || undefined,
        discountPercent: formData.discountPercent ? parseInt(formData.discountPercent) : undefined,
        discountFixed: formData.discountFixed ? parseFloat(formData.discountFixed) : undefined,
        validUntil: formData.validUntil,
      });

      setFormData({
        loyaltyCardId: '',
        title: '',
        description: '',
        discountPercent: '',
        discountFixed: '',
        validUntil: '',
      });
      setShowForm(false);

      // Refresh coupons list
      const couponsRes = await apiClient.getCoupons();
      setCoupons(couponsRes.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Coupons</h1>
          <p className="text-gray-600 mt-1">Manage your loyalty rewards</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-jordy-blue text-white rounded-lg hover:shadow-lg transition"
        >
          <Plus size={20} />
          New Coupon
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-4">
          {error}
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Create New Coupon</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Loyalty Card
                </label>
                <select
                  value={formData.loyaltyCardId}
                  onChange={(e) =>
                    setFormData({ ...formData, loyaltyCardId: e.target.value })
                  }
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jordy-blue focus:border-transparent"
                >
                  <option value="">Select a loyalty card</option>
                  {cards.map((card) => (
                    <option key={card.id} value={card.id}>
                      {card.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                  placeholder="e.g., 20% OFF"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jordy-blue focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Optional description"
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jordy-blue focus:border-transparent"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Discount (%)
                </label>
                <input
                  type="number"
                  value={formData.discountPercent}
                  onChange={(e) =>
                    setFormData({ ...formData, discountPercent: e.target.value })
                  }
                  placeholder="e.g., 20"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jordy-blue focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Discount (Fixed)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.discountFixed}
                  onChange={(e) =>
                    setFormData({ ...formData, discountFixed: e.target.value })
                  }
                  placeholder="e.g., 10.00"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jordy-blue focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valid Until
                </label>
                <input
                  type="date"
                  value={formData.validUntil}
                  onChange={(e) =>
                    setFormData({ ...formData, validUntil: e.target.value })
                  }
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jordy-blue focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-jordy-blue text-white font-semibold py-2 rounded-lg hover:shadow-lg transition disabled:opacity-50"
              >
                {submitting ? 'Creating...' : 'Create Coupon'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 bg-gray-200 text-gray-900 font-semibold py-2 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-jordy-blue"></div>
            <p className="mt-4 text-gray-600">Loading coupons...</p>
          </div>
        </div>
      ) : coupons.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <Ticket size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-600">No coupons found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coupons.map((coupon) => (
            <div
              key={coupon.id}
              className="bg-gradient-to-br from-jordy-blue/5 to-periwinkle/5 rounded-lg border border-gray-200 p-6 hover:shadow-lg transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {coupon.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {coupon.loyaltyCard}
                  </p>
                </div>
                <Ticket className="text-jordy-blue" size={24} />
              </div>

              {coupon.description && (
                <p className="text-sm text-gray-700 mb-4">{coupon.description}</p>
              )}

              <div className="space-y-3 mb-4">
                {coupon.discountPercent && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Discount</span>
                    <span className="font-bold text-jordy-blue">
                      {coupon.discountPercent}%
                    </span>
                  </div>
                )}
                {coupon.discountFixed && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Fixed Amount</span>
                    <span className="font-bold text-jordy-blue">
                      ${coupon.discountFixed.toFixed(2)}
                    </span>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Assigned</span>
                  <span className="font-semibold text-gray-900">
                    {coupon.totalAssigned}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Redeemed</span>
                  <span className="font-semibold text-gray-900">
                    {coupon.redeemedCount}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-3">
                  Valid until: {new Date(coupon.validUntil).toLocaleDateString()}
                </div>
              </div>

              <div className="mt-4">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                    coupon.active
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {coupon.active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

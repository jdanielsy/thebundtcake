import { useEffect, useState } from 'react';
import { apiClient } from '../services/api';
import { Gift, Users, Ticket } from 'lucide-react';

export const LoyaltyCards = () => {
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCards = async () => {
      try {
        setLoading(true);
        const response = await apiClient.getLoyaltyCards();
        setCards(response.data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCards();
  }, []);

  return (
    <div className="p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Loyalty Cards</h1>
        <p className="text-gray-600 mt-1">Manage your loyalty programs</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-jordy-blue"></div>
            <p className="mt-4 text-gray-600">Loading loyalty cards...</p>
          </div>
        </div>
      ) : cards.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <Gift size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-600">No loyalty cards found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((card) => (
            <div key={card.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition">
              <div className="bg-gradient-to-r from-jordy-blue to-periwinkle p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">{card.name}</h2>
                    <p className="text-blue-100 mt-1">{card.type}</p>
                  </div>
                  <Gift size={32} />
                </div>
              </div>

              <div className="p-6">
                <p className="text-gray-700 mb-6">{card.description}</p>

                <div className="space-y-4 mb-6">
                  <div className="flex items-center gap-4">
                    <Users size={20} className="text-jordy-blue" />
                    <div>
                      <p className="text-sm text-gray-600">Active Customers</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {card.activeCustomers}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Ticket size={20} className="text-periwinkle" />
                    <div>
                      <p className="text-sm text-gray-600">Available Coupons</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {card.couponsAvailable}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Rule Config</p>
                      <pre className="text-xs bg-gray-50 p-2 rounded mt-2 overflow-x-auto">
                        {JSON.stringify(card.ruleConfig, null, 2)}
                      </pre>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Status</p>
                      <div className="mt-2">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            card.active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {card.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 text-xs text-gray-500">
                  Created: {new Date(card.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

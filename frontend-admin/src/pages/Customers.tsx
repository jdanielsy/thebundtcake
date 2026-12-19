import { useEffect, useState } from 'react';
import { apiClient } from '../services/api';
import { Search, User } from 'lucide-react';

export const Customers = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        const response = await apiClient.getCustomers(20, 0, search || undefined);
        setCustomers(response.data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchCustomers, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleViewDetail = async (customerId: string) => {
    try {
      const detail = await apiClient.getCustomerDetail(customerId);
      setSelectedCustomer(detail);
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (selectedCustomer) {
    return (
      <div className="p-6 max-w-6xl">
        <button
          onClick={() => setSelectedCustomer(null)}
          className="mb-6 px-4 py-2 text-jordy-blue hover:bg-blue-50 rounded-lg transition"
        >
          ← Back to Customers
        </button>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-start gap-6">
            <div className="p-4 bg-jordy-blue/10 rounded-lg">
              <User size={48} className="text-jordy-blue" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">
                {selectedCustomer.name}
              </h1>
              <p className="text-gray-600">{selectedCustomer.email}</p>
              <p className="text-gray-600">{selectedCustomer.phone}</p>
              <p className="text-sm text-gray-500 mt-2">
                Joined: {new Date(selectedCustomer.joinedAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-jordy-blue/10 to-periwinkle/10 rounded-lg p-4">
              <p className="text-sm text-gray-600">Total Visits</p>
              <p className="text-2xl font-bold text-gray-900">
                {selectedCustomer.stats.totalVisits}
              </p>
            </div>
            <div className="bg-gradient-to-br from-jordy-blue/10 to-periwinkle/10 rounded-lg p-4">
              <p className="text-sm text-gray-600">Total Stamps Earned</p>
              <p className="text-2xl font-bold text-gray-900">
                {selectedCustomer.stats.totalStampsEarned}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Loyalty Progress</h2>
            <div className="space-y-3">
              {selectedCustomer.loyaltyProgress.map((progress: any) => (
                <div
                  key={progress.cardId}
                  className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                >
                  <p className="font-semibold text-gray-900">{progress.cardName}</p>
                  <div className="mt-2 flex items-center gap-4">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-jordy-blue h-2 rounded-full transition-all"
                        style={{ width: `${(progress.currentValue / progress.maxValue) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                      {progress.currentValue}/{progress.maxValue}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Transactions</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                      Card
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                      Value
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                      Employee
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {selectedCustomer.recentTransactions.map((tx: any) => (
                    <tr key={tx.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">{tx.card}</td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            tx.type === 'earn'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-orange-100 text-orange-800'
                          }`}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                        {tx.value}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{tx.employee}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {new Date(tx.timestamp).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Customers</h1>
        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jordy-blue focus:border-transparent"
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-4">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Name
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Email
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Phone
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Loyalty Cards
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-600">
                  Loading customers...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-600">
                  No customers found
                </td>
              </tr>
            ) : (
              customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {customer.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{customer.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{customer.phone}</td>
                  <td className="px-6 py-4 text-sm">
                    {customer.loyaltyCards.length > 0 ? (
                      <span className="inline-block bg-jordy-blue/10 text-jordy-blue px-3 py-1 rounded-full text-xs font-semibold">
                        {customer.loyaltyCards.length}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button
                      onClick={() => handleViewDetail(customer.id)}
                      className="text-jordy-blue hover:text-periwinkle transition font-semibold"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

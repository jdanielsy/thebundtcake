import { useEffect, useState } from 'react';
import { apiClient } from '../services/api';
import { Users, Gift, TrendingUp, BarChart3, ArrowUpRight } from 'lucide-react';

interface Dashboard {
  summary: {
    newCustomersThisMonth: number;
    activeCustomers: number;
    stampsGivenThisMonth: number;
    redemptionsThisMonth: number;
  };
  topCustomers: Array<{
    id: string;
    name: string;
    stampsEarned: number;
    lastVisit: string;
  }>;
  period: {
    start: string;
    end: string;
  };
}

export const Dashboard = () => {
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const dashboard = await apiClient.getDashboard();
        setData(dashboard);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-jordy-blue"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          Error loading dashboard: {error}
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8">No data available</div>;
  }

  const StatCard = ({ icon: Icon, label, value, trend }: any) => (
    <div className="card bg-gradient-to-br from-white to-gray-50 hover:shadow-xl hover:scale-[1.03] transition-all duration-300 transform border-2 border-gray-100 hover:border-jordy-blue/30 group">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium group-hover:text-jordy-blue transition-colors">{label}</p>
          <p className="text-5xl font-bold bg-gradient-to-r from-jordy-blue to-periwinkle bg-clip-text text-transparent mt-3">{value}</p>
          {trend && (
            <div className="flex items-center gap-2 mt-3">
              <div className="flex items-center gap-1 px-3 py-1 bg-green-100 rounded-full">
                <ArrowUpRight size={14} className="text-green-600" />
                <span className="text-xs text-green-700 font-bold">{trend}%</span>
              </div>
            </div>
          )}
        </div>
        <div className="p-4 bg-gradient-to-br from-jordy-blue/20 to-periwinkle/20 rounded-2xl group-hover:scale-110 transition-transform duration-300 shadow-lg">
          <Icon className="text-jordy-blue" size={40} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-8 space-y-8 bg-gradient-to-br from-gray-50 via-white to-gray-50 min-h-screen">
      <div className="animate-fadeIn">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-jordy-blue to-periwinkle bg-clip-text text-transparent">
          📊 Dashboard
        </h1>
        <p className="text-gray-600 mt-3">
          <span className="font-semibold">📅 Period:</span> {new Date(data.period.start).toLocaleDateString('es-CL', { year: 'numeric', month: 'short', day: 'numeric' })} — {new Date(data.period.end).toLocaleDateString('es-CL', { year: 'numeric', month: 'short', day: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fadeIn">
        <StatCard
          icon={Users}
          label="👥 New Customers"
          value={data.summary.newCustomersThisMonth}
          trend="12"
        />
        <StatCard
          icon={Users}
          label="🔗 Active Customers"
          value={data.summary.activeCustomers}
        />
        <StatCard
          icon={TrendingUp}
          label="⭐ Stamps Given"
          value={data.summary.stampsGivenThisMonth}
        />
        <StatCard
          icon={Gift}
          label="🎁 Redemptions"
          value={data.summary.redemptionsThisMonth}
        />
      </div>

      <div className="card bg-gradient-to-br from-white to-gray-50 shadow-xl border-2 border-gray-100 hover:shadow-2xl transition-all duration-300 animate-fadeIn">
        <div className="flex items-center gap-4 mb-8 pb-6 border-b-2 border-gray-200">
          <div className="p-3 bg-gradient-to-br from-jordy-blue/20 to-periwinkle/20 rounded-xl shadow-lg">
            <BarChart3 size={28} className="text-jordy-blue" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-jordy-blue to-periwinkle bg-clip-text text-transparent">
            🏆 Top Customers
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200 bg-gradient-to-r from-jordy-blue/5 to-periwinkle/5">
                <th className="px-4 py-4 text-left text-sm font-bold text-gray-700">Customer</th>
                <th className="px-4 py-4 text-left text-sm font-bold text-gray-700">Stamps Earned</th>
                <th className="px-4 py-4 text-left text-sm font-bold text-gray-700">Last Visit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.topCustomers.map((customer, idx) => (
                <tr key={customer.id} className="hover:bg-gradient-to-r hover:from-jordy-blue/5 hover:to-periwinkle/5 transition-colors duration-200 group">
                  <td className="px-4 py-4 text-sm font-medium text-gray-900">
                    <span className="inline-flex items-center gap-3">
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-jordy-blue to-periwinkle text-white font-bold text-sm shadow-md group-hover:scale-110 transition-transform">
                        #{idx + 1}
                      </span>
                      <span className="font-semibold group-hover:text-jordy-blue transition-colors">{customer.name}</span>
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <span className="inline-block px-4 py-2 bg-gradient-to-r from-jordy-blue/10 to-periwinkle/10 text-jordy-blue rounded-full font-bold text-sm border border-jordy-blue/20 group-hover:border-jordy-blue/50 transition-colors">
                      ⭐ {customer.stampsEarned}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600 font-medium">
                    📅 {new Date(customer.lastVisit).toLocaleDateString('es-CL')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

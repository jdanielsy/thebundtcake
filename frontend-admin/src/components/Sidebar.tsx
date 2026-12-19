import { BarChart3, Users, Ticket, Gift, LogOut } from 'lucide-react';

interface SidebarProps {
  currentPage: 'dashboard' | 'customers' | 'loyalty-cards' | 'coupons';
  onNavigate: (page: 'dashboard' | 'customers' | 'loyalty-cards' | 'coupons') => void;
  onLogout: () => void;
}

export const Sidebar = ({ currentPage, onNavigate, onLogout }: SidebarProps) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'loyalty-cards', label: 'Loyalty Cards', icon: Gift },
    { id: 'coupons', label: 'Coupons', icon: Ticket },
  ];

  return (
    <aside className="w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white min-h-screen flex flex-col shadow-xl">
      <div className="p-6 border-b border-gray-700">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-jordy-blue to-periwinkle bg-clip-text text-transparent">
          The Bundt Cake
        </h2>
        <p className="text-xs text-gray-400 mt-2">Admin Dashboard</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id as any)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${
              currentPage === id
                ? 'bg-jordy-blue text-white shadow-lg'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-gray-700 hover:text-white rounded-lg transition-all font-medium"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

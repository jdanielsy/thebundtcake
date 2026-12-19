import { createContext, useContext, useEffect, useState } from 'react';
import { apiClient } from '../services/api';

interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  locationId: string;
  token: string;
  refreshToken: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('scanner_token');
    if (token) {
      apiClient.setToken(token);
      const storedUser = localStorage.getItem('scanner_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const data = await apiClient.login(email, password);
    apiClient.setToken(data.token);
    setUser(data);
    localStorage.setItem('scanner_user', JSON.stringify(data));
  };

  const logout = () => {
    apiClient.clearToken();
    setUser(null);
    localStorage.removeItem('scanner_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

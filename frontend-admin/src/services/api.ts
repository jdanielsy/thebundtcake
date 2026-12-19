const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export interface AuthResponse {
  id: string;
  email: string;
  fullName: string;
  user_type: string;
  business_id: string;
  token: string;
  refreshToken: string;
}

export interface DashboardData {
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

class ApiClient {
  private token: string | null = localStorage.getItem('token');

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  getToken() {
    return this.token;
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'API Error');
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string): Promise<AuthResponse> {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        userType: 'admin',
      }),
    });
    return data;
  }

  // Dashboard
  async getDashboard(locationId?: string): Promise<DashboardData> {
    const params = locationId ? `?locationId=${locationId}` : '';
    return this.request(`/admin/dashboard${params}`);
  }

  // Customers
  async getCustomers(limit: number = 20, offset: number = 0, search?: string) {
    const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (search) params.append('search', search);
    return this.request(`/admin/customers?${params}`);
  }

  async getCustomerDetail(customerId: string) {
    return this.request(`/admin/customers/${customerId}`);
  }

  // Loyalty Cards
  async getLoyaltyCards(locationId?: string) {
    const params = locationId ? `?locationId=${locationId}` : '';
    return this.request(`/admin/loyalty-cards${params}`);
  }

  // Coupons
  async createCoupon(data: {
    loyaltyCardId: string;
    title: string;
    description?: string;
    discountPercent?: number;
    discountFixed?: number;
    validUntil: string;
  }) {
    return this.request('/admin/coupons', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getCoupons(locationId?: string) {
    const params = locationId ? `?locationId=${locationId}` : '';
    return this.request(`/admin/coupons${params}`);
  }
}

export const apiClient = new ApiClient();

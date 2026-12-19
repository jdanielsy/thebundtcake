export const API_URL = 'http://localhost:3000/api';

interface LoginResponse {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  locationId: string;
  token: string;
  refreshToken: string;
}

interface ScanResponse {
  success: boolean;
  points: number;
  message: string;
}

interface ScanHistoryItem {
  id: string;
  customerId: string;
  customerName: string;
  qrCode: string;
  pointsGiven: number;
  timestamp: string;
}

class ApiClient {
  private token: string | null = typeof localStorage !== 'undefined'
    ? localStorage.getItem('scanner_token')
    : null;

  setToken(token: string): void {
    this.token = token;
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('scanner_token', token);
    }
  }

  clearToken(): void {
    this.token = null;
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('scanner_token');
    }
  }

  private async request(endpoint: string, options: RequestInit = {}): Promise<any> {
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

  async login(email: string, password: string): Promise<LoginResponse> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, userType: 'employee' }),
    });
  }

  async scanQR(qrCode: string, locationId: string): Promise<ScanResponse> {
    return this.request('/scanner/scan', {
      method: 'POST',
      body: JSON.stringify({ qrCode, locationId }),
    });
  }

  async getScanHistory(limit: number = 10): Promise<ScanHistoryItem[]> {
    return this.request(`/scanner/history?limit=${limit}`);
  }
}

export const apiClient = new ApiClient();

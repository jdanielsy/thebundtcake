export const API_URL = 'http://localhost:3000/api';

export const apiClient = {
  token: localStorage.getItem('scanner_token'),

  setToken(token) {
    this.token = token;
    localStorage.setItem('scanner_token', token);
  },

  clearToken() {
    this.token = null;
    localStorage.removeItem('scanner_token');
  },

  async login(email, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, userType: 'employee' }),
    });
    if (!res.ok) throw new Error('Login failed');
    return res.json();
  },

  async scanQR(qrCode, locationId) {
    const res = await fetch(`${API_URL}/scanner/scan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.token}`,
      },
      body: JSON.stringify({ qrCode, locationId }),
    });
    if (!res.ok) throw new Error('Scan failed');
    return res.json();
  },

  async getScanHistory(limit = 10) {
    const res = await fetch(`${API_URL}/scanner/history?limit=${limit}`, {
      headers: { Authorization: `Bearer ${this.token}` },
    });
    if (!res.ok) throw new Error('Failed to fetch history');
    return res.json();
  },
};

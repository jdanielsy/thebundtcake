// API Configuration
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Types
export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  dateOfBirth?: string;
  token: string;
  refreshToken: string;
}

export interface Wallet {
  loyaltyCards: Array<any>;
  qrCode: { code: string; value: string };
  availableCoupons: Array<any>;
}

// API Client
export const apiClient = {
  token: localStorage.getItem('token'),

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  },

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  },

  async login(phoneOrEmail: string, password: string) {
    // Detecta si es teléfono o email por el formato
    const isPhone = phoneOrEmail.startsWith('+') || /^\d{10,}$/.test(phoneOrEmail);

    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...(isPhone ? { phone: phoneOrEmail } : { email: phoneOrEmail }),
        password,
        userType: 'customer',
        locationId: 'cmxsq67160002eqxhbjzls6xk', // Location default
      }),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || 'Login failed');
    }
    return res.json();
  },

  async register(data: {
    fullName: string;
    phone: string;
    email?: string;
    password: string;
    locationId: string;
    userType: string;
  }) {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || 'Registration failed');
    }
    return res.json();
  },

  async getWallet() {
    const res = await fetch(`${API_URL}/customers/me/wallet`, {
      headers: { Authorization: `Bearer ${this.token}` },
    });
    if (!res.ok) throw new Error('Wallet fetch failed');
    return res.json();
  },

  async redeemCoupon(couponId: string) {
    const res = await fetch(`${API_URL}/customers/me/coupons/${couponId}/redeem`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.token}` },
    });
    if (!res.ok) throw new Error('Redeem failed');
    return res.json();
  },
};

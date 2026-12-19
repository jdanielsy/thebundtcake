import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { WalletService } from './wallet.service';

const prisma = new PrismaClient();

const JWT_SECRET = (process.env.JWT_SECRET || 'your-secret-key') as string;
const JWT_EXPIRY = (process.env.JWT_EXPIRY || '1h') as string;
const REFRESH_SECRET = (process.env.REFRESH_TOKEN_SECRET || 'your-refresh-secret') as string;
const REFRESH_EXPIRY = (process.env.REFRESH_TOKEN_EXPIRY || '7d') as string;

export class AuthService {
  // Generate JWT Token
  static generateToken(payload: any, expiresIn: string = JWT_EXPIRY): string {
    return (jwt.sign as any)(payload, JWT_SECRET, { expiresIn });
  }

  // Generate Refresh Token
  static generateRefreshToken(payload: any, expiresIn: string = REFRESH_EXPIRY): string {
    return (jwt.sign as any)(payload, REFRESH_SECRET, { expiresIn });
  }

  // Verify Token
  static verifyToken(token: string) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      return null;
    }
  }

  // Verify Refresh Token
  static verifyRefreshToken(token: string) {
    try {
      return jwt.verify(token, REFRESH_SECRET);
    } catch (error) {
      return null;
    }
  }

  // Hash Password
  static async hashPassword(password: string) {
    return bcrypt.hash(password, 10);
  }

  // Compare Password
  static async comparePassword(password: string, hash: string) {
    return bcrypt.compare(password, hash);
  }

  // Register Customer
  static async registerCustomer(data: {
    phone: string;
    fullName: string;
    email?: string;
    password: string;
    locationId: string;
  }) {
    // Check if customer already exists
    const existingCustomer = await prisma.customer.findUnique({
      where: {
        locationId_phone: {
          locationId: data.locationId,
          phone: data.phone,
        },
      },
    });

    if (existingCustomer) {
      throw new Error('Customer already exists with this phone number');
    }

    // Hash password
    const passwordHash = await this.hashPassword(data.password);

    // Create customer
    const customer = await prisma.customer.create({
      data: {
        phone: data.phone,
        fullName: data.fullName,
        email: data.email,
        passwordHash,
        locationId: data.locationId,
        active: true,
      },
    });

    // Generate QR Code for customer
    const qrCode = await prisma.qrCode.create({
      data: {
        customerId: customer.id,
        code: `THB_${customer.id.slice(0, 8).toUpperCase()}`,
        value: JSON.stringify({
          customer_id: customer.id,
          location_id: data.locationId,
          name: customer.fullName,
        }),
        isActive: true,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    });

    // Create wallets for iOS and Android
    const wallets = await WalletService.createWalletsForCustomer(customer.id, data.locationId);

    // Generate tokens
    const tokenPayload = {
      sub: customer.id,
      user_type: 'customer',
      email: customer.email,
      location_id: data.locationId,
    };

    const token = this.generateToken(tokenPayload);
    const refreshToken = this.generateRefreshToken(tokenPayload);

    return {
      id: customer.id,
      phone: customer.phone,
      fullName: customer.fullName,
      email: customer.email,
      token,
      refreshToken,
      qrCode: {
        code: qrCode.code,
        imageUrl: `${process.env.API_URL}/qr/image/${qrCode.code}`,
      },
      wallets,
    };
  }

  // Login Customer
  static async loginCustomer(data: { email?: string; phone?: string; password: string; locationId?: string }) {
    let customer;

    if (data.email) {
      customer = await prisma.customer.findFirst({
        where: { email: data.email },
      });
    } else if (data.phone && data.locationId) {
      customer = await prisma.customer.findUnique({
        where: {
          locationId_phone: {
            locationId: data.locationId,
            phone: data.phone,
          },
        },
      });
    }

    if (!customer) {
      throw new Error('Customer not found');
    }

    // Verify password
    const isPasswordValid = await this.comparePassword(data.password, customer.passwordHash || '');
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    // Generate tokens
    const tokenPayload = {
      sub: customer.id,
      user_type: 'customer',
      email: customer.email,
      location_id: customer.locationId,
    };

    const token = this.generateToken(tokenPayload);
    const refreshToken = this.generateRefreshToken(tokenPayload);

    return {
      id: customer.id,
      phone: customer.phone,
      fullName: customer.fullName,
      email: customer.email,
      user_type: 'customer',
      location_id: customer.locationId,
      token,
      refreshToken,
    };
  }

  // Login Employee
  static async loginEmployee(data: { email: string; password: string }) {
    const employee = await prisma.employee.findFirst({
      where: { email: data.email },
    });

    if (!employee) {
      throw new Error('Employee not found');
    }

    // Verify password
    const isPasswordValid = await this.comparePassword(data.password, employee.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    // Generate tokens
    const tokenPayload = {
      sub: employee.id,
      user_type: 'employee',
      email: employee.email,
      location_id: employee.locationId,
      business_id: employee.businessId,
    };

    const token = this.generateToken(tokenPayload);
    const refreshToken = this.generateRefreshToken(tokenPayload);

    return {
      id: employee.id,
      email: employee.email,
      fullName: employee.fullName,
      user_type: 'employee',
      location_id: employee.locationId,
      business_id: employee.businessId,
      token,
      refreshToken,
    };
  }

  // Login Admin
  static async loginAdmin(data: { email: string; password: string }) {
    const admin = await prisma.adminUser.findFirst({
      where: { email: data.email },
    });

    if (!admin) {
      throw new Error('Admin not found');
    }

    // Verify password
    const isPasswordValid = await this.comparePassword(data.password, admin.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    // Generate tokens
    const tokenPayload = {
      sub: admin.id,
      user_type: 'admin',
      email: admin.email,
      business_id: admin.businessId,
    };

    const token = this.generateToken(tokenPayload);
    const refreshToken = this.generateRefreshToken(tokenPayload);

    return {
      id: admin.id,
      email: admin.email,
      fullName: admin.fullName,
      user_type: 'admin',
      business_id: admin.businessId,
      token,
      refreshToken,
    };
  }

  // Refresh Token
  static async refreshToken(refreshToken: string) {
    const payload = this.verifyRefreshToken(refreshToken);

    if (!payload) {
      throw new Error('Invalid or expired refresh token');
    }

    const newTokenPayload = {
      sub: (payload as any).sub,
      user_type: (payload as any).user_type,
      email: (payload as any).email,
    };

    const newToken = this.generateToken(newTokenPayload);
    const newRefreshToken = this.generateRefreshToken(newTokenPayload);

    return {
      token: newToken,
      refreshToken: newRefreshToken,
    };
  }
}

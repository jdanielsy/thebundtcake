import { PrismaClient } from '@prisma/client';
import QRCode from 'qrcode';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

interface CustomerData {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
}

export interface WalletResponse {
  ios: {
    passUrl: string;
    passTypeId: string;
    downloadText: string;
  };
  android: {
    googlePayUrl: string;
    downloadText: string;
  };
}

export class WalletService {
  /**
   * Crear wallets en iOS y Android para un cliente
   * Se llama automáticamente cuando se registra un cliente
   */
  static async createWalletsForCustomer(customerId: string, locationId: string): Promise<WalletResponse> {
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      include: { location: true },
    });

    if (!customer) {
      throw new Error('Customer not found');
    }

    // Obtener QR del cliente
    const qrCode = await prisma.qrCode.findFirst({
      where: { customerId },
    });

    if (!qrCode) {
      throw new Error('QR Code not found for customer');
    }

    // Crear Apple Wallet Pass
    const iosWallet = await this.createAppleWalletPass(customer, qrCode.code);

    // Crear Google Pay Token
    const androidWallet = await this.createGoogleWalletToken(customer, qrCode.code);

    return {
      ios: {
        passUrl: `${process.env.API_URL}/wallets/pass/${customerId}.pkpass`,
        passTypeId: process.env.APPLE_PASS_TYPE_ID || 'pass.com.bundt-cake.loyalty',
        downloadText: '🍎 Agregar a Apple Wallet',
      },
      android: {
        googlePayUrl: `https://pay.google.com/gp/w/u/0/issuers/${process.env.GOOGLE_MERCHANT_ID}/objects/LOYALTY/${process.env.GOOGLE_MERCHANT_ID}.${customerId}`,
        downloadText: '🤖 Agregar a Google Pay',
      },
    };
  }

  /**
   * Crear Apple Wallet Pass (.pkpass)
   */
  private static async createAppleWalletPass(customer: CustomerData, qrCode: string): Promise<void> {
    const passData = {
      formatVersion: 1,
      passTypeIdentifier: process.env.APPLE_PASS_TYPE_ID || 'pass.com.bundt-cake.loyalty',
      serialNumber: uuidv4(),
      teamIdentifier: process.env.APPLE_TEAM_ID || 'TEAM123',
      organizationName: 'The Bundt Cake',
      description: 'Tarjeta de Lealtad - The Bundt Cake',
      logoText: '🍰 Bundt Cake',
      foregroundColor: 'rgb(146, 193, 233)',
      backgroundColor: 'rgb(233, 162, 178)',

      // Formato de código de barras
      barcodes: [
        {
          format: 'PKBarcodeFormatQR',
          message: qrCode,
          messageEncoding: 'iso-8859-1',
          altText: `Código: ${qrCode}`,
        },
      ],

      // Información general del cliente
      generic: {
        primaryFields: [
          {
            key: 'member',
            label: 'MIEMBRO',
            value: customer.fullName,
          },
        ],
        secondaryFields: [
          {
            key: 'points',
            label: 'PUNTOS',
            value: '0',
          },
        ],
        auxiliaryFields: [
          {
            key: 'phone',
            label: 'CONTACTO',
            value: customer.phone,
          },
        ],
      },

      // Información de respaldo
      backFields: [
        {
          key: 'benefits',
          label: 'BENEFICIOS',
          value: '• Acumula puntos en cada compra\n• Canjea cupones exclusivos\n• Ofertas especiales para miembros',
        },
        {
          key: 'terms',
          label: 'TÉRMINOS',
          value: 'Válido únicamente en The Bundt Cake. No transferible.',
        },
      ],
    };

    // Guardar en base de datos
    await prisma.walletPass.create({
      data: {
        customerId: customer.id,
        passType: 'loyalty',
        passData: passData as any,
        serialNumber: passData.serialNumber,
        signature: this.generateSignature(passData),
        passUrl: `${process.env.API_URL}/wallets/pass/${customer.id}.pkpass`,
        isActive: true,
      },
    });
  }

  /**
   * Crear Google Pay Token (JWT)
   */
  private static async createGoogleWalletToken(customer: CustomerData, qrCode: string): Promise<void> {
    const payload = {
      iss: process.env.GOOGLE_MERCHANT_ID,
      aud: 'google',
      origins: [process.env.APP_URL || 'https://bundt.local'],
      typ: 'savetogooglepay',
      payload: {
        loyaltyObjects: [
          {
            id: `${process.env.GOOGLE_MERCHANT_ID}.${customer.id}`,
            classId: `${process.env.GOOGLE_MERCHANT_ID}.loyalty_class`,
            state: 'ACTIVE',
            heroImage: {
              sourceUri: {
                uri: `${process.env.API_URL}/images/loyalty-hero.png`,
              },
            },
            textModulesData: [
              {
                header: 'CLIENTE DESDE',
                body: new Date().toLocaleDateString('es-CL'),
              },
            ],
            accountId: customer.id,
            accountDisplayName: customer.fullName,
            barcode: {
              type: 'QR_CODE',
              value: qrCode,
            },
            cardNumberLabel: 'ID',
            cardNumber: customer.id.slice(0, 12).toUpperCase(),
            points: {
              label: 'PUNTOS',
              balance: {
                int: 0,
              },
            },
          },
        ],
      },
    };

    // Firmar JWT
    const jwtToken = this.signJwt(payload);

    // Guardar en base de datos
    await prisma.walletToken.create({
      data: {
        customerId: customer.id,
        jwtToken,
        classId: `${process.env.GOOGLE_MERCHANT_ID}.loyalty_class`,
        objectId: `${process.env.GOOGLE_MERCHANT_ID}.${customer.id}`,
        walletUrl: `https://pay.google.com/gp/w/u/0/issuers/${process.env.GOOGLE_MERCHANT_ID}/objects/LOYALTY/${process.env.GOOGLE_MERCHANT_ID}.${customer.id}`,
        isActive: true,
      },
    });
  }

  /**
   * Generar firma para Apple Wallet
   */
  private static generateSignature(data: any): string {
    return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
  }

  /**
   * Firmar JWT para Google Pay
   */
  private static signJwt(payload: any): string {
    const secret = process.env.GOOGLE_MERCHANT_SECRET || 'dev-secret-key-for-google-pay';
    return jwt.sign(payload, secret, { algorithm: 'HS256', expiresIn: '1y' });
  }
}

import { PrismaClient } from '@prisma/client';
import QRCode from 'qrcode';

const prisma = new PrismaClient();

export class QrCodeService {
  /**
   * Crear QR del local
   * Se usa para que nuevos clientes se registren escaneando
   */
  static async createLocationQrCode(locationId: string): Promise<any> {
    // Verificar que el local existe
    const location = await prisma.location.findUnique({
      where: { id: locationId },
      include: { business: true },
    });

    if (!location) {
      throw new Error('Location not found');
    }

    // Generar código único
    const code = `BUNDT_${locationId.slice(0, 8).toUpperCase()}_${Date.now().toString(36).toUpperCase()}`;

    // URL de registro que se abrirá al escanear
    const registrationUrl = `${process.env.APP_URL}/register?locationId=${locationId}&business=${location.business.slug}`;

    // Guardar en BD
    const locationQrCode = await prisma.locationQrCode.create({
      data: {
        locationId,
        code,
        value: registrationUrl,
        registrationUrl,
        isActive: true,
      },
    });

    // Generar imagen PNG del QR
    const qrImage = await this.generateQrImage(registrationUrl);

    return {
      id: locationQrCode.id,
      code,
      location: {
        id: location.id,
        name: location.name,
        address: location.address,
      },
      registrationUrl,
      qrImage: {
        // En producción, guardar en S3/Cloud Storage
        // Por ahora, retornar base64
        base64: qrImage.toString('base64'),
        mimeType: 'image/png',
        size: '300x300',
      },
      createdAt: locationQrCode.createdAt,
      instructions: {
        es: 'Escanea este código con tu teléfono para registrarte y crear tu wallet de lealtad',
        en: 'Scan this code with your phone to sign up and create your loyalty wallet',
      },
    };
  }

  /**
   * Obtener QR del local
   */
  static async getLocationQrCode(locationId: string): Promise<any> {
    const locationQrCode = await prisma.locationQrCode.findFirst({
      where: {
        locationId,
        isActive: true,
      },
      include: {
        location: {
          include: { business: true },
        },
      },
    });

    if (!locationQrCode) {
      // Si no existe, crearlo
      return this.createLocationQrCode(locationId);
    }

    // Regenerar imagen QR
    const qrImage = await this.generateQrImage(locationQrCode.value);

    return {
      id: locationQrCode.id,
      code: locationQrCode.code,
      location: {
        id: locationQrCode.location.id,
        name: locationQrCode.location.name,
        address: locationQrCode.location.address,
      },
      registrationUrl: locationQrCode.registrationUrl,
      qrImage: {
        base64: qrImage.toString('base64'),
        mimeType: 'image/png',
        size: '300x300',
      },
      createdAt: locationQrCode.createdAt,
    };
  }

  /**
   * Obtener QR del cliente
   */
  static async getCustomerQrCode(customerId: string): Promise<any> {
    const qrCode = await prisma.qrCode.findFirst({
      where: {
        customerId,
        isActive: true,
      },
      include: {
        customer: {
          include: { location: true },
        },
      },
    });

    if (!qrCode) {
      throw new Error('QR Code not found for customer');
    }

    // Generar imagen QR
    const qrImage = await this.generateQrImage(qrCode.code);

    return {
      id: qrCode.id,
      code: qrCode.code,
      customer: {
        id: qrCode.customer.id,
        fullName: qrCode.customer.fullName,
        phone: qrCode.customer.phone,
      },
      location: {
        id: qrCode.customer.location.id,
        name: qrCode.customer.location.name,
      },
      qrImage: {
        base64: qrImage.toString('base64'),
        mimeType: 'image/png',
        size: '300x300',
      },
      createdAt: qrCode.createdAt,
      expiresAt: qrCode.expiresAt,
    };
  }

  /**
   * Generar imagen PNG de QR
   */
  static async generateQrImage(text: string, size: number = 300): Promise<Buffer> {
    try {
      const qrImage = await QRCode.toBuffer(text, {
        width: size,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'H',
      });

      return qrImage;
    } catch (error: any) {
      throw new Error(`Failed to generate QR image: ${error.message}`);
    }
  }

  /**
   * Generar SVG de QR (alternativa a PNG)
   */
  static async generateQrSvg(text: string, size: number = 300): Promise<string> {
    try {
      const qrSvg = await QRCode.toString(text, {
        width: size,
        margin: 2,
        errorCorrectionLevel: 'H',
        type: 'svg',
      });

      return qrSvg;
    } catch (error: any) {
      throw new Error(`Failed to generate QR SVG: ${error.message}`);
    }
  }

  /**
   * Validar QR Code
   * Verificar que el código existe y está activo
   */
  static async validateQrCode(code: string): Promise<any> {
    // Buscar en QR de clientes
    const customerQr = await prisma.qrCode.findUnique({
      where: { code },
      include: { customer: true },
    });

    if (customerQr) {
      return {
        type: 'customer',
        isValid: customerQr.isActive && (!customerQr.expiresAt || customerQr.expiresAt > new Date()),
        data: {
          customerId: customerQr.customer.id,
          customerName: customerQr.customer.fullName,
          phone: customerQr.customer.phone,
        },
      };
    }

    // Buscar en QR del local
    const locationQr = await prisma.locationQrCode.findUnique({
      where: { code },
      include: { location: true },
    });

    if (locationQr) {
      return {
        type: 'location',
        isValid: locationQr.isActive,
        data: {
          locationId: locationQr.location.id,
          locationName: locationQr.location.name,
          registrationUrl: locationQr.registrationUrl,
        },
      };
    }

    throw new Error('QR Code not found');
  }

  /**
   * Reactivar QR del cliente (si expiró)
   */
  static async reactivateCustomerQrCode(customerId: string): Promise<any> {
    const qrCode = await prisma.qrCode.findFirst({
      where: { customerId },
    });

    if (!qrCode) {
      throw new Error('QR Code not found for customer');
    }

    // Reactivar y extender expiración
    const updatedQr = await prisma.qrCode.update({
      where: { id: qrCode.id },
      data: {
        isActive: true,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 año
      },
      include: { customer: true },
    });

    const qrImage = await this.generateQrImage(updatedQr.code);

    return {
      code: updatedQr.code,
      isActive: updatedQr.isActive,
      expiresAt: updatedQr.expiresAt,
      qrImage: {
        base64: qrImage.toString('base64'),
        mimeType: 'image/png',
      },
    };
  }
}

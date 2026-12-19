import { Router, Request, Response } from 'express';
import { WalletService } from '../services/wallet.service';
import { QrCodeService } from '../services/qr-code.service';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// ==================== APPLE WALLET (iOS) ====================

/**
 * GET /wallets/pass/:customerId.pkpass
 * Descargar Apple Wallet Pass para iOS
 */
router.get('/pass/:customerId.pkpass', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;

    const walletPass = await prisma.walletPass.findFirst({
      where: { customerId, isActive: true },
    });

    if (!walletPass) {
      return res.status(404).json({ error: 'Wallet pass not found' });
    }

    // En producción, generar el archivo .pkpass real (ZIP firmado)
    // Por ahora, retornar JSON con instrucciones
    res.setHeader('Content-Type', 'application/vnd.apple.pkpass');
    res.setHeader('Content-Disposition', `attachment; filename="${customerId}.pkpass"`);

    // TODO: Generar archivo PKPass real usando jszip y certificados
    res.json({
      status: 'pending',
      message: 'PKPass generation is in development',
      data: walletPass.passData,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== GOOGLE PAY (Android) ====================

/**
 * GET /wallets/google-pay/:customerId
 * Redirigir a Google Pay para agregar tarjeta de lealtad
 */
router.get('/google-pay/:customerId', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;

    const walletToken = await prisma.walletToken.findFirst({
      where: { customerId, isActive: true },
    });

    if (!walletToken) {
      return res.status(404).json({ error: 'Wallet token not found' });
    }

    // Redirigir a Google Pay con JWT
    const googlePayUrl = `https://pay.google.com/gp/w/u/0/issuers/${process.env.GOOGLE_MERCHANT_ID}/objects/LOYALTY/${process.env.GOOGLE_MERCHANT_ID}.${customerId}`;

    res.redirect(googlePayUrl);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== QR CODES ====================

/**
 * GET /qr/image/:code
 * Descargar imagen PNG del QR Code
 */
router.get('/qr/image/:code', async (req: Request, res: Response) => {
  try {
    const { code } = req.params;

    // Validar que el código existe
    const qrCodeData = await QrCodeService.validateQrCode(code);

    if (!qrCodeData.isValid) {
      return res.status(400).json({ error: 'QR Code is invalid or expired' });
    }

    // Generar imagen
    const qrImage = await QrCodeService.generateQrImage(code);

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(qrImage);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * GET /qr/image-svg/:code
 * Descargar imagen SVG del QR Code
 */
router.get('/qr/image-svg/:code', async (req: Request, res: Response) => {
  try {
    const { code } = req.params;

    // Validar que el código existe
    const qrCodeData = await QrCodeService.validateQrCode(code);

    if (!qrCodeData.isValid) {
      return res.status(400).json({ error: 'QR Code is invalid or expired' });
    }

    // Generar SVG
    const qrSvg = await QrCodeService.generateQrSvg(code);

    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(qrSvg);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * GET /qr/validate/:code
 * Validar QR Code (verificar si existe y está activo)
 */
router.get('/qr/validate/:code', async (req: Request, res: Response) => {
  try {
    const { code } = req.params;
    const qrCodeData = await QrCodeService.validateQrCode(code);

    res.json(qrCodeData);
  } catch (error: any) {
    res.status(400).json({
      error: 'QR Code validation failed',
      message: error.message,
    });
  }
});

// ==================== LOCATION QR CODES ====================

/**
 * GET /locations/:locationId/qr-code
 * Obtener QR Code del local
 */
router.get('/locations/:locationId/qr-code', async (req: Request, res: Response) => {
  try {
    const { locationId } = req.params;
    const qrCode = await QrCodeService.getLocationQrCode(locationId);

    res.json(qrCode);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /locations/:locationId/qr-code
 * Crear nuevo QR Code para el local
 */
router.post('/locations/:locationId/qr-code', async (req: Request, res: Response) => {
  try {
    const { locationId } = req.params;

    // Verificar que el local existe
    const location = await prisma.location.findUnique({
      where: { id: locationId },
    });

    if (!location) {
      return res.status(404).json({ error: 'Location not found' });
    }

    const qrCode = await QrCodeService.createLocationQrCode(locationId);

    res.status(201).json(qrCode);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * GET /customers/:customerId/qr-code
 * Obtener QR Code del cliente
 */
router.get('/customers/:customerId/qr-code', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;
    const qrCode = await QrCodeService.getCustomerQrCode(customerId);

    res.json(qrCode);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * PUT /customers/:customerId/qr-code/reactivate
 * Reactivar QR Code del cliente (si expiró)
 */
router.put('/customers/:customerId/qr-code/reactivate', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;
    const qrCode = await QrCodeService.reactivateCustomerQrCode(customerId);

    res.json(qrCode);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== WALLETS ====================

/**
 * GET /customers/:customerId/wallets
 * Obtener información de wallets (iOS y Android) del cliente
 */
router.get('/customers/:customerId/wallets', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;

    // Verificar que el cliente existe
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const wallets = await WalletService.createWalletsForCustomer(customerId, customer.locationId);

    res.json(wallets);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /customers/:customerId/wallets/regenerate
 * Regenerar wallets del cliente
 */
router.post('/customers/:customerId/wallets/regenerate', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;

    // Verificar que el cliente existe
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Desactivar wallets anteriores
    await prisma.walletPass.updateMany({
      where: { customerId },
      data: { isActive: false },
    });

    await prisma.walletToken.updateMany({
      where: { customerId },
      data: { isActive: false },
    });

    // Crear nuevos wallets
    const wallets = await WalletService.createWalletsForCustomer(customerId, customer.locationId);

    res.json({
      message: 'Wallets regenerated successfully',
      wallets,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;

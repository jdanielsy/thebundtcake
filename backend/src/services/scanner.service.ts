import { PrismaClient } from '@prisma/client';
import { AuthService } from './auth.service';

const prisma = new PrismaClient();

export class ScannerService {
  // Scan QR and add stamp
  static async scanQR(data: {
    qrCode: string;
    employeeId: string;
    locationId: string;
  }) {
    // Find QR code
    const qrCode = await prisma.qrCode.findUnique({
      where: { code: data.qrCode },
      include: { customer: true },
    });

    if (!qrCode) {
      throw new Error('QR code not found');
    }

    if (!qrCode.isActive) {
      throw new Error('QR code is inactive');
    }

    if (qrCode.expiresAt && new Date() > qrCode.expiresAt) {
      throw new Error('QR code expired');
    }

    const customer = qrCode.customer;

    // Find active loyalty card for this location
    const loyaltyCard = await prisma.loyaltyCard.findFirst({
      where: {
        locationId: data.locationId,
        active: true,
      },
    });

    if (!loyaltyCard) {
      throw new Error('No active loyalty card for this location');
    }

    // Get current loyalty progress
    let progress = await prisma.customerLoyaltyProgress.findUnique({
      where: {
        customerId_loyaltyCardId: {
          customerId: customer.id,
          loyaltyCardId: loyaltyCard.id,
        },
      },
    });

    // If no progress, create it
    if (!progress) {
      progress = await prisma.customerLoyaltyProgress.create({
        data: {
          customerId: customer.id,
          loyaltyCardId: loyaltyCard.id,
          currentValue: 0,
          redeemsCount: 0,
        },
      });
    }

    // Parse rule config
    const ruleConfig = loyaltyCard.ruleConfig as any;
    const stampsPerPurchase = ruleConfig.stamps_per_purchase || 1;
    const maxStamps = ruleConfig.max_stamps || 10;
    const rewardAt = ruleConfig.reward_at || maxStamps;

    // Calculate new value
    const previousValue = progress.currentValue;
    let newValue = previousValue + stampsPerPurchase;
    let rewardUnlocked = false;

    // Check if reward is unlocked
    if (newValue >= rewardAt && previousValue < rewardAt) {
      rewardUnlocked = true;
    }

    // Cap at max value
    if (newValue > maxStamps) {
      newValue = maxStamps;
    }

    // Create transaction
    const transaction = await prisma.transaction.create({
      data: {
        customerId: customer.id,
        loyaltyCardId: loyaltyCard.id,
        employeeId: data.employeeId,
        locationId: data.locationId,
        valueGiven: stampsPerPurchase,
        transactionType: 'earn',
        metadata: {
          qr_code: data.qrCode,
          description: 'Escaneo en tienda',
        },
      },
    });

    // Update progress
    await prisma.customerLoyaltyProgress.update({
      where: {
        customerId_loyaltyCardId: {
          customerId: customer.id,
          loyaltyCardId: loyaltyCard.id,
        },
      },
      data: {
        currentValue: newValue,
      },
    });

    return {
      success: true,
      customer: {
        id: customer.id,
        name: customer.fullName,
        phone: customer.phone,
      },
      loyaltyCard: {
        id: loyaltyCard.id,
        name: loyaltyCard.name,
        type: loyaltyCard.type,
        previousValue,
        newValue,
        maxValue: maxStamps,
      },
      message: `✓ Sello sumado (${newValue}/${maxStamps})`,
      rewardUnlocked,
      transactionId: transaction.id,
    };
  }

  // Undo transaction
  static async undoTransaction(data: {
    transactionId: string;
    employeeId: string;
  }) {
    // Find transaction
    const transaction = await prisma.transaction.findUnique({
      where: { id: data.transactionId },
    });

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    // Only employee who made it can undo (or admin, but we'll simplify)
    if (transaction.employeeId !== data.employeeId) {
      throw new Error('You can only undo your own transactions');
    }

    // Get current progress
    const progress = await prisma.customerLoyaltyProgress.findUnique({
      where: {
        customerId_loyaltyCardId: {
          customerId: transaction.customerId,
          loyaltyCardId: transaction.loyaltyCardId,
        },
      },
    });

    if (!progress) {
      throw new Error('Progress not found');
    }

    // Calculate new value
    const newValue = Math.max(0, progress.currentValue - transaction.valueGiven);

    // Update progress
    await prisma.customerLoyaltyProgress.update({
      where: {
        customerId_loyaltyCardId: {
          customerId: transaction.customerId,
          loyaltyCardId: transaction.loyaltyCardId,
        },
      },
      data: {
        currentValue: newValue,
      },
    });

    // Delete transaction
    await prisma.transaction.delete({
      where: { id: data.transactionId },
    });

    return {
      success: true,
      message: 'Transaction undone',
    };
  }

  // Get session info
  static async getSessionInfo(employeeId: string) {
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      include: {
        location: true,
        business: true,
      },
    });

    if (!employee) {
      throw new Error('Employee not found');
    }

    return {
      valid: true,
      employeeId: employee.id,
      employeeName: employee.fullName,
      location: {
        id: employee.location.id,
        name: employee.location.name,
      },
      business: {
        id: employee.business.id,
        name: employee.business.name,
      },
      sessionStarted: new Date(),
      timeRemainingMinutes: 480,
    };
  }

  // Get transaction history
  static async getTransactionHistory(employeeId: string, limit: number = 10) {
    const transactions = await prisma.transaction.findMany({
      where: {
        employeeId: employeeId,
        transactionType: 'earn',
      },
      include: {
        customer: { select: { fullName: true } },
        loyaltyCard: { select: { name: true } },
      },
      orderBy: {
        timestamp: 'desc',
      },
      take: limit,
    });

    return {
      success: true,
      transactions: transactions.map((t) => ({
        transactionId: t.id,
        customerName: t.customer?.fullName || 'Unknown',
        cardName: t.loyaltyCard?.name || 'Unknown',
        pointsAdded: t.valueGiven,
        timestamp: t.timestamp,
      })),
      total: transactions.length,
    };
  }
}

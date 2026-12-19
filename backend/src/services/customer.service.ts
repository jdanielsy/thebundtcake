import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class CustomerService {
  // Get customer profile
  static async getProfile(customerId: string) {
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      include: {
        location: {
          include: {
            business: true,
          },
        },
      },
    });

    if (!customer) {
      throw new Error('Customer not found');
    }

    return {
      id: customer.id,
      phone: customer.phone,
      fullName: customer.fullName,
      email: customer.email,
      dateOfBirth: customer.dateOfBirth,
      location: {
        id: customer.location.id,
        name: customer.location.name,
        business: {
          id: customer.location.business.id,
          name: customer.location.business.name,
        },
      },
      joinedAt: customer.createdAt,
    };
  }

  // Get complete wallet
  static async getWallet(customerId: string) {
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      include: {
        location: true,
        loyaltyProgress: {
          include: {
            loyaltyCard: true,
          },
        },
        qrCodes: {
          where: { isActive: true },
        },
        coupons: {
          include: {
            coupon: true,
          },
        },
      },
    });

    if (!customer) {
      throw new Error('Customer not found');
    }

    // Build loyalty cards with progress
    const loyaltyCards = customer.loyaltyProgress.map((progress) => ({
      id: progress.loyaltyCard.id,
      name: progress.loyaltyCard.name,
      description: progress.loyaltyCard.description,
      type: progress.loyaltyCard.type,
      currentValue: progress.currentValue,
      maxValue: (progress.loyaltyCard.ruleConfig as any).max_stamps || 10,
      progressPercent: Math.round(
        (progress.currentValue / ((progress.loyaltyCard.ruleConfig as any).max_stamps || 10)) * 100
      ),
      redeemCount: progress.redeemsCount,
    }));

    // Build available coupons
    const availableCoupons = customer.coupons
      .filter((cc) => cc.status === 'available')
      .map((cc) => ({
        id: cc.coupon.id,
        title: cc.coupon.title,
        description: cc.coupon.description,
        discountPercent: cc.coupon.discountPercent,
        discountFixed: cc.coupon.discountFixed,
        validUntil: cc.coupon.validUntil,
        status: cc.status,
      }));

    // Build redeemed coupons
    const redeemedCoupons = customer.coupons
      .filter((cc) => cc.status === 'redeemed')
      .map((cc) => ({
        id: cc.coupon.id,
        title: cc.coupon.title,
        redeemedAt: cc.redeemedAt,
      }));

    // Build QR code
    const qrCode = customer.qrCodes[0];

    return {
      customer: {
        id: customer.id,
        name: customer.fullName,
        phone: customer.phone,
        email: customer.email,
      },
      location: {
        id: customer.location.id,
        name: customer.location.name,
      },
      loyaltyCards,
      qrCode: qrCode
        ? {
            id: qrCode.id,
            code: qrCode.code,
            value: qrCode.value,
            expiresAt: qrCode.expiresAt,
          }
        : null,
      availableCoupons,
      redeemedCoupons,
      stats: {
        totalVisits: customer.loyaltyProgress.reduce((sum, p) => sum + p.redeemsCount, 0),
        joinedAt: customer.createdAt,
      },
    };
  }

  // Get transaction history
  static async getTransactionHistory(customerId: string, limit: number = 50, offset: number = 0) {
    const transactions = await prisma.transaction.findMany({
      where: { customerId },
      include: {
        loyaltyCard: true,
        employee: true,
        location: true,
      },
      orderBy: { timestamp: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await prisma.transaction.count({
      where: { customerId },
    });

    return {
      data: transactions.map((t) => ({
        id: t.id,
        loyaltyCard: t.loyaltyCard.name,
        value: t.valueGiven,
        type: t.transactionType,
        location: t.location.name,
        employee: t.employee?.fullName || 'System',
        timestamp: t.timestamp,
      })),
      total,
      limit,
      offset,
    };
  }

  // Redeem coupon
  static async redeemCoupon(customerId: string, couponId: string) {
    const customerCoupon = await prisma.customerCoupon.findUnique({
      where: {
        customerId_couponId: {
          customerId,
          couponId,
        },
      },
      include: { coupon: true },
    });

    if (!customerCoupon) {
      throw new Error('Coupon not found for this customer');
    }

    if (customerCoupon.status !== 'available') {
      throw new Error(`Coupon is ${customerCoupon.status}`);
    }

    // Check if expired
    if (customerCoupon.coupon.validUntil < new Date()) {
      throw new Error('Coupon expired');
    }

    // Mark as redeemed
    const updated = await prisma.customerCoupon.update({
      where: {
        customerId_couponId: {
          customerId,
          couponId,
        },
      },
      data: {
        status: 'redeemed',
        redeemedAt: new Date(),
      },
      include: { coupon: true },
    });

    return {
      id: updated.id,
      coupon: {
        id: updated.coupon.id,
        title: updated.coupon.title,
        discountPercent: updated.coupon.discountPercent,
        discountFixed: updated.coupon.discountFixed,
      },
      status: updated.status,
      redeemedAt: updated.redeemedAt,
      message: `Cupón "${updated.coupon.title}" canjeado exitosamente`,
    };
  }
}

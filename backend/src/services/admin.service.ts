import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class AdminService {
  // Get dashboard overview
  static async getDashboard(businessId: string, locationId?: string) {
    // Count metrics
    const startOfMonth = new Date();
    startOfMonth.setDate(1);

    const whereClause = locationId
      ? { locationId }
      : { location: { businessId } };

    const newCustomers = await prisma.customer.count({
      where: {
        ...whereClause,
        createdAt: { gte: startOfMonth },
      },
    });

    const activeCustomers = await prisma.customer.count({
      where: { ...whereClause, active: true },
    });

    const transactions = await prisma.transaction.findMany({
      where: {
        ...whereClause,
        timestamp: { gte: startOfMonth },
      },
    });

    const stampsGiven = transactions
      .filter((t) => t.transactionType === 'earn')
      .reduce((sum, t) => sum + t.valueGiven, 0);

    const redemptions = transactions.filter(
      (t) => t.transactionType === 'redeem'
    ).length;

    // Top customers
    const topCustomersData = await prisma.customerLoyaltyProgress.findMany({
      where: {
        loyaltyCard: {
          ...(locationId
            ? { locationId }
            : { location: { businessId } }),
        },
      },
      include: {
        customer: true,
      },
      orderBy: { currentValue: 'desc' },
      take: 5,
    });

    const topCustomers = topCustomersData.map((p) => ({
      id: p.customer.id,
      name: p.customer.fullName,
      stampsEarned: p.currentValue,
      lastVisit: p.lastUpdated,
    }));

    return {
      summary: {
        newCustomersThisMonth: newCustomers,
        activeCustomers,
        stampsGivenThisMonth: stampsGiven,
        redemptionsThisMonth: redemptions,
      },
      topCustomers,
      period: {
        start: startOfMonth,
        end: new Date(),
      },
    };
  }

  // Get customers list
  static async getCustomers(
    businessId: string,
    locationId?: string,
    limit: number = 20,
    offset: number = 0,
    search?: string
  ) {
    const whereClause = locationId
      ? { locationId }
      : { location: { businessId } };

    const searchWhere = search
      ? {
          OR: [
            { fullName: { contains: search, mode: 'insensitive' as const } },
            { phone: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const customers = await prisma.customer.findMany({
      where: {
        ...whereClause,
        ...searchWhere,
      },
      include: {
        loyaltyProgress: {
          include: {
            loyaltyCard: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await prisma.customer.count({
      where: {
        ...whereClause,
        ...searchWhere,
      },
    });

    return {
      data: customers.map((c) => ({
        id: c.id,
        name: c.fullName,
        phone: c.phone,
        email: c.email,
        loyaltyCards: c.loyaltyProgress.map((p) => ({
          cardId: p.loyaltyCard.id,
          cardName: p.loyaltyCard.name,
          currentValue: p.currentValue,
          maxValue: (p.loyaltyCard.ruleConfig as any).max_stamps || 10,
        })),
        joinedAt: c.createdAt,
      })),
      total,
      limit,
      offset,
    };
  }

  // Get customer detail
  static async getCustomerDetail(customerId: string) {
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      include: {
        loyaltyProgress: {
          include: {
            loyaltyCard: true,
          },
        },
      },
    });

    if (!customer) {
      throw new Error('Customer not found');
    }

    const transactions = await prisma.transaction.findMany({
      where: { customerId },
      include: {
        loyaltyCard: true,
        employee: true,
      },
      orderBy: { timestamp: 'desc' },
      take: 20,
    });

    return {
      id: customer.id,
      name: customer.fullName,
      phone: customer.phone,
      email: customer.email,
      dateOfBirth: customer.dateOfBirth,
      joinedAt: customer.createdAt,
      loyaltyProgress: customer.loyaltyProgress.map((p) => ({
        cardId: p.loyaltyCard.id,
        cardName: p.loyaltyCard.name,
        currentValue: p.currentValue,
        maxValue: (p.loyaltyCard.ruleConfig as any).max_stamps || 10,
        redeemsCount: p.redeemsCount,
      })),
      recentTransactions: transactions.map((t) => ({
        id: t.id,
        card: t.loyaltyCard.name,
        value: t.valueGiven,
        type: t.transactionType,
        employee: t.employee?.fullName || 'System',
        timestamp: t.timestamp,
      })),
      stats: {
        totalVisits: transactions.filter((t) => t.transactionType === 'earn')
          .length,
        totalStampsEarned: transactions
          .filter((t) => t.transactionType === 'earn')
          .reduce((sum, t) => sum + t.valueGiven, 0),
      },
    };
  }

  // Get loyalty cards
  static async getLoyaltyCards(businessId: string, locationId?: string) {
    const whereClause = locationId
      ? { locationId }
      : { location: { businessId } };

    const cards = await prisma.loyaltyCard.findMany({
      where: whereClause,
      include: {
        customerProgress: true,
        coupons: true,
      },
    });

    return {
      data: cards.map((card) => ({
        id: card.id,
        name: card.name,
        description: card.description,
        type: card.type,
        ruleConfig: card.ruleConfig,
        activeCustomers: card.customerProgress.length,
        couponsAvailable: card.coupons.length,
        active: card.active,
        createdAt: card.createdAt,
      })),
    };
  }

  // Create coupon
  static async createCoupon(data: {
    loyaltyCardId: string;
    title: string;
    description?: string;
    discountPercent?: number;
    discountFixed?: number;
    validUntil: Date;
  }) {
    // Verify loyalty card exists
    const card = await prisma.loyaltyCard.findUnique({
      where: { id: data.loyaltyCardId },
    });

    if (!card) {
      throw new Error('Loyalty card not found');
    }

    // Create coupon
    const coupon = await prisma.coupon.create({
      data: {
        loyaltyCardId: data.loyaltyCardId,
        title: data.title,
        description: data.description,
        discountPercent: data.discountPercent,
        discountFixed: data.discountFixed,
        validFrom: new Date(),
        validUntil: data.validUntil,
        active: true,
      },
    });

    // Assign to all active customers of this card
    const customers = await prisma.customerLoyaltyProgress.findMany({
      where: { loyaltyCardId: data.loyaltyCardId },
    });

    for (const customer of customers) {
      await prisma.customerCoupon.create({
        data: {
          customerId: customer.customerId,
          couponId: coupon.id,
          status: 'available',
        },
      });
    }

    return {
      id: coupon.id,
      title: coupon.title,
      discountPercent: coupon.discountPercent,
      discountFixed: coupon.discountFixed,
      validUntil: coupon.validUntil,
      assignedTo: customers.length,
      message: `Coupon created and assigned to ${customers.length} customers`,
    };
  }

  // Get coupons
  static async getCoupons(businessId: string, locationId?: string) {
    const whereClause = locationId
      ? { loyaltyCard: { locationId } }
      : { loyaltyCard: { location: { businessId } } };

    const coupons = await prisma.coupon.findMany({
      where: whereClause,
      include: {
        loyaltyCard: true,
        customerCoupons: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      data: coupons.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        discountPercent: c.discountPercent,
        discountFixed: c.discountFixed,
        validUntil: c.validUntil,
        active: c.active,
        loyaltyCard: c.loyaltyCard.name,
        redeemedCount: c.customerCoupons.filter(
          (cc) => cc.status === 'redeemed'
        ).length,
        totalAssigned: c.customerCoupons.length,
        createdAt: c.createdAt,
      })),
    };
  }
}

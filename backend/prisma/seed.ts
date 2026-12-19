const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Business
  const business = await prisma.business.create({
    data: {
      name: 'The Bundt Cake',
      slug: 'the-bundt-cake',
      logoUrl: 'https://example.com/logo.png',
      subscriptionTier: 'premium',
    },
  });
  console.log(`✓ Business created: ${business.name}`);

  // Create Location (The Bundt Cake - Matriz)
  const locationMain = await prisma.location.create({
    data: {
      businessId: business.id,
      name: 'The Bundt Cake - Matriz',
      address: 'Calle Principal 123, Ciudad, País',
      latitude: -33.8688,
      longitude: -51.2093,
      phone: '+56 9 1234 5678',
      email: 'matriz@thebundtcake.com',
      active: true,
    },
  });
  console.log(`✓ Location created: ${locationMain.name}`);

  // Create Location (Bizcochería - Secundaria)
  const locationSecondary = await prisma.location.create({
    data: {
      businessId: business.id,
      name: 'Bizcochería',
      address: 'Calle Secundaria 456, Ciudad, País',
      latitude: -33.8700,
      longitude: -51.2100,
      phone: '+56 9 8765 4321',
      email: 'bizcocheria@thebundtcake.com',
      active: true,
    },
  });
  console.log(`✓ Location created: ${locationSecondary.name}`);

  // Create Admin User
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.adminUser.create({
    data: {
      businessId: business.id,
      email: 'admin@thebundtcake.com',
      passwordHash: adminPasswordHash,
      fullName: 'Admin The Bundt Cake',
      role: 'owner',
      active: true,
    },
  });
  console.log(`✓ Admin user created: ${adminUser.email}`);

  // Create Employees
  const employeePasswordHash = await bcrypt.hash('empleado123', 10);

  const employee1 = await prisma.employee.create({
    data: {
      businessId: business.id,
      locationId: locationMain.id,
      email: 'juan@thebundtcake.com',
      passwordHash: employeePasswordHash,
      fullName: 'Juan García',
      phone: '+56 9 1111 1111',
      role: 'scanner',
      active: true,
    },
  });
  console.log(`✓ Employee created: ${employee1.fullName}`);

  const employee2 = await prisma.employee.create({
    data: {
      businessId: business.id,
      locationId: locationSecondary.id,
      email: 'sofia@thebundtcake.com',
      passwordHash: employeePasswordHash,
      fullName: 'Sofía López',
      phone: '+56 9 2222 2222',
      role: 'scanner',
      active: true,
    },
  });
  console.log(`✓ Employee created: ${employee2.fullName}`);

  // Create Loyalty Cards
  const loyaltyCard = await prisma.loyaltyCard.create({
    data: {
      locationId: locationMain.id,
      name: 'Sellos por Compra',
      description: 'Acumula 1 sello por cada compra. Al completar 10 sellos, gana una recompensa.',
      type: 'stamps',
      ruleConfig: {
        stamps_per_purchase: 1,
        max_stamps: 10,
        reward_at: 10,
      },
      active: true,
    },
  });
  console.log(`✓ Loyalty card created: ${loyaltyCard.name}`);

  // Create Customers
  const customerPasswordHash = await bcrypt.hash('cliente123', 10);

  const customer1 = await prisma.customer.create({
    data: {
      locationId: locationMain.id,
      email: 'maria@email.com',
      phone: '+56912345678',
      fullName: 'María González',
      passwordHash: customerPasswordHash,
      dateOfBirth: new Date('1990-05-15'),
      active: true,
    },
  });
  console.log(`✓ Customer created: ${customer1.fullName}`);

  const customer2 = await prisma.customer.create({
    data: {
      locationId: locationMain.id,
      email: 'carlos@email.com',
      phone: '+56923456789',
      fullName: 'Carlos López',
      passwordHash: customerPasswordHash,
      dateOfBirth: new Date('1985-08-22'),
      active: true,
    },
  });
  console.log(`✓ Customer created: ${customer2.fullName}`);

  // Create QR Codes
  const qr1 = await prisma.qrCode.create({
    data: {
      customerId: customer1.id,
      code: `THB_${customer1.id.slice(0, 8).toUpperCase()}`,
      value: JSON.stringify({
        customer_id: customer1.id,
        location_id: locationMain.id,
        name: customer1.fullName,
      }),
      isActive: true,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });
  console.log(`✓ QR code created: ${qr1.code}`);

  const qr2 = await prisma.qrCode.create({
    data: {
      customerId: customer2.id,
      code: `THB_${customer2.id.slice(0, 8).toUpperCase()}`,
      value: JSON.stringify({
        customer_id: customer2.id,
        location_id: locationMain.id,
        name: customer2.fullName,
      }),
      isActive: true,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });
  console.log(`✓ QR code created: ${qr2.code}`);

  // Create Customer Loyalty Progress
  const progress1 = await prisma.customerLoyaltyProgress.create({
    data: {
      customerId: customer1.id,
      loyaltyCardId: loyaltyCard.id,
      currentValue: 8,
      redeemsCount: 1,
    },
  });
  console.log(`✓ Loyalty progress created for ${customer1.fullName}: ${progress1.currentValue}/10 sellos`);

  const progress2 = await prisma.customerLoyaltyProgress.create({
    data: {
      customerId: customer2.id,
      loyaltyCardId: loyaltyCard.id,
      currentValue: 3,
      redeemsCount: 0,
    },
  });
  console.log(`✓ Loyalty progress created for ${customer2.fullName}: ${progress2.currentValue}/10 sellos`);

  // Create Coupons
  const coupon1 = await prisma.coupon.create({
    data: {
      loyaltyCardId: loyaltyCard.id,
      title: 'Descuento 15% OFF',
      description: '15% de descuento en tu próxima compra',
      discountPercent: 15,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      active: true,
    },
  });
  console.log(`✓ Coupon created: ${coupon1.title}`);

  const coupon2 = await prisma.coupon.create({
    data: {
      loyaltyCardId: loyaltyCard.id,
      title: 'Postre Gratis',
      description: 'Un postre gratis en tu próxima visita',
      discountFixed: 15.99,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      active: true,
    },
  });
  console.log(`✓ Coupon created: ${coupon2.title}`);

  // Create Customer Coupons
  await prisma.customerCoupon.create({
    data: {
      customerId: customer1.id,
      couponId: coupon1.id,
      status: 'available',
    },
  });

  await prisma.customerCoupon.create({
    data: {
      customerId: customer1.id,
      couponId: coupon2.id,
      status: 'available',
    },
  });

  await prisma.customerCoupon.create({
    data: {
      customerId: customer2.id,
      couponId: coupon1.id,
      status: 'available',
    },
  });
  console.log(`✓ Customer coupons assigned`);

  // Create some transactions
  await prisma.transaction.create({
    data: {
      customerId: customer1.id,
      loyaltyCardId: loyaltyCard.id,
      employeeId: employee1.id,
      locationId: locationMain.id,
      valueGiven: 1,
      transactionType: 'earn',
      metadata: { description: 'Compra en tienda' },
    },
  });

  console.log(`\n✨ Database seeded successfully!`);
  console.log(`\n📋 Test Credentials:`);
  console.log(`  Admin: admin@thebundtcake.com / admin123`);
  console.log(`  Employee: juan@thebundtcake.com / empleado123`);
  console.log(`  Customer: maria@email.com / cliente123 (Phone: +56912345678)`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

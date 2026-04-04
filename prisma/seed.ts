import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('password123', salt);

  // 1. Create Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@zorvyn.com' },
    update: {},
    create: { email: 'admin@zorvyn.com', passwordHash, role: 'ADMIN' },
  });

  // 2. Create Analyst
  await prisma.user.upsert({
    where: { email: 'analyst@zorvyn.com' },
    update: {},
    create: { email: 'analyst@zorvyn.com', passwordHash, role: 'ANALYST' },
  });

  // 3. Create Viewer
  await prisma.user.upsert({
    where: { email: 'viewer@zorvyn.com' },
    update: {},
    create: { email: 'viewer@zorvyn.com', passwordHash, role: 'VIEWER' },
  });

  // 4. Create Financial Records (Assigned to Admin)
  await prisma.financialRecord.createMany({
    data: [
      { amount: 5000.00, type: 'INCOME', category: 'Software Client', date: new Date('2026-04-01'), createdBy: admin.id },
      { amount: 1200.50, type: 'EXPENSE', category: 'Server Hosting', date: new Date('2026-04-02'), createdBy: admin.id },
      { amount: 300.00, type: 'EXPENSE', category: 'Marketing', date: new Date('2026-04-03'), createdBy: admin.id },
      { amount: 8000.00, type: 'INCOME', category: 'Consulting', date: new Date('2026-04-04'), createdBy: admin.id },
      { amount: 150.00, type: 'EXPENSE', category: 'Office Supplies', date: new Date('2026-04-05'), createdBy: admin.id },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
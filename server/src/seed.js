/**
 * Creates a default admin account.
 * Run: node src/seed.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@hirehero.co.uk';
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log('Admin already exists:', email);
    return;
  }
  const password = await bcrypt.hash('HireHero2024!', 12);
  await prisma.user.create({
    data: {
      businessName: 'Hire Hero HQ',
      contactName: 'Admin',
      email,
      password,
      phone: '0800 000 0000',
      businessType: 'OTHER',
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin created');
  console.log('   Email:', email);
  console.log('   Password: HireHero2024!');
}

main().finally(() => prisma.$disconnect());

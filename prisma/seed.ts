import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const password123 = await bcrypt.hash('password123', 10);

  console.log('🌱 Starting seed...');

  // 1. Create Core Business (United Energy Company)
  const business = await prisma.coreBusiness.upsert({
    where: { id: '11111111-1111-1111-1111-111111111111' }, // Fixed UUID for reproducibility
    update: {},
    create: {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'United Energy Company',
      email: 'info@united-energy.com',
      phone: '+967-777-000-000',
      address: 'Sana\'a, Yemen',
      taxNumber: 'TAX-123456789'
    }
  });
  console.log('✅ Business created:', business.name);

  // 2. Create Stations
  const stationData = [
    { name: 'Dahamiya Station', type: 'generation_distribution', hasGenerators: true, hasSolar: false },
    { name: 'Sabaliya Station', type: 'generation_distribution', hasGenerators: true, hasSolar: false },
    { name: 'Jamal Station', type: 'generation_distribution', hasGenerators: true, hasSolar: false },
    { name: 'Ghalil Station', type: 'generation_distribution', hasGenerators: true, hasSolar: false },
    { name: 'Central Station', type: 'generation_distribution', hasGenerators: true, hasSolar: false },
    { name: 'Sabah School Solar', type: 'solar', hasGenerators: false, hasSolar: true },
    { name: 'Omar School Solar', type: 'solar', hasGenerators: false, hasSolar: true },
    { name: 'Osama School Solar', type: 'solar', hasGenerators: false, hasSolar: true },
    { name: 'Ashbal Al-Quds Solar', type: 'solar', hasGenerators: false, hasSolar: true },
    { name: 'Abbasi Building Solar', type: 'solar', hasGenerators: false, hasSolar: true }
  ];

  for (const st of stationData) {
    await prisma.coreStation.create({
      data: {
        businessId: business.id,
        name: st.name,
        type: st.type,
        hasGenerators: st.hasGenerators,
        hasSolar: st.hasSolar,
        location: 'Sana\'a'
      }
    });
  }
  console.log(`✅ ${stationData.length} Stations created.`);

  // 3. Create Roles
  const rolesData = [
    { code: 'OWNER', name: 'Owner', description: 'Full access to everything' },
    { code: 'ADMIN', name: 'Administrator', description: 'System administrator' },
    { code: 'ACCOUNTANT', name: 'Accountant', description: 'Financial access' },
    { code: 'COLLECTOR', name: 'Collector', description: 'Can collect payments' },
    { code: 'READER', name: 'Meter Reader', description: 'Can read meters' },
    { code: 'VIEWER', name: 'Viewer', description: 'Read only access' }
  ];

  const rolesMap = new Map();

  for (const r of rolesData) {
    const role = await prisma.coreRole.upsert({
      where: { code: r.code },
      update: {},
      create: {
        businessId: business.id,
        code: r.code,
        name: r.name,
        description: r.description,
        isSystem: true
      }
    });
    rolesMap.set(r.code, role.id);
  }
  console.log(`✅ ${rolesData.length} Roles created.`);

  // 4. Create Users
  // Admin User
  await prisma.coreUser.upsert({
    where: { email: 'admin@power.com' },
    update: { passwordHash: hashedPassword },
    create: {
      businessId: business.id,
      email: 'admin@power.com',
      username: 'admin',
      name: 'System Admin',
      passwordHash: hashedPassword,
      scopeType: 'business', // Full Scope
      isOwner: true,
      isActive: true
    }
  });

  // Assign Admin Role to Admin User
  const adminUser = await prisma.coreUser.findUnique({ where: { email: 'admin@power.com' } });
  if (adminUser) {
    await prisma.coreUserRole.createMany({
      data: [
        { userId: adminUser.id, roleId: rolesMap.get('OWNER') },
        { userId: adminUser.id, roleId: rolesMap.get('ADMIN') }
      ],
      skipDuplicates: true
    });
  }
  console.log('✅ Admin User created.');

  // 5. Chart of Accounts (Basic Structure)
  // 1-Assets, 2-Liabilities, 3-Equity, 4-Revenue, 5-Expenses
  const rootAccounts = [
    { code: '1', name: 'Assets', type: 'asset', nature: 'debit' },
    { code: '2', name: 'Liabilities', type: 'liability', nature: 'credit' },
    { code: '3', name: 'Equity', type: 'equity', nature: 'credit' },
    { code: '4', name: 'Revenue', type: 'revenue', nature: 'credit' },
    { code: '5', name: 'Expenses', type: 'expense', nature: 'debit' }
  ];

  for (const ra of rootAccounts) {
    await prisma.coreAccount.upsert({
      where: {
        businessId_code: { businessId: business.id, code: ra.code }
      },
      update: {},
      create: {
        businessId: business.id,
        code: ra.code,
        name: ra.name,
        type: ra.type,
        nature: ra.nature,
        level: 1,
        isParent: true,
        isActive: true
      }
    });
  }
  console.log('✅ Chart of Accounts initialized.');

  console.log('🚀 Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient, Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Helper function to generate random dates
function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Helper function to generate random number in range
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Helper function to generate random decimal
function randomDecimal(min: number, max: number, decimals = 2): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

async function main() {
  console.log('🌱 Starting comprehensive seed...');

  const hashedPassword = await bcrypt.hash('admin123', 10);
  const password123 = await bcrypt.hash('password123', 10);

  // ==================== 1. CORE BUSINESS & ORGANIZATION ====================
  
  // Create Business (merged with Company - they are the same)
  const business = await prisma.coreBusiness.upsert({
    where: { id: '11111111-1111-1111-1111-111111111111' },
    update: {},
    create: {
      id: '11111111-1111-1111-1111-111111111111',
      code: 'UEC001',
      name: 'شركة الطاقة المتحدة',
      nameAr: 'شركة الطاقة المتحدة',
      nameEn: 'United Energy Company',
      legalName: 'United Energy Company Ltd.',
      email: 'info@united-energy.com',
      phone: '+967-777-000-000',
      address: 'شارع الزبيري، صنعاء، اليمن',
      city: 'صنعاء',
      country: 'اليمن',
      taxNumber: 'TAX-123456789',
      registrationNumber: 'REG-2024-001',
      fiscalYearStart: 1,
      defaultCurrency: 'YER',
      timezone: 'Asia/Aden',
      isActive: true,
      settings: {
        currency: 'YER',
        timezone: 'Asia/Aden',
        fiscalYearStart: 1,
        language: 'ar'
      }
    }
  });
  console.log('✅ Business/Company created');

  // Create Branches
  const branchNames = [
    { code: 'BR001', nameAr: 'الفرع الرئيسي', nameEn: 'Main Branch', city: 'صنعاء' },
    { code: 'BR002', nameAr: 'فرع الحديدة', nameEn: 'Hodeidah Branch', city: 'الحديدة' },
    { code: 'BR003', nameAr: 'فرع تعز', nameEn: 'Taiz Branch', city: 'تعز' },
    { code: 'BR004', nameAr: 'فرع إب', nameEn: 'Ibb Branch', city: 'إب' }
  ];

  const branches = [];
  for (const branchData of branchNames) {
    const branch = await prisma.coreBranch.upsert({
      where: { businessId_code: { businessId: business.id, code: branchData.code } },
      update: {},
      create: {
        businessId: business.id,
        code: branchData.code,
        nameAr: branchData.nameAr,
        nameEn: branchData.nameEn,
        region: branchData.city,
        city: branchData.city,
        address: `${branchData.city}, اليمن`,
        phone: `+967-777-000-${branchData.code.slice(-1)}`,
        email: `${branchData.code.toLowerCase()}@united-energy.com`,
        isActive: true
      }
    });
    branches.push(branch);
  }
  console.log(`✅ ${branches.length} Branches created`);

  // ==================== 2. USERS & ROLES ====================

  const rolesData = [
    { code: 'OWNER', name: 'المالك', nameEn: 'Owner', description: 'صلاحيات كاملة' },
    { code: 'ADMIN', name: 'مدير النظام', nameEn: 'Administrator', description: 'إدارة النظام' },
    { code: 'ACCOUNTANT', name: 'محاسب', nameEn: 'Accountant', description: 'الوصول المالي' },
    { code: 'COLLECTOR', name: 'محصل', nameEn: 'Collector', description: 'جمع المدفوعات' },
    { code: 'READER', name: 'قارئ عدادات', nameEn: 'Meter Reader', description: 'قراءة العدادات' },
    { code: 'TECHNICIAN', name: 'فني', nameEn: 'Technician', description: 'الصيانة والإصلاح' },
    { code: 'VIEWER', name: 'مشاهد', nameEn: 'Viewer', description: 'قراءة فقط' }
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
  console.log(`✅ ${rolesData.length} Roles created`);

  // Create Users
  const usersData = [
    { username: 'admin', email: 'admin@power.com', name: 'مدير النظام', roleCodes: ['OWNER', 'ADMIN'], isOwner: true },
    { username: 'accountant1', email: 'accountant1@power.com', name: 'أحمد المحاسب', roleCodes: ['ACCOUNTANT'] },
    { username: 'collector1', email: 'collector1@power.com', name: 'محمد المحصل', roleCodes: ['COLLECTOR'] },
    { username: 'collector2', email: 'collector2@power.com', name: 'علي المحصل', roleCodes: ['COLLECTOR'] },
    { username: 'reader1', email: 'reader1@power.com', name: 'خالد القارئ', roleCodes: ['READER'] },
    { username: 'technician1', email: 'technician1@power.com', name: 'سعيد الفني', roleCodes: ['TECHNICIAN'] },
    { username: 'technician2', email: 'technician2@power.com', name: 'يوسف الفني', roleCodes: ['TECHNICIAN'] }
  ];

  const users = [];
  for (const userData of usersData) {
    const user = await prisma.coreUser.upsert({
      where: { email: userData.email },
      update: { passwordHash: userData.username === 'admin' ? hashedPassword : password123 },
      create: {
        businessId: business.id,
        email: userData.email,
        username: userData.username,
        name: userData.name,
        passwordHash: userData.username === 'admin' ? hashedPassword : password123,
        scopeType: 'business',
        isOwner: userData.isOwner || false,
        isActive: true
      }
    });

    // Assign roles
    for (const roleCode of userData.roleCodes) {
      const roleId = rolesMap.get(roleCode);
      if (roleId) {
        await prisma.coreUserRole.upsert({
          where: { userId_roleId: { userId: user.id, roleId: roleId } },
          update: {},
          create: {
            userId: user.id,
            roleId: roleId
          }
        });
      }
    }
    users.push(user);
  }
  console.log(`✅ ${users.length} Users created`);

  // Link users to branches via UserScopes
  const adminUser = users.find(u => u.username === 'admin');
  if (adminUser) {
    // Admin gets access to all branches via business scope
    const adminRoleId = rolesMap.get('ADMIN');
    if (adminRoleId) {
      await prisma.coreUserScope.upsert({
        where: {
          userId_scopeType_scopeId: {
            userId: adminUser.id,
            scopeType: 'business',
            scopeId: business.id
          }
        },
        update: {},
        create: {
          userId: adminUser.id,
          scopeType: 'business',
          scopeId: business.id,
          roleId: adminRoleId,
          canView: true,
          canCreate: true,
          canEdit: true,
          canDelete: true,
          canApprove: true,
          isPrimary: true,
          isActive: true
        }
      });
    }
  }

  // Link other users to specific branches
  const accountantUser = users.find(u => u.username === 'accountant1');
  if (accountantUser && branches.length > 0) {
    const accountantRoleId = rolesMap.get('ACCOUNTANT');
    if (accountantRoleId) {
      // Accountant gets access to first 2 branches
      for (let i = 0; i < Math.min(2, branches.length); i++) {
        await prisma.coreUserScope.upsert({
          where: {
            userId_scopeType_scopeId: {
              userId: accountantUser.id,
              scopeType: 'branch',
              scopeId: branches[i].id
            }
          },
          update: {},
          create: {
            userId: accountantUser.id,
            scopeType: 'branch',
            scopeId: branches[i].id,
            roleId: accountantRoleId,
            canView: true,
            canCreate: true,
            canEdit: true,
            canDelete: false,
            canApprove: false,
            isPrimary: i === 0,
            isActive: true
          }
        });
      }
    }
  }

  // Link collectors to specific branches
  const collector1 = users.find(u => u.username === 'collector1');
  if (collector1 && branches.length > 0) {
    const collectorRoleId = rolesMap.get('COLLECTOR');
    if (collectorRoleId) {
      await prisma.coreUserScope.upsert({
        where: {
          userId_scopeType_scopeId: {
            userId: collector1.id,
            scopeType: 'branch',
            scopeId: branches[0].id
          }
        },
        update: {},
        create: {
          userId: collector1.id,
          scopeType: 'branch',
          scopeId: branches[0].id,
          roleId: collectorRoleId,
          canView: true,
          canCreate: true,
          canEdit: true,
          canDelete: false,
          canApprove: false,
          isPrimary: true,
          isActive: true
        }
      });
    }
  }

  const collector2 = users.find(u => u.username === 'collector2');
  if (collector2 && branches.length > 1) {
    const collectorRoleId = rolesMap.get('COLLECTOR');
    if (collectorRoleId) {
      await prisma.coreUserScope.upsert({
        where: {
          userId_scopeType_scopeId: {
            userId: collector2.id,
            scopeType: 'branch',
            scopeId: branches[1].id
          }
        },
        update: {},
        create: {
          userId: collector2.id,
          scopeType: 'branch',
          scopeId: branches[1].id,
          roleId: collectorRoleId,
          canView: true,
          canCreate: true,
          canEdit: true,
          canDelete: false,
          canApprove: false,
          isPrimary: true,
          isActive: true
        }
      });
    }
  }

  console.log(`✅ User-Branch connections created via UserScopes`);

  // ==================== 3. STATIONS ====================

  const stationData = [
    { name: 'محطة الدهمية', nameEn: 'Dahamiya Station', type: 'generation_distribution', hasGenerators: true, hasSolar: false, branchCode: 'BR001' },
    { name: 'محطة الصباحية', nameEn: 'Sabaliya Station', type: 'generation_distribution', hasGenerators: true, hasSolar: false, branchCode: 'BR001' },
    { name: 'محطة جمال', nameEn: 'Jamal Station', type: 'generation_distribution', hasGenerators: true, hasSolar: false, branchCode: 'BR001' },
    { name: 'محطة غليل', nameEn: 'Ghalil Station', type: 'generation_distribution', hasGenerators: true, hasSolar: false, branchCode: 'BR002' },
    { name: 'المحطة المركزية', nameEn: 'Central Station', type: 'generation_distribution', hasGenerators: true, hasSolar: false, branchCode: 'BR001' },
    { name: 'مدرسة صباح الشمسية', nameEn: 'Sabah School Solar', type: 'solar', hasGenerators: false, hasSolar: true, branchCode: 'BR001' },
    { name: 'مدرسة عمر الشمسية', nameEn: 'Omar School Solar', type: 'solar', hasGenerators: false, hasSolar: true, branchCode: 'BR001' },
    { name: 'مدرسة أسامة الشمسية', nameEn: 'Osama School Solar', type: 'solar', hasGenerators: false, hasSolar: true, branchCode: 'BR002' },
    { name: 'أشبال القدس الشمسية', nameEn: 'Ashbal Al-Quds Solar', type: 'solar', hasGenerators: false, hasSolar: true, branchCode: 'BR003' },
    { name: 'مبنى العباسي الشمسي', nameEn: 'Abbasi Building Solar', type: 'solar', hasGenerators: false, hasSolar: true, branchCode: 'BR001' }
  ];

  const stations = [];
  for (const st of stationData) {
    const branch = branches.find(b => b.code === st.branchCode);
    const station = await prisma.coreStation.create({
      data: {
        businessId: business.id,
        branchId: branch?.id,
        name: st.name,
        type: st.type,
        hasGenerators: st.hasGenerators,
        hasSolar: st.hasSolar,
        location: 'صنعاء',
        latitude: new Prisma.Decimal(15.3694 + randomDecimal(-0.1, 0.1, 6)),
        longitude: new Prisma.Decimal(44.1910 + randomDecimal(-0.1, 0.1, 6)),
        isActive: true
      }
    });
    stations.push(station);
  }
  console.log(`✅ ${stations.length} Stations created`);

  // Create Generators for stations with generators
  const generatorStations = stations.filter(s => s.hasGenerators);
  let generatorCounter = 1;
  for (const station of generatorStations) {
    const generatorCount = randomInt(2, 5);
    for (let i = 1; i <= generatorCount; i++) {
      const code = `GEN-${String(generatorCounter).padStart(4, '0')}`;
      const serialNumber = `SN-${String(generatorCounter).padStart(6, '0')}`;
      generatorCounter++;
      
      const existing = await prisma.coreGenerator.findFirst({
        where: {
          stationId: station.id,
          code: code
        }
      });

      if (!existing) {
        await prisma.coreGenerator.create({
          data: {
            stationId: station.id,
            code: code,
            capacityKw: new Prisma.Decimal(randomInt(500, 2000)), // kW
            manufacturer: ['Cummins', 'Caterpillar', 'Perkins', 'Deutz'][randomInt(0, 3)],
            model: `Model-${randomInt(100, 999)}`,
            serialNumber: serialNumber,
            purchaseDate: randomDate(new Date(2020, 0, 1), new Date(2023, 11, 31)),
            status: 'active'
          }
        });
      }
    }
  }
  console.log('✅ Generators created');

  // Create Solar Stations
  const solarStations = stations.filter(s => s.hasSolar);
  for (let idx = 0; idx < solarStations.length; idx++) {
    const station = solarStations[idx];
    const code = `SOL-${String(idx + 1).padStart(3, '0')}`;
    const existing = await prisma.coreSolarStation.findFirst({
      where: {
        businessId: business.id,
        stationId: station.id
      }
    });

    if (!existing) {
      await prisma.coreSolarStation.create({
        data: {
          businessId: business.id,
          stationId: station.id,
          name: station.name + ' - Solar',
          code: code,
          totalCapacityKw: new Prisma.Decimal(randomInt(50, 500)) // kW
        }
      });
    }
  }
  console.log('✅ Solar Stations created');

  // ==================== 4. CHART OF ACCOUNTS ====================

  const rootAccounts = [
    { code: '1', name: 'الأصول', nameEn: 'Assets', type: 'asset', nature: 'debit' },
    { code: '2', name: 'الخصوم', nameEn: 'Liabilities', type: 'liability', nature: 'credit' },
    { code: '3', name: 'حقوق الملكية', nameEn: 'Equity', type: 'equity', nature: 'credit' },
    { code: '4', name: 'الإيرادات', nameEn: 'Revenue', type: 'revenue', nature: 'credit' },
    { code: '5', name: 'المصروفات', nameEn: 'Expenses', type: 'expense', nature: 'debit' }
  ];

  const accountsMap = new Map();
  for (const ra of rootAccounts) {
    const account = await prisma.coreAccount.upsert({
      where: { businessId_code: { businessId: business.id, code: ra.code } },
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
    accountsMap.set(ra.code, account.id);
  }

  // Create sub-accounts
  const subAccounts = [
    { code: '1.1', name: 'النقدية', nameEn: 'Cash', type: 'asset', nature: 'debit', parentCode: '1' },
    { code: '1.2', name: 'الحسابات البنكية', nameEn: 'Bank Accounts', type: 'asset', nature: 'debit', parentCode: '1' },
    { code: '1.3', name: 'الذمم المدينة', nameEn: 'Accounts Receivable', type: 'asset', nature: 'debit', parentCode: '1' },
    { code: '1.4', name: 'المخزون', nameEn: 'Inventory', type: 'asset', nature: 'debit', parentCode: '1' },
    { code: '1.5', name: 'الأصول الثابتة', nameEn: 'Fixed Assets', type: 'asset', nature: 'debit', parentCode: '1' },
    { code: '2.1', name: 'الذمم الدائنة', nameEn: 'Accounts Payable', type: 'liability', nature: 'credit', parentCode: '2' },
    { code: '2.2', name: 'القروض', nameEn: 'Loans', type: 'liability', nature: 'credit', parentCode: '2' },
    { code: '4.1', name: 'إيرادات الخدمات', nameEn: 'Service Revenue', type: 'revenue', nature: 'credit', parentCode: '4' },
    { code: '4.2', name: 'إيرادات أخرى', nameEn: 'Other Revenue', type: 'revenue', nature: 'credit', parentCode: '4' },
    { code: '5.1', name: 'مصروفات التشغيل', nameEn: 'Operating Expenses', type: 'expense', nature: 'debit', parentCode: '5' },
    { code: '5.2', name: 'مصروفات الصيانة', nameEn: 'Maintenance Expenses', type: 'expense', nature: 'debit', parentCode: '5' },
    { code: '5.3', name: 'مصروفات الوقود', nameEn: 'Fuel Expenses', type: 'expense', nature: 'debit', parentCode: '5' }
  ];

  for (const acc of subAccounts) {
    const parent = await prisma.coreAccount.findUnique({
      where: { businessId_code: { businessId: business.id, code: acc.parentCode } }
    });
    if (parent) {
      await prisma.coreAccount.upsert({
        where: { businessId_code: { businessId: business.id, code: acc.code } },
        update: {},
        create: {
          businessId: business.id,
          code: acc.code,
          name: acc.name,
          type: acc.type,
          nature: acc.nature,
          parentId: parent.id,
          level: 2,
          isParent: false,
          isActive: true
        }
      });
    }
  }
  console.log('✅ Chart of Accounts created');

  // ==================== 5. CUSTOMERS & BILLING ====================

  // Create Tariffs
  const tariffs = [
    { code: 'RES-001', name: 'سكني', nameEn: 'Residential', type: 'residential', rate: 25.5 },
    { code: 'COM-001', name: 'تجاري', nameEn: 'Commercial', type: 'commercial', rate: 35.0 },
    { code: 'IND-001', name: 'صناعي', nameEn: 'Industrial', type: 'industrial', rate: 45.5 },
    { code: 'GOV-001', name: 'حكومي', nameEn: 'Government', type: 'government', rate: 20.0 }
  ];

  const tariffsMap = new Map();
  for (const tariff of tariffs) {
    const t = await prisma.coreTariff.upsert({
      where: { code: tariff.code },
      update: {
        name: tariff.name,
        type: tariff.type,
        rate: new Prisma.Decimal(tariff.rate),
        isActive: true
      },
      create: {
        code: tariff.code,
        name: tariff.name,
        type: tariff.type,
        rate: new Prisma.Decimal(tariff.rate),
        isActive: true
      }
    });
    tariffsMap.set(tariff.type, t.id);
  }
  console.log('✅ Tariffs created');

  // Create Meters
  const meters = [];
  for (let i = 1; i <= 200; i++) {
    const station = stations[randomInt(0, stations.length - 1)];
    const serialNumber = `MTR-${String(i).padStart(6, '0')}`;
    const meter = await prisma.coreMeter.upsert({
      where: { serialNumber: serialNumber },
      update: {},
      create: {
        stationId: station.id,
        serialNumber: serialNumber,
        type: ['smart', 'traditional'][randomInt(0, 1)],
        model: ['ABB', 'Schneider', 'Siemens', 'Landis+Gyr'][randomInt(0, 3)] + `-${randomInt(100, 999)}`,
        installDate: randomDate(new Date(2020, 0, 1), new Date(2024, 11, 31)),
        status: 'active'
      }
    });
    meters.push(meter);
  }
  console.log(`✅ ${meters.length} Meters created`);

  // Create Customers
  const customerNames = [
    { name: 'أحمد محمد علي', type: 'residential' },
    { name: 'محمد عبدالله حسن', type: 'residential' },
    { name: 'فاطمة سالم أحمد', type: 'residential' },
    { name: 'خالد يوسف محمد', type: 'residential' },
    { name: 'مؤسسة التجارة العامة', type: 'commercial' },
    { name: 'مطعم الشام', type: 'commercial' },
    { name: 'مصنع الألبان', type: 'industrial' },
    { name: 'مستشفى السلام', type: 'government' },
    { name: 'مدرسة النور', type: 'government' },
    { name: 'مكتبة المعرفة', type: 'commercial' }
  ];

  const customers = [];
  for (let i = 0; i < 500; i++) {
    const customerType = ['residential', 'commercial', 'industrial', 'government'][randomInt(0, 3)];
    const nameIndex = i < customerNames.length ? i : randomInt(0, customerNames.length - 1);
    const baseName = customerNames[nameIndex]?.name || `عميل ${i + 1}`;
    
    const meter = meters[randomInt(0, meters.length - 1)];
    const tariffId = tariffsMap.get(customerType);
    const customerNumber = `CUST-${String(i + 1).padStart(6, '0')}`;
    // Assign customer to a random branch
    const branch = branches[randomInt(0, branches.length - 1)];

    const customer = await prisma.coreCustomer.upsert({
      where: { customerNumber: customerNumber },
      update: {},
      create: {
        businessId: business.id,
        branchId: branch?.id,
        customerNumber: customerNumber,
        name: baseName,
        customerType: customerType,
        idType: 'national_id',
        idNumber: `${randomInt(100000, 999999)}`,
        mobile: `+967-7${randomInt(10000000, 99999999)}`,
        email: `customer${i + 1}@example.com`,
        address: `شارع ${randomInt(1, 100)}, صنعاء`,
        city: 'صنعاء',
        district: ['الزبيري', 'التعاون', 'الصافية', 'السبعين'][randomInt(0, 3)],
        meterId: meter.id,
        tariffId: tariffId,
        status: ['active', 'active', 'active', 'suspended'][randomInt(0, 3)],
        creditLimit: new Prisma.Decimal(randomInt(50000, 500000)),
        isSubsidized: customerType === 'residential' && randomInt(0, 1) === 1
      }
    });
    customers.push(customer);

    // Create customer component
    await prisma.coreCustomerComponent.create({
      data: {
        customerId: customer.id,
        meterSerialNumber: meter.serialNumber,
        meterType: meter.type,
        breakerSerial: `BRK-${randomInt(1000, 9999)}`,
        sealNumber: `SEAL-${randomInt(100, 999)}`
      }
    });
  }
  console.log(`✅ ${customers.length} Customers created`);

  // ==================== 6. INVENTORY SYSTEM ====================

  // Create Units
  const units = [
    { code: 'PCS', name: 'قطعة', nameEn: 'Piece', isBase: true },
    { code: 'KG', name: 'كيلوغرام', nameEn: 'Kilogram', isBase: true },
    { code: 'L', name: 'لتر', nameEn: 'Liter', isBase: true },
    { code: 'M', name: 'متر', nameEn: 'Meter', isBase: true },
    { code: 'BOX', name: 'صندوق', nameEn: 'Box', isBase: false },
    { code: 'CARTON', name: 'كرتون', nameEn: 'Carton', isBase: false }
  ];

  const unitsMap = new Map();
  for (const unit of units) {
    const u = await prisma.inv_units.upsert({
      where: { businessId_code: { businessId: business.id, code: unit.code } },
      update: {},
      create: {
        businessId: business.id,
        code: unit.code,
        name: unit.name,
        nameEn: unit.nameEn,
        isBase: unit.isBase,
        conversionFactor: new Prisma.Decimal(1)
      }
    });
    unitsMap.set(unit.code, u.id);
  }
  console.log('✅ Units created');

  // Create Categories
  const categories = [
    { code: 'FUEL', name: 'وقود', parent: null },
    { code: 'SPARE', name: 'قطع غيار', parent: null },
    { code: 'TOOLS', name: 'أدوات', parent: null },
    { code: 'ELEC', name: 'كهربائيات', parent: null },
    { code: 'SPARE-ENG', name: 'قطع محرك', parent: 'SPARE' },
    { code: 'SPARE-GEN', name: 'قطع مولد', parent: 'SPARE' },
    { code: 'TOOLS-HAND', name: 'أدوات يدوية', parent: 'TOOLS' },
    { code: 'TOOLS-POWER', name: 'أدوات كهربائية', parent: 'TOOLS' }
  ];

  const categoriesMap = new Map();
  for (const cat of categories) {
    const parentId = cat.parent ? categoriesMap.get(cat.parent) : null;
    const category = await prisma.inv_categories.upsert({
      where: { businessId_code: { businessId: business.id, code: cat.code } },
      update: {},
      create: {
        businessId: business.id,
        code: cat.code,
        name: cat.name,
        parentId: parentId,
        level: cat.parent ? 2 : 1,
        isActive: true
      }
    });
    categoriesMap.set(cat.code, category.id);
  }
  console.log('✅ Categories created');

  // Create Warehouses
  const warehouses = [];
  const warehouseData = [
    { code: 'WH-MAIN', name: 'المستودع الرئيسي', type: 'main', branchCode: 'BR001' },
    { code: 'WH-SPARE', name: 'مستودع قطع الغيار', type: 'sub', branchCode: 'BR001' },
    { code: 'WH-FUEL', name: 'مستودع الوقود', type: 'sub', branchCode: 'BR001' },
    { code: 'WH-TOOLS', name: 'مستودع الأدوات', type: 'sub', branchCode: 'BR001' }
  ];

  for (const wh of warehouseData) {
    const branch = branches.find(b => b.code === wh.branchCode);
    const station = stations.find(s => s.branchId === branch?.id);
    
    const warehouse = await prisma.inv_warehouses.upsert({
      where: { businessId_code: { businessId: business.id, code: wh.code } },
      update: {},
      create: {
        businessId: business.id,
        branchId: branch?.id,
        stationId: station?.id,
        code: wh.code,
        name: wh.name,
        type: wh.type,
        location: 'صنعاء',
        address: `مستودع ${wh.name}, صنعاء`,
        isActive: true,
        allowNegative: false
      }
    });
    warehouses.push(warehouse);
  }
  console.log('✅ Warehouses created');

  // Create Items
  const items = [];
  const itemData = [
    { code: 'FUEL-DIESEL', name: 'ديزل', category: 'FUEL', unit: 'L', cost: 800 },
    { code: 'FUEL-BENZ', name: 'بنزين', category: 'FUEL', unit: 'L', cost: 1200 },
    { code: 'SPARE-OIL-FILTER', name: 'فلتر زيت', category: 'SPARE-ENG', unit: 'PCS', cost: 15000 },
    { code: 'SPARE-AIR-FILTER', name: 'فلتر هواء', category: 'SPARE-ENG', unit: 'PCS', cost: 8000 },
    { code: 'SPARE-BELT', name: 'سير', category: 'SPARE-ENG', unit: 'PCS', cost: 25000 },
    { code: 'SPARE-BATTERY', name: 'بطارية', category: 'SPARE-GEN', unit: 'PCS', cost: 150000 },
    { code: 'TOOL-WRENCH', name: 'مفتاح ربط', category: 'TOOLS-HAND', unit: 'PCS', cost: 5000 },
    { code: 'TOOL-DRILL', name: 'مثقاب', category: 'TOOLS-POWER', unit: 'PCS', cost: 80000 },
    { code: 'ELEC-CABLE', name: 'كابل كهربائي', category: 'ELEC', unit: 'M', cost: 2000 },
    { code: 'ELEC-SWITCH', name: 'مفتاح كهربائي', category: 'ELEC', unit: 'PCS', cost: 3000 }
  ];

  for (const item of itemData) {
    const categoryId = categoriesMap.get(item.category);
    const unitId = unitsMap.get(item.unit);
    
    if (categoryId && unitId) {
      const invItem = await prisma.inv_items.upsert({
        where: { businessId_code: { businessId: business.id, code: item.code } },
        update: {},
        create: {
          businessId: business.id,
          code: item.code,
          name: item.name,
          categoryId: categoryId,
          unitId: unitId,
          minimumStock: new Prisma.Decimal(randomInt(10, 50)),
          maximumStock: new Prisma.Decimal(randomInt(100, 500)),
          reorderPoint: new Prisma.Decimal(randomInt(20, 80)),
          isActive: true
        }
      });
      items.push(invItem);

      // Create inventory for each warehouse
      for (const warehouse of warehouses) {
        const quantity = randomInt(0, 200);
        if (quantity > 0) {
          const existing = await prisma.inv_inventory.findFirst({
            where: {
              itemId: invItem.id,
              warehouseId: warehouse.id,
              locationId: null,
              batchNumber: null,
              serialNumber: null
            }
          });

          if (existing) {
            await prisma.inv_inventory.update({
              where: { id: existing.id },
              data: {
                quantity: new Prisma.Decimal(quantity),
                unitCost: new Prisma.Decimal(item.cost),
                totalCost: new Prisma.Decimal(quantity * item.cost)
              }
            });
          } else {
            await prisma.inv_inventory.create({
              data: {
                itemId: invItem.id,
                warehouseId: warehouse.id,
                quantity: new Prisma.Decimal(quantity),
                unitCost: new Prisma.Decimal(item.cost),
                totalCost: new Prisma.Decimal(quantity * item.cost)
              }
            });
          }
        }
      }
    }
  }
  console.log(`✅ ${items.length} Items created with inventory`);

  // Create Suppliers
  const suppliers = [];
  const supplierNames = [
    'مؤسسة الوقود الوطنية',
    'شركة قطع الغيار المتقدمة',
    'مؤسسة الأدوات الصناعية',
    'شركة الكهربائيات الحديثة',
    'مؤسسة التوريدات العامة'
  ];

  for (let i = 0; i < 20; i++) {
    const code = `SUP-${String(i + 1).padStart(3, '0')}`;
    const supplier = await prisma.inv_suppliers.upsert({
      where: { businessId_code: { businessId: business.id, code: code } },
      update: {},
      create: {
        businessId: business.id,
        code: code,
        name: supplierNames[i % supplierNames.length] + (i >= supplierNames.length ? ` ${Math.floor(i / supplierNames.length) + 1}` : ''),
        type: ['materials', 'services', 'equipment'][randomInt(0, 2)],
        phone: `+967-1-${randomInt(100000, 999999)}`,
        mobile: `+967-7${randomInt(10000000, 99999999)}`,
        email: `supplier${i + 1}@example.com`,
        address: `شارع ${randomInt(1, 100)}, صنعاء`,
        city: 'صنعاء',
        taxNumber: `TAX-SUP-${randomInt(1000, 9999)}`,
        paymentTerms: ['net_30', 'net_15', 'cash'][randomInt(0, 2)],
        creditLimit: new Prisma.Decimal(randomInt(1000000, 10000000)),
        currency: 'YER',
        rating: new Prisma.Decimal(randomDecimal(3.0, 5.0, 2)),
        isApproved: true,
        status: 'active'
      }
    });
    suppliers.push(supplier);
  }
  console.log(`✅ ${suppliers.length} Suppliers created`);

  // ==================== 7. COLLECTION & CASH MANAGEMENT ====================

  // Create Collectors
  const collectors = [];
  const collectorUsers = users.filter(u => u.email.includes('collector'));
  for (let i = 0; i < collectorUsers.length; i++) {
    const code = `COL-${String(i + 1).padStart(3, '0')}`;
    // Assign collector to a branch (collector1 to branch 0, collector2 to branch 1, etc.)
    const branch = branches[i % branches.length];
    const collector = await prisma.coreCollector.upsert({
      where: { code: code },
      update: {},
      create: {
        businessId: business.id,
        branchId: branch?.id,
        userId: collectorUsers[i].id,
        code: code,
        name: collectorUsers[i].name,
        phone: `+967-7${randomInt(10000000, 99999999)}`,
        assignedArea: ['الزبيري', 'التعاون', 'الصافية', 'السبعين'][i % 4],
        isActive: true
      }
    });
    collectors.push(collector);
  }
  console.log(`✅ ${collectors.length} Collectors created`);

  // Create Collector Submissions
  for (let i = 0; i < 50; i++) {
    const collector = collectors[randomInt(0, collectors.length - 1)];
    const submissionDate = randomDate(new Date(2024, 0, 1), new Date());
    const submissionNumber = `SUB-${String(i + 1).padStart(6, '0')}`;
    // Get collector's branch
    const collectorBranch = await prisma.coreCollector.findUnique({
      where: { id: collector.id },
      select: { branchId: true }
    });
    // Get a station from the collector's branch
    const station = stations.find(s => s.branchId === collectorBranch?.branchId) || stations[randomInt(0, stations.length - 1)];
    
    const submission = await prisma.coreCollectorSubmission.upsert({
      where: { submissionNumber: submissionNumber },
      update: {},
      create: {
        businessId: business.id,
        branchId: collectorBranch?.branchId,
        stationId: station?.id,
        collectorId: collector.id,
        submissionNumber: submissionNumber,
        submissionDate: submissionDate,
        totalAmount: new Prisma.Decimal(randomInt(50000, 500000)),
        status: ['pending', 'received', 'deposited'][randomInt(0, 2)],
        receivedBy: randomInt(0, 1) === 1 ? users[0].id : null,
        receivedAt: randomInt(0, 1) === 1 ? submissionDate : null
      }
    });

    // Create submission details
    const detailCount = randomInt(1, 5);
    for (let j = 0; j < detailCount; j++) {
      const customer = customers[randomInt(0, customers.length - 1)];
      await prisma.coreCollectorSubmissionDetail.create({
        data: {
          submissionId: submission.id,
          customerId: customer.id,
          amount: new Prisma.Decimal(randomInt(10000, 100000)),
          description: `دفع فاتورة ${customer.customerNumber}`
        }
      });
    }
  }
  console.log('✅ Collector Submissions created');

  // Create Cash Deposits
  for (let i = 0; i < 30; i++) {
    const station = stations[randomInt(0, stations.length - 1)];
    const depositor = users[randomInt(0, users.length - 1)];
    
    const bankAccount = await prisma.coreAccount.findFirst({
      where: { businessId: business.id, code: '1.2' }
    });
    
    if (bankAccount) {
      await prisma.coreCashDeposit.create({
        data: {
          businessId: business.id,
          stationId: station.id,
          depositDate: randomDate(new Date(2024, 0, 1), new Date()),
          bankAccountId: bankAccount.id,
          depositSlipNumber: `SLIP-${randomInt(10000, 99999)}`,
          amount: new Prisma.Decimal(randomInt(100000, 2000000)),
          depositedBy: depositor.id,
          confirmed: randomInt(0, 1) === 1,
          confirmedBy: randomInt(0, 1) === 1 ? users[0].id : null,
          confirmedAt: randomInt(0, 1) === 1 ? new Date() : null
        }
      });
    }
  }
  console.log('✅ Cash Deposits created');

  // ==================== 8. FINANCIAL CUSTODY ====================

  for (let i = 0; i < 20; i++) {
    const employee = users[randomInt(1, users.length - 1)];
    const custodyTypes = ['cash_advance', 'petty_cash', 'operational', 'emergency'];
    const custodyNumber = `CUST-${String(i + 1).padStart(6, '0')}`;
    // Assign custody to a random branch
    const branch = branches[randomInt(0, branches.length - 1)];
    
    await prisma.coreFinancialCustody.upsert({
      where: { custodyNumber: custodyNumber },
      update: {},
      create: {
        businessId: business.id,
        branchId: branch?.id,
        custodyNumber: custodyNumber,
        employeeId: employee.id,
        employeeName: employee.name,
        custodyType: custodyTypes[randomInt(0, custodyTypes.length - 1)],
        requestedAmount: new Prisma.Decimal(randomInt(50000, 500000)),
        approvedAmount: new Prisma.Decimal(randomInt(50000, 500000)),
        currency: 'YER',
        requestDate: randomDate(new Date(2024, 0, 1), new Date()),
        expectedSettlementDate: randomDate(new Date(), new Date(2025, 11, 31)),
        purpose: `عهدة ${['صيانة', 'تشغيل', 'طوارئ', 'عمليات'][randomInt(0, 3)]}`,
        status: ['pending', 'approved', 'issued', 'settled'][randomInt(0, 3)],
        createdBy: employee.id,
        approvedBy: randomInt(0, 1) === 1 ? users[0].id : null,
        approvedAt: randomInt(0, 1) === 1 ? new Date() : null,
        issuedBy: randomInt(0, 1) === 1 ? users[0].id : null,
        issuedAt: randomInt(0, 1) === 1 ? new Date() : null
      }
    });
  }
  console.log('✅ Financial Custodies created');

  // ==================== 9. PAYMENT ORDERS ====================

  for (let i = 0; i < 40; i++) {
    const sourceSystems = ['field_operations', 'inventory', 'hr', 'customers', 'manual'];
    const sourceTypes = ['work_package', 'supplier_invoice', 'salary', 'incentive', 'deposit_refund', 'other'];
    const statuses = ['pending', 'approved', 'paid', 'cancelled'];
    const paymentOrderNumber = `PO-${String(i + 1).padStart(6, '0')}`;
    
    await prisma.corePaymentOrder.upsert({
      where: { paymentOrderNumber: paymentOrderNumber },
      update: {},
      create: {
        businessId: business.id,
        paymentOrderNumber: paymentOrderNumber,
        sourceSystem: sourceSystems[randomInt(0, sourceSystems.length - 1)],
        sourceType: sourceTypes[randomInt(0, sourceTypes.length - 1)],
        sourceReference: `REF-${randomInt(1000, 9999)}`,
        beneficiaryType: ['supplier', 'employee', 'contractor'][randomInt(0, 2)],
        beneficiaryName: ['مورد', 'موظف', 'مقاول'][randomInt(0, 2)] + ` ${i + 1}`,
        beneficiaryAccount: `ACC-${randomInt(10000, 99999)}`,
        amount: new Prisma.Decimal(randomInt(100000, 2000000)),
        currency: 'YER',
        description: `أمر دفع ${i + 1}`,
        status: statuses[randomInt(0, statuses.length - 1)],
        createdBy: users[0].id,
        approvedBy: randomInt(0, 1) === 1 ? users[0].id : null,
        approvedAt: randomInt(0, 1) === 1 ? new Date() : null,
        paidBy: randomInt(0, 1) === 1 ? users[0].id : null,
        paidAt: randomInt(0, 1) === 1 ? new Date() : null
      }
    });
  }
  console.log('✅ Payment Orders created');

  // ==================== 10. SERVICE CATALOG ====================

  const services = [
    { code: 'INST-001', name: 'تركيب عداد جديد', nameEn: 'New Meter Installation', category: 'installation', cost: 50000, fee: 10000 },
    { code: 'MAINT-001', name: 'صيانة دورية', nameEn: 'Regular Maintenance', category: 'maintenance', cost: 25000, fee: 5000 },
    { code: 'REPAIR-001', name: 'إصلاح', nameEn: 'Repair', category: 'repair', cost: 30000, fee: 8000 },
    { code: 'MIGR-001', name: 'نقل خدمة', nameEn: 'Service Migration', category: 'migration', cost: 30000, fee: 8000 }
  ];

  for (const service of services) {
    await prisma.coreServiceCatalog.upsert({
      where: { serviceCode: service.code },
      update: {},
      create: {
        businessId: business.id,
        serviceCode: service.code,
        serviceName: service.name,
        serviceNameEn: service.nameEn,
        category: service.category,
        defaultCost: new Prisma.Decimal(service.cost),
        costType: 'fixed',
        technicianFee: new Prisma.Decimal(service.fee),
        feeType: 'fixed',
        isActive: true,
        isBillableToCustomer: true
      }
    });

    // Create pricing for stations - need to get serviceId first
    const createdService = await prisma.coreServiceCatalog.findUnique({
      where: { serviceCode: service.code }
    });
    if (createdService) {
      for (const station of stations.slice(0, 5)) {
        const existing = await prisma.coreStationServicePricing.findFirst({
          where: {
            stationId: station.id,
            serviceId: createdService.id
          }
        });

        if (existing) {
          await prisma.coreStationServicePricing.update({
            where: { id: existing.id },
            data: {
              customCost: new Prisma.Decimal(service.cost + randomInt(-5000, 5000)),
              customTechnicianFee: new Prisma.Decimal(service.fee + randomInt(-1000, 1000))
            }
          });
        } else {
          await prisma.coreStationServicePricing.create({
            data: {
              stationId: station.id,
              serviceId: createdService.id,
              customCost: new Prisma.Decimal(service.cost + randomInt(-5000, 5000)),
              customTechnicianFee: new Prisma.Decimal(service.fee + randomInt(-1000, 1000))
            }
          });
        }
      }
    }
  }
  console.log('✅ Service Catalog created');

  // ==================== 11. JOURNAL ENTRIES ====================

  const cashAccount = await prisma.coreAccount.findUnique({
    where: { businessId_code: { businessId: business.id, code: '1.1' } }
  });
  const revenueAccount = await prisma.coreAccount.findUnique({
    where: { businessId_code: { businessId: business.id, code: '4.1' } }
  });

  if (cashAccount && revenueAccount) {
    for (let i = 0; i < 30; i++) {
      const entryDate = randomDate(new Date(2024, 0, 1), new Date());
      const amount = new Prisma.Decimal(randomInt(100000, 1000000));

      const entryNumber = `JE-${String(i + 1).padStart(6, '0')}`;
      const existingEntry = await prisma.coreJournalEntry.findFirst({
        where: {
          businessId: business.id,
          entryNumber: entryNumber
        }
      });

      let journalEntry;
      if (existingEntry) {
        journalEntry = await prisma.coreJournalEntry.update({
          where: { id: existingEntry.id },
          data: {
            entryDate: entryDate,
            description: `قيد يومية ${i + 1}`,
            referenceType: 'manual',
            totalDebit: amount,
            totalCredit: amount,
            status: ['draft', 'posted'][randomInt(0, 1)]
          }
        });
      } else {
        journalEntry = await prisma.coreJournalEntry.create({
          data: {
            businessId: business.id,
            entryNumber: entryNumber,
            entryDate: entryDate,
            description: `قيد يومية ${i + 1}`,
            referenceType: 'manual',
            referenceId: null,
            totalDebit: amount,
            totalCredit: amount,
            status: ['draft', 'posted'][randomInt(0, 1)],
            createdBy: users[0].id
          }
        });
      }

      // Delete existing lines if updating
      if (existingEntry) {
        await prisma.coreJournalLine.deleteMany({
          where: { journalEntryId: journalEntry.id }
        });
      }

      // Create journal lines
      await prisma.coreJournalLine.create({
        data: {
          journalEntryId: journalEntry.id,
          accountId: cashAccount.id,
          debit: amount,
          credit: new Prisma.Decimal(0),
          description: `إيداع نقدي ${i + 1}`
        }
      });

      await prisma.coreJournalLine.create({
        data: {
          journalEntryId: journalEntry.id,
          accountId: revenueAccount.id,
          debit: new Prisma.Decimal(0),
          credit: amount,
          description: `إيراد ${i + 1}`
        }
      });
    }
  }
  console.log('✅ Journal Entries created');

  // ==================== 12. PURCHASE ORDERS ====================

  for (let i = 0; i < 25; i++) {
    const supplier = suppliers[randomInt(0, suppliers.length - 1)];
    const orderDate = randomDate(new Date(2024, 0, 1), new Date());
    const orderNumber = `PO-${String(i + 1).padStart(6, '0')}`;
    // Assign purchase order to a random branch and warehouse
    const branch = branches[randomInt(0, branches.length - 1)];
    const warehouse = warehouses.find(w => w.branchId === branch?.id) || warehouses[0];
    
    const purchaseOrder = await prisma.inv_purchase_orders.upsert({
      where: { orderNumber: orderNumber },
      update: {},
      create: {
        businessId: business.id,
        branchId: branch?.id,
        orderNumber: orderNumber,
        orderDate: orderDate,
        supplierId: supplier.id,
        warehouseId: warehouse?.id,
        status: ['draft', 'approved', 'received', 'closed'][randomInt(0, 3)],
        totalAmount: new Prisma.Decimal(0), // Will be calculated
        currency: 'YER',
        expectedDelivery: randomDate(orderDate, new Date(2025, 11, 31)),
        notes: `أمر شراء ${i + 1}`
      }
    });

    // Create PO items
    const itemCount = randomInt(1, 5);
    let totalAmount = 0;
    for (let j = 0; j < itemCount; j++) {
      const item = items[randomInt(0, items.length - 1)];
      const quantity = randomInt(10, 100);
      const unitPrice = new Prisma.Decimal(randomInt(1000, 50000));
      const lineTotal = quantity * parseFloat(unitPrice.toString());
      totalAmount += lineTotal;

      await prisma.inv_purchase_order_items.create({
        data: {
          orderId: purchaseOrder.id,
          itemId: item.id,
          quantity: new Prisma.Decimal(quantity),
          unitPrice: unitPrice,
          totalAmount: new Prisma.Decimal(lineTotal)
        }
      });
    }

    // Update total amount
    await prisma.inv_purchase_orders.update({
      where: { id: purchaseOrder.id },
      data: { totalAmount: new Prisma.Decimal(totalAmount) }
    });
  }
  console.log('✅ Purchase Orders created');

  // ==================== 12.2. QUOTATIONS ====================
  const quotations = [];
  for (let i = 0; i < 15; i++) {
    const supplier = suppliers[randomInt(0, suppliers.length - 1)];
    const quotationNumber = `QUO-${String(i + 1).padStart(6, '0')}`;
    const quotationDate = randomDate(new Date(2024, 0, 1), new Date());
    
    // Calculate total amount first
    const itemCount = randomInt(1, 3);
    let totalAmount = 0;
    for (let j = 0; j < itemCount; j++) {
      const quantity = randomInt(10, 50);
      const unitPrice = randomInt(1000, 50000);
      totalAmount += quantity * unitPrice;
    }

    const existingQuotation = await prisma.inv_supplier_quotations.findFirst({
      where: { quotationNumber: quotationNumber }
    });
    
    const quotation = existingQuotation || await prisma.inv_supplier_quotations.create({
      data: {
        supplierId: supplier.id,
        quotationNumber: quotationNumber,
        quotationDate: quotationDate,
        validityDate: randomDate(quotationDate, new Date(2025, 11, 31)),
        status: ['draft', 'submitted', 'accepted', 'rejected'][randomInt(0, 3)],
        currency: 'YER',
        totalAmount: new Prisma.Decimal(totalAmount),
      }
    });
    quotations.push(quotation);
  }
  console.log(`✅ ${quotations.length} Quotations created`);

  // ==================== 12.3. GRN (Goods Received Notes) ====================
  const grns = [];
  const purchaseOrdersForGrn = await prisma.inv_purchase_orders.findMany({
    where: { status: { in: ['approved', 'received'] } },
    take: 15
  });

  for (let i = 0; i < purchaseOrdersForGrn.length; i++) {
    const po = purchaseOrdersForGrn[i];
    const year = new Date().getFullYear();
    const grnNumber = `GRN-${year}-${String(i + 1).padStart(6, '0')}`;
    const grnDate = randomDate(po.orderDate, new Date());
    
    const grn = await prisma.inv_goods_received_notes.upsert({
      where: { grnNumber: grnNumber },
      update: {},
      create: {
        businessId: business.id,
        branchId: po.branchId,
        grnNumber: grnNumber,
        grnDate: grnDate,
        purchaseOrderId: po.id,
        warehouseId: po.warehouseId,
        status: ['draft', 'completed'][randomInt(0, 1)],
        receivedBy: users[randomInt(0, users.length - 1)].id,
      }
    });

    // Create GRN items from PO items
    const poItems = await prisma.inv_purchase_order_items.findMany({
      where: { orderId: po.id }
    });

    for (const poItem of poItems) {
      const receivedQty = randomInt(
        Math.floor(parseFloat(poItem.quantity.toString()) * 0.8),
        Math.floor(parseFloat(poItem.quantity.toString()))
      );
      const acceptedQty = randomInt(
        Math.floor(receivedQty * 0.9),
        receivedQty
      );

      await prisma.inv_grn_items.create({
        data: {
          grnId: grn.id,
          poItemId: poItem.id,
          itemId: poItem.itemId,
          orderedQuantity: poItem.quantity,
          receivedQuantity: new Prisma.Decimal(receivedQty),
          acceptedQuantity: new Prisma.Decimal(acceptedQty),
          rejectedQuantity: new Prisma.Decimal(receivedQty - acceptedQty),
        }
      });
    }
    grns.push(grn);
  }
  console.log(`✅ ${grns.length} GRNs created`);

  // ==================== 12.4. PURCHASE INVOICES ====================
  const purchaseInvoices = [];
  for (let i = 0; i < 15; i++) {
    const supplier = suppliers[randomInt(0, suppliers.length - 1)];
    const invoiceNumber = `INV-${String(i + 1).padStart(6, '0')}`;
    const invoiceDate = randomDate(new Date(2024, 0, 1), new Date());
    const branch = branches[randomInt(0, branches.length - 1)];
    const po = purchaseOrdersForGrn[randomInt(0, Math.min(purchaseOrdersForGrn.length - 1, i))];
    
    const invoice = await prisma.inv_purchase_invoices.upsert({
      where: { invoiceNumber: invoiceNumber },
      update: {},
      create: {
        businessId: business.id,
        branchId: branch?.id,
        invoiceNumber: invoiceNumber,
        invoiceDate: invoiceDate,
        supplierId: supplier.id,
        purchaseOrderId: po?.id,
        subtotal: new Prisma.Decimal(0),
        discountAmount: new Prisma.Decimal(0),
        taxAmount: new Prisma.Decimal(0),
        totalAmount: new Prisma.Decimal(0),
        currency: 'YER',
        status: ['draft', 'posted', 'paid'][randomInt(0, 2)],
      }
    });

    // Create invoice items
    const itemCount = randomInt(1, 4);
    let subtotal = 0;
    for (let j = 0; j < itemCount; j++) {
      const item = items[randomInt(0, items.length - 1)];
      const quantity = randomInt(10, 100);
      const unitPrice = new Prisma.Decimal(randomInt(1000, 50000));
      const lineTotal = quantity * parseFloat(unitPrice.toString());
      subtotal += lineTotal;

      // Purchase invoice items are stored in JSON or separate table - skip for now
      // The invoice totals are calculated above
    }

    const discount = subtotal * 0.05; // 5% discount
    const tax = (subtotal - discount) * 0.15; // 15% tax
    const total = subtotal - discount + tax;

    await prisma.inv_purchase_invoices.update({
      where: { id: invoice.id },
      data: {
        subtotal: new Prisma.Decimal(subtotal),
        discountAmount: new Prisma.Decimal(discount),
        taxAmount: new Prisma.Decimal(tax),
        totalAmount: new Prisma.Decimal(total),
      }
    });
    purchaseInvoices.push(invoice);
  }
  console.log(`✅ ${purchaseInvoices.length} Purchase Invoices created`);

  // ==================== 12.5. INVENTORY MOVEMENTS ====================
  const movements = [];
  const movementTypes = ['in', 'out', 'transfer', 'adjustment'];
  
  for (let i = 0; i < 50; i++) {
    const year = new Date().getFullYear();
    const movementNumber = `MOV-${year}-${String(i + 1).padStart(6, '0')}`;
    const movementDate = randomDate(new Date(2024, 0, 1), new Date());
    const movementType = movementTypes[randomInt(0, movementTypes.length - 1)];
    const item = items[randomInt(0, items.length - 1)];
    const warehouse = warehouses[randomInt(0, warehouses.length - 1)];
    
    let fromWarehouseId = null;
    let toWarehouseId = null;
    let referenceType = null;
    let referenceId = null;

    if (movementType === 'in') {
      toWarehouseId = warehouse.id;
      if (grns.length > 0) {
        referenceType = 'grn';
        referenceId = grns[randomInt(0, grns.length - 1)].id;
      }
    } else if (movementType === 'out') {
      fromWarehouseId = warehouse.id;
      // referenceType and referenceId can be null for out movements
    } else if (movementType === 'transfer') {
      fromWarehouseId = warehouses[randomInt(0, warehouses.length - 1)].id;
      toWarehouseId = warehouses[randomInt(0, warehouses.length - 1)].id;
      while (fromWarehouseId === toWarehouseId) {
        toWarehouseId = warehouses[randomInt(0, warehouses.length - 1)].id;
      }
      // referenceType and referenceId can be null for transfers
    } else if (movementType === 'adjustment') {
      fromWarehouseId = warehouse.id;
      // referenceType and referenceId can be null for adjustments
      // Adjustments will be created later and linked separately
    }

    const quantity = new Prisma.Decimal(randomInt(5, 50));
    const unitCost = new Prisma.Decimal(randomInt(1000, 50000));
    const totalCost = new Prisma.Decimal(parseFloat(quantity.toString()) * parseFloat(unitCost.toString()));

    // Check if movement already exists
    const existingMovement = await prisma.inv_inventory_movements.findFirst({
      where: { movementNumber: movementNumber }
    });
    
    if (existingMovement) {
      continue; // Skip if already exists
    }
    
    const movement = await prisma.inv_inventory_movements.create({
      data: {
        movementNumber: movementNumber,
        movementDate: movementDate,
        movementType: movementType,
        itemId: item.id,
        fromWarehouseId: fromWarehouseId,
        toWarehouseId: toWarehouseId,
        quantity: quantity,
        unitCost: unitCost,
        totalCost: totalCost,
        referenceType: referenceType,
        referenceId: referenceId,
        createdBy: users[randomInt(0, users.length - 1)].id,
        notes: `حركة ${movementType} - ${item.name}`,
      }
    });
    movements.push(movement);
  }
  console.log(`✅ ${movements.length} Inventory Movements created`);

  // ==================== 12.6. INVENTORY TRANSFERS ====================
  // Note: Transfers are handled through inventory_movements with type 'transfer'
  // No separate transfers table exists in the schema
  console.log('✅ Inventory Transfers are handled via inventory_movements');

  // ==================== 12.7. STOCK COUNTS ====================
  const stockCounts = [];
  for (let i = 0; i < 8; i++) {
    const year = new Date().getFullYear();
    const countNumber = `CNT-${year}-${String(i + 1).padStart(6, '0')}`;
    const countDate = randomDate(new Date(2024, 0, 1), new Date());
    const warehouse = warehouses[randomInt(0, warehouses.length - 1)];

    // Check if stock count already exists
    const existingCount = await prisma.inv_stock_counts.findFirst({
      where: { countNumber: countNumber }
    });
    
    if (existingCount) {
      continue; // Skip if already exists
    }
    
    const stockCount = await prisma.inv_stock_counts.create({
      data: {
        countNumber: countNumber,
        countDate: countDate,
        warehouseId: warehouse.id,
        status: ['draft', 'completed', 'approved'][randomInt(0, 2)],
      }
    });

    // Create count items
    const itemCount = randomInt(3, 8);
    for (let j = 0; j < itemCount; j++) {
      const item = items[randomInt(0, items.length - 1)];
      const systemQty = randomInt(50, 200);
      const countedQty = systemQty + randomInt(-10, 10); // Variance

      await prisma.inv_stock_count_items.create({
        data: {
          countId: stockCount.id,
          itemId: item.id,
          systemQuantity: new Prisma.Decimal(systemQty),
          countedQuantity: new Prisma.Decimal(countedQty),
          // variance is calculated automatically
        }
      });
    }
    stockCounts.push(stockCount);
  }
  console.log(`✅ ${stockCounts.length} Stock Counts created`);

  // ==================== 12.8. INVENTORY ADJUSTMENTS ====================
  const adjustments = [];
  for (let i = 0; i < 10; i++) {
    const year = new Date().getFullYear();
    const adjustmentNumber = `ADJ-${year}-${String(i + 1).padStart(6, '0')}`;
    const adjustmentDate = randomDate(new Date(2024, 0, 1), new Date());
    const warehouse = warehouses[randomInt(0, warehouses.length - 1)];
    const adjustmentType = ['increase', 'decrease', 'correction'][randomInt(0, 2)];
    const stockCount = stockCounts.length > 0 ? stockCounts[randomInt(0, stockCounts.length - 1)] : null;

    // Check if adjustment already exists
    const existingAdjustment = await prisma.inv_inventory_adjustments.findFirst({
      where: { adjustmentNumber: adjustmentNumber }
    });
    
    if (existingAdjustment) {
      continue; // Skip if already exists
    }

    const adjustment = await prisma.inv_inventory_adjustments.create({
      data: {
        adjustmentNumber: adjustmentNumber,
        adjustmentDate: adjustmentDate,
        warehouseId: warehouse.id,
        adjustmentType: adjustmentType,
        stockCountId: stockCount?.id,
        status: ['draft', 'approved', 'posted'][randomInt(0, 2)],
        reason: `تسوية ${adjustmentType} - ${['تلف', 'فقدان', 'خطأ في التسجيل', 'جرد'][randomInt(0, 3)]}`,
      }
    });

    // Create adjustment items
    const itemCount = randomInt(1, 3);
    for (let j = 0; j < itemCount; j++) {
      const item = items[randomInt(0, items.length - 1)];
      const quantity = new Prisma.Decimal(randomInt(1, 20));
      const unitCost = new Prisma.Decimal(randomInt(1000, 50000));

      // Adjustment items are stored in JSON or separate table - skip for now
      // The adjustment is created above
    }
    adjustments.push(adjustment);
  }
  console.log(`✅ ${adjustments.length} Inventory Adjustments created`);

  // ==================== 13. PROJECTS ====================

  const projects = [];
  const projectNames = [
    'مشروع تحسين الشبكة',
    'مشروع الطاقة الشمسية',
    'مشروع الصيانة الدورية',
    'مشروع التوسع',
    'مشروع التحديث'
  ];

  for (let i = 0; i < 10; i++) {
    const project = await prisma.coreProject.create({
      data: {
        businessId: business.id,
        name: projectNames[i % projectNames.length] + (i >= projectNames.length ? ` ${Math.floor(i / projectNames.length) + 1}` : ''),
        type: ['solar', 'infrastructure', 'maintenance'][randomInt(0, 2)],
        description: `وصف المشروع ${i + 1}`,
        startDate: randomDate(new Date(2024, 0, 1), new Date()),
        endDate: randomDate(new Date(2024, 6, 1), new Date(2025, 11, 31)),
        status: ['draft', 'approved', 'in_progress', 'completed', 'on_hold'][randomInt(0, 4)],
        budget: new Prisma.Decimal(randomInt(1000000, 10000000)),
        stationId: stations[randomInt(0, stations.length - 1)].id,
        managerId: users[0].id
      }
    });
    projects.push(project);
  }
  console.log(`✅ ${projects.length} Projects created`);

  // ==================== 14. SETTINGS ====================

  const settings = [
    { key: 'system_name', value: 'نظام الطاقة المتحدة', category: 'general' },
    { key: 'default_currency', value: 'YER', category: 'accounting' },
    { key: 'fiscal_year_start', value: 1, category: 'accounting' },
    { key: 'invoice_prefix', value: 'INV-', category: 'billing' },
    { key: 'low_stock_threshold', value: 10, category: 'inventory' }
  ];

  for (const setting of settings) {
    const existing = await prisma.coreSetting.findFirst({
      where: {
        businessId: business.id,
        stationId: null,
        key: setting.key
      }
    });

    if (existing) {
      await prisma.coreSetting.update({
        where: { id: existing.id },
        data: {
          value: setting.value as Prisma.InputJsonValue,
          category: setting.category
        }
      });
    } else {
      await prisma.coreSetting.create({
        data: {
          businessId: business.id,
          stationId: null,
          key: setting.key,
          value: setting.value as Prisma.InputJsonValue,
          category: setting.category
        }
      });
    }
  }
  console.log('✅ Settings created');

  // ==================== 15. ASSETS & MAINTENANCE ====================

  // Create sample assets
  const assets = [];
  const assetData = [
    { code: 'AST-001', name: 'مولد محطة المركزية الرئيسي', description: 'مولد ديزل بقدرة 1000 KVA', purchaseCost: new Prisma.Decimal(500000), stationId: stations[0]?.id },
    { code: 'AST-002', name: 'محول توزيع 500 KVA', description: 'محول كهربائي لتوزيع الطاقة', purchaseCost: new Prisma.Decimal(250000), stationId: stations[0]?.id },
    { code: 'AST-003', name: 'لوحة تحكم رئيسية', description: 'لوحة تحكم كهربائية رئيسية', purchaseCost: new Prisma.Decimal(150000), stationId: stations[0]?.id },
    { code: 'AST-004', name: 'مولد محطة الحديدة', description: 'مولد ديزل بقدرة 800 KVA', purchaseCost: new Prisma.Decimal(450000), stationId: stations[1]?.id },
    { code: 'AST-005', name: 'شاحنة صيانة', description: 'شاحنة مخصصة لأعمال الصيانة', purchaseCost: new Prisma.Decimal(300000) },
  ];

  for (const assetInfo of assetData) {
    // Check if asset already exists
    const existingAsset = await prisma.coreAsset.findFirst({
      where: {
        businessId: business.id,
        assetCode: assetInfo.code,
      },
    });

    if (existingAsset) {
      assets.push(existingAsset);
      continue;
    }

    const asset = await prisma.coreAsset.create({
      data: {
        businessId: business.id,
        stationId: assetInfo.stationId,
        assetCode: assetInfo.code,
        name: assetInfo.name,
        description: assetInfo.description || null,
        purchaseCost: assetInfo.purchaseCost,
        purchaseDate: new Date('2024-01-15'),
        status: 'active',
        condition: 'good',
        usefulLifeMonths: 180, // 15 years
        depreciationMethod: 'straight_line',
        monthlyDepreciation: assetInfo.purchaseCost ? new Prisma.Decimal(parseFloat(assetInfo.purchaseCost.toString()) / 180) : null,
        currentValue: assetInfo.purchaseCost,
        accumulatedDepreciation: new Prisma.Decimal(0),
      },
    });
    assets.push(asset);
  }
  console.log(`✅ ${assets.length} Assets created`);

  // Create sample technicians
  const technicians = [];
  const technicianData = [
    { code: 'TECH-001', name: 'أحمد محمد علي' },
    { code: 'TECH-002', name: 'محمد سالم أحمد' },
    { code: 'TECH-003', name: 'علي حسن يحيى' },
  ];

  for (const techInfo of technicianData) {
    // Check if technician already exists
    const existingTech = await prisma.coreTechnician.findFirst({
      where: {
        businessId: business.id,
        code: techInfo.code,
      },
    });

    if (existingTech) {
      technicians.push(existingTech);
      continue;
    }

    const technician = await prisma.coreTechnician.create({
      data: {
        businessId: business.id,
        code: techInfo.code,
        name: techInfo.name,
      },
    });
    technicians.push(technician);
  }
  console.log(`✅ ${technicians.length} Technicians created`);

  // Create sample contractors
  const contractors = [];
  const contractorData = [
    { name: 'شركة الصيانة المتقدمة' },
    { name: 'مؤسسة الإصلاح السريع' },
  ];

  for (const contractorInfo of contractorData) {
    const contractor = await prisma.coreContractor.create({
      data: {
        businessId: business.id,
        name: contractorInfo.name,
        status: 'active',
      },
    });
    contractors.push(contractor);
  }
  console.log(`✅ ${contractors.length} Contractors created`);

  // Create sample spare parts
  const spareParts = [];
  const sparePartData = [
    { code: 'SP-001', name: 'فلتر زيت مولد', currentStock: 10, minStock: 5 },
    { code: 'SP-002', name: 'شمعات إشعال', currentStock: 20, minStock: 10 },
    { code: 'SP-003', name: 'حزام مولد', currentStock: 5, minStock: 3 },
  ];

  for (const partInfo of sparePartData) {
    // Check if spare part already exists
    const existingPart = await prisma.coreSparePart.findFirst({
      where: {
        businessId: business.id,
        partCode: partInfo.code,
      },
    });

    if (existingPart) {
      spareParts.push(existingPart);
      continue;
    }

    const sparePart = await prisma.coreSparePart.create({
      data: {
        businessId: business.id,
        partCode: partInfo.code,
        name: partInfo.name,
        description: `وصف ${partInfo.name}`,
        unit: 'قطعة',
        minStock: partInfo.minStock,
        maxStock: partInfo.minStock * 3,
        currentStock: partInfo.currentStock,
        unitCost: randomDecimal(1000, 5000),
        location: 'مستودع الصيانة',
        isCritical: partInfo.code === 'SP-001',
      },
    });
    spareParts.push(sparePart);
  }
  console.log(`✅ ${spareParts.length} Spare Parts created`);

  // ==================== Distribution Boxes ====================
  const distributionBoxes = [];
  const boxData = [
    { code: 'TB-001', name: 'طبلون 1', type: 'traditional', maxConnections: 20 },
    { code: 'TB-002', name: 'طبلون 2', type: 'traditional', maxConnections: 20 },
    { code: 'FB-001', name: 'فيبر 1', type: 'fiber', maxConnections: 30 },
    { code: 'SM-001', name: 'ذكي 1', type: 'smart', maxConnections: 50 },
  ];

  for (const boxInfo of boxData) {
    const existingBox = await prisma.coreDistributionBox.findFirst({
      where: {
        businessId: business.id,
        boxCode: boxInfo.code,
      },
    });

    if (existingBox) {
      distributionBoxes.push(existingBox);
      continue;
    }

    const box = await prisma.coreDistributionBox.create({
      data: {
        businessId: business.id,
        stationId: stations[0]?.id || stations[Math.floor(Math.random() * stations.length)]?.id,
        boxCode: boxInfo.code,
        boxName: boxInfo.name,
        boxType: boxInfo.type,
        maxConnections: boxInfo.maxConnections,
        currentConnections: randomInt(5, boxInfo.maxConnections - 5),
        status: 'active',
        latitude: randomDecimal(15.0, 15.5, 6),
        longitude: randomDecimal(44.0, 44.5, 6),
        address: `عنوان ${boxInfo.name}`,
        installationDate: randomDate(new Date(2020, 0, 1), new Date()),
        installationCost: randomDecimal(50000, 200000),
      },
    });
    distributionBoxes.push(box);
  }
  console.log(`✅ ${distributionBoxes.length} Distribution Boxes created`);

  // ==================== Migration Plans ====================
  const migrationPlans = [];
  if (distributionBoxes.length >= 2) {
    const planData = [
      {
        code: 'MIG-001',
        name: 'ترحيل منطقة أ',
        oldBoxId: distributionBoxes[0]?.id,
        newBoxId: distributionBoxes[2]?.id, // fiber box
        costPolicy: 'meter_only',
      },
      {
        code: 'MIG-002',
        name: 'ترحيل منطقة ب',
        oldBoxId: distributionBoxes[1]?.id,
        newBoxId: distributionBoxes[3]?.id, // smart box
        costPolicy: 'partial',
        costPercentage: 50,
      },
    ];

    for (const planInfo of planData) {
      if (!planInfo.oldBoxId || !planInfo.newBoxId) continue;

      const existingPlan = await prisma.coreMigrationPlan.findFirst({
        where: {
          businessId: business.id,
          planCode: planInfo.code,
        },
      });

      if (existingPlan) {
        migrationPlans.push(existingPlan);
        continue;
      }

      const plan = await prisma.coreMigrationPlan.create({
        data: {
          businessId: business.id,
          stationId: stations[0]?.id,
          planCode: planInfo.code,
          planName: planInfo.name,
          description: `خطة ترحيل ${planInfo.name}`,
          oldBoxId: planInfo.oldBoxId,
          newBoxId: planInfo.newBoxId,
          costPolicy: planInfo.costPolicy,
          costPercentage: planInfo.costPercentage || 100,
          status: 'draft',
          plannedStartDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          plannedEndDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
        },
      });
      migrationPlans.push(plan);
    }
  }
  console.log(`✅ ${migrationPlans.length} Migration Plans created`);

  // Create sample maintenance plans
  const maintenancePlans = [];
  const planData = [
    { name: 'صيانة دورية للمولدات' },
    { name: 'صيانة دورية للمحولات' },
  ];

  for (const planInfo of planData) {
    const plan = await prisma.coreMaintenancePlan.create({
      data: {
        businessId: business.id,
        name: planInfo.name,
      },
    });
    maintenancePlans.push(plan);
  }
  console.log(`✅ ${maintenancePlans.length} Maintenance Plans created`);

  // ==================== HR SYSTEM SEED DATA ====================
  console.log('🌱 Seeding HR System data...');

  // 1. HR Departments
  const hrDepartments = [];
  const departmentData = [
    { code: 'DEPT001', name: 'الإدارة العليا', nameAr: 'الإدارة العليا', nameEn: 'Executive Management' },
    { code: 'DEPT002', name: 'الموارد البشرية', nameAr: 'الموارد البشرية', nameEn: 'Human Resources' },
    { code: 'DEPT003', name: 'المحاسبة والمالية', nameAr: 'المحاسبة والمالية', nameEn: 'Accounting & Finance' },
    { code: 'DEPT004', name: 'العمليات الميدانية', nameAr: 'العمليات الميدانية', nameEn: 'Field Operations' },
    { code: 'DEPT005', name: 'الصيانة', nameAr: 'الصيانة', nameEn: 'Maintenance' },
    { code: 'DEPT006', name: 'التقنية والمعلومات', nameAr: 'التقنية والمعلومات', nameEn: 'IT & Technology' },
    { code: 'DEPT007', name: 'المبيعات والتسويق', nameAr: 'المبيعات والتسويق', nameEn: 'Sales & Marketing' },
    { code: 'DEPT008', name: 'خدمة العملاء', nameAr: 'خدمة العملاء', nameEn: 'Customer Service' },
  ];

  for (const deptInfo of departmentData) {
    const dept = await prisma.hrDepartment.upsert({
      where: {
        businessId_code: {
          businessId: business.id,
          code: deptInfo.code,
        },
      },
      update: {},
      create: {
        businessId: business.id,
        code: deptInfo.code,
        name: deptInfo.name,
        nameAr: deptInfo.nameAr,
        nameEn: deptInfo.nameEn,
        isActive: true,
      },
    });
    hrDepartments.push(dept);
  }
  console.log(`✅ ${hrDepartments.length} HR Departments created`);

  // 2. HR Positions
  const hrPositions = [];
  const positionData = [
    { code: 'POS001', title: 'المدير العام', titleAr: 'المدير العام', titleEn: 'General Manager', departmentCode: 'DEPT001', level: 1 },
    { code: 'POS002', title: 'مدير الموارد البشرية', titleAr: 'مدير الموارد البشرية', titleEn: 'HR Manager', departmentCode: 'DEPT002', level: 2 },
    { code: 'POS003', title: 'مدير المحاسبة', titleAr: 'مدير المحاسبة', titleEn: 'Accounting Manager', departmentCode: 'DEPT003', level: 2 },
    { code: 'POS004', title: 'محاسب', titleAr: 'محاسب', titleEn: 'Accountant', departmentCode: 'DEPT003', level: 3 },
    { code: 'POS005', title: 'مدير العمليات', titleAr: 'مدير العمليات', titleEn: 'Operations Manager', departmentCode: 'DEPT004', level: 2 },
    { code: 'POS006', title: 'فني صيانة', titleAr: 'فني صيانة', titleEn: 'Maintenance Technician', departmentCode: 'DEPT005', level: 4 },
    { code: 'POS007', title: 'مهندس تقني', titleAr: 'مهندس تقني', titleEn: 'Technical Engineer', departmentCode: 'DEPT006', level: 3 },
    { code: 'POS008', title: 'مندوب مبيعات', titleAr: 'مندوب مبيعات', titleEn: 'Sales Representative', departmentCode: 'DEPT007', level: 4 },
    { code: 'POS009', title: 'موظف خدمة عملاء', titleAr: 'موظف خدمة عملاء', titleEn: 'Customer Service Representative', departmentCode: 'DEPT008', level: 4 },
  ];

  for (const posInfo of positionData) {
    const department = hrDepartments.find(d => d.code === posInfo.departmentCode);
    if (department) {
      const pos = await prisma.hrPosition.upsert({
        where: {
          businessId_code: {
            businessId: business.id,
            code: posInfo.code,
          },
        },
        update: {},
        create: {
          businessId: business.id,
          code: posInfo.code,
          title: posInfo.title,
          titleAr: posInfo.titleAr,
          titleEn: posInfo.titleEn,
          departmentId: department.id,
          level: posInfo.level,
          isActive: true,
        },
      });
      hrPositions.push(pos);
    }
  }
  console.log(`✅ ${hrPositions.length} HR Positions created`);

  // 3. HR Leave Types
  const hrLeaveTypes = [];
  const leaveTypeData = [
    { code: 'LV001', name: 'إجازة سنوية', nameAr: 'إجازة سنوية', nameEn: 'Annual Leave', annualBalance: 21, isPaid: true, canCarryForward: true, maxCarryForward: 7 },
    { code: 'LV002', name: 'إجازة مرضية', nameAr: 'إجازة مرضية', nameEn: 'Sick Leave', annualBalance: 30, isPaid: true, canCarryForward: false },
    { code: 'LV003', name: 'إجازة عارضة', nameAr: 'إجازة عارضة', nameEn: 'Casual Leave', annualBalance: 5, isPaid: true, canCarryForward: false },
    { code: 'LV004', name: 'إجازة بدون راتب', nameAr: 'إجازة بدون راتب', nameEn: 'Unpaid Leave', annualBalance: null, isPaid: false, canCarryForward: false },
    { code: 'LV005', name: 'إجازة أمومة', nameAr: 'إجازة أمومة', nameEn: 'Maternity Leave', annualBalance: 60, isPaid: true, canCarryForward: false },
    { code: 'LV006', name: 'إجازة حج', nameAr: 'إجازة حج', nameEn: 'Hajj Leave', annualBalance: 15, isPaid: true, canCarryForward: false },
  ];

  for (const leaveInfo of leaveTypeData) {
    const leaveType = await prisma.hrLeaveType.upsert({
      where: {
        businessId_code: {
          businessId: business.id,
          code: leaveInfo.code,
        },
      },
      update: {},
      create: {
        businessId: business.id,
        code: leaveInfo.code,
        name: leaveInfo.name,
        nameAr: leaveInfo.nameAr,
        nameEn: leaveInfo.nameEn,
        annualBalance: leaveInfo.annualBalance,
        isPaid: leaveInfo.isPaid,
        requiresApproval: true,
        requiresAttachment: leaveInfo.code === 'LV002', // Sick leave requires attachment
        canCarryForward: leaveInfo.canCarryForward,
        maxCarryForward: leaveInfo.maxCarryForward || 0,
        minDays: 1,
        maxDays: leaveInfo.annualBalance,
        isActive: true,
      },
    });
    hrLeaveTypes.push(leaveType);
  }
  console.log(`✅ ${hrLeaveTypes.length} HR Leave Types created`);

  // 4. HR Salary Grades
  const hrSalaryGrades = [];
  const salaryGradeData = [
    { code: 'SG001', name: 'المستوى الأول', minSalary: 50000, maxSalary: 80000, housingAllowancePct: 25, transportAllowance: 10000 },
    { code: 'SG002', name: 'المستوى الثاني', minSalary: 80000, maxSalary: 120000, housingAllowancePct: 30, transportAllowance: 15000 },
    { code: 'SG003', name: 'المستوى الثالث', minSalary: 120000, maxSalary: 180000, housingAllowancePct: 35, transportAllowance: 20000 },
    { code: 'SG004', name: 'المستوى الرابع', minSalary: 180000, maxSalary: 250000, housingAllowancePct: 40, transportAllowance: 25000 },
    { code: 'SG005', name: 'المستوى الخامس', minSalary: 250000, maxSalary: 350000, housingAllowancePct: 45, transportAllowance: 30000 },
  ];

  for (const gradeInfo of salaryGradeData) {
    const grade = await prisma.hrSalaryGrade.upsert({
      where: {
        businessId_code: {
          businessId: business.id,
          code: gradeInfo.code,
        },
      },
      update: {},
      create: {
        businessId: business.id,
        code: gradeInfo.code,
        name: gradeInfo.name,
        minSalary: gradeInfo.minSalary,
        maxSalary: gradeInfo.maxSalary,
        housingAllowancePct: gradeInfo.housingAllowancePct,
        transportAllowance: gradeInfo.transportAllowance,
        isActive: true,
      },
    });
    hrSalaryGrades.push(grade);
  }
  console.log(`✅ ${hrSalaryGrades.length} HR Salary Grades created`);

  // 5. HR Work Schedules
  const hrWorkSchedules = [];
  const scheduleData = [
    {
      scheduleCode: 'SCH001',
      scheduleName: 'جدول العمل العادي',
      scheduleNameAr: 'جدول العمل العادي',
      scheduleType: 'fixed',
      workStartTime: new Date('1970-01-01T08:00:00'),
      workEndTime: new Date('1970-01-01T16:00:00'),
      breakStartTime: new Date('1970-01-01T12:00:00'),
      breakEndTime: new Date('1970-01-01T13:00:00'),
      workingDays: '0,1,2,3,4', // Sunday to Thursday
      lateGraceMinutes: 15,
      earlyLeaveGraceMinutes: 15,
      overtimeThresholdMinutes: 30,
    },
    {
      scheduleCode: 'SCH002',
      scheduleName: 'جدول العمل الصباحي',
      scheduleNameAr: 'جدول العمل الصباحي',
      scheduleType: 'fixed',
      workStartTime: new Date('1970-01-01T07:00:00'),
      workEndTime: new Date('1970-01-01T15:00:00'),
      breakStartTime: new Date('1970-01-01T11:30:00'),
      breakEndTime: new Date('1970-01-01T12:30:00'),
      workingDays: '0,1,2,3,4',
      lateGraceMinutes: 15,
      earlyLeaveGraceMinutes: 15,
      overtimeThresholdMinutes: 30,
    },
    {
      scheduleCode: 'SCH003',
      scheduleName: 'جدول العمل المسائي',
      scheduleNameAr: 'جدول العمل المسائي',
      scheduleType: 'shift',
      workStartTime: new Date('1970-01-01T14:00:00'),
      workEndTime: new Date('1970-01-01T22:00:00'),
      breakStartTime: new Date('1970-01-01T17:00:00'),
      breakEndTime: new Date('1970-01-01T18:00:00'),
      workingDays: '0,1,2,3,4',
      lateGraceMinutes: 15,
      earlyLeaveGraceMinutes: 15,
      overtimeThresholdMinutes: 30,
    },
    {
      scheduleCode: 'SCH004',
      scheduleName: 'جدول رمضان',
      scheduleNameAr: 'جدول رمضان',
      scheduleType: 'ramadan',
      workStartTime: new Date('1970-01-01T09:00:00'),
      workEndTime: new Date('1970-01-01T15:00:00'),
      breakStartTime: null,
      breakEndTime: null,
      workingDays: '0,1,2,3,4',
      lateGraceMinutes: 30,
      earlyLeaveGraceMinutes: 30,
      overtimeThresholdMinutes: 0,
    },
  ];

  for (const scheduleInfo of scheduleData) {
    const schedule = await prisma.hrWorkSchedule.upsert({
      where: {
        businessId_scheduleCode: {
          businessId: business.id,
          scheduleCode: scheduleInfo.scheduleCode,
        },
      },
      update: {},
      create: {
        businessId: business.id,
        scheduleCode: scheduleInfo.scheduleCode,
        scheduleName: scheduleInfo.scheduleName,
        scheduleType: scheduleInfo.scheduleType as any,
        workStartTime: scheduleInfo.workStartTime,
        workEndTime: scheduleInfo.workEndTime,
        breakStartTime: scheduleInfo.breakStartTime,
        breakEndTime: scheduleInfo.breakEndTime,
        workingDays: scheduleInfo.workingDays,
        lateGraceMinutes: scheduleInfo.lateGraceMinutes,
        earlyLeaveGraceMinutes: scheduleInfo.earlyLeaveGraceMinutes,
        overtimeThresholdMinutes: scheduleInfo.overtimeThresholdMinutes,
        isActive: true,
      },
    });
    hrWorkSchedules.push(schedule);
  }
  console.log(`✅ ${hrWorkSchedules.length} HR Work Schedules created`);

  // ==================== 12.1. PURCHASE REQUESTS (After HR Departments) ====================
  const purchaseRequests = [];
  for (let i = 0; i < 20; i++) {
    const year = new Date().getFullYear();
    const requestNumber = `PR-${year}-${String(i + 1).padStart(6, '0')}`;
    const requestDate = randomDate(new Date(2024, 0, 1), new Date());
    const branch = branches[randomInt(0, branches.length - 1)];
    const department = hrDepartments[randomInt(0, hrDepartments.length - 1)];
    
    const purchaseRequest = await prisma.inv_purchase_requests.upsert({
      where: { requestNumber: requestNumber },
      update: {},
      create: {
        businessId: business.id,
        branchId: branch?.id,
        requestNumber: requestNumber,
        requestDate: requestDate,
        departmentId: department?.id,
        requestedBy: users[randomInt(0, users.length - 1)].id,
        priority: ['low', 'normal', 'high', 'urgent'][randomInt(0, 3)],
        purpose: `طلب شراء ${i + 1} - ${['صيانة', 'تشغيل', 'مشروع', 'طوارئ'][randomInt(0, 3)]}`,
        status: ['draft', 'pending', 'approved', 'rejected'][randomInt(0, 3)],
        approvedBy: randomInt(0, 1) === 1 ? users[0].id : null,
        approvedAt: randomInt(0, 1) === 1 ? requestDate : null,
      }
    });

    // Create request items
    const itemCount = randomInt(1, 4);
    for (let j = 0; j < itemCount; j++) {
      const item = items[randomInt(0, items.length - 1)];
      await prisma.inv_purchase_request_items.create({
        data: {
          requestId: purchaseRequest.id,
          itemId: item.id,
          quantity: new Prisma.Decimal(randomInt(10, 100)),
          unitId: item.unitId,
          estimatedPrice: new Prisma.Decimal(randomInt(1000, 50000)),
          requiredDate: randomDate(requestDate, new Date(2025, 11, 31)),
        }
      });
    }
    purchaseRequests.push(purchaseRequest);
  }
  console.log(`✅ ${purchaseRequests.length} Purchase Requests created`);

  // ==================== FIELD OPERATIONS SYSTEM SEED DATA ====================
  console.log('🌱 Seeding Field Operations System data...');

  // Create sample field operations
  const fieldOperations = [];
  const operationTypes = ['installation', 'maintenance', 'inspection', 'meter_reading', 'repair', 'replacement'];
  const statuses = ['draft', 'scheduled', 'assigned', 'in_progress', 'completed', 'cancelled'];
  const priorities = ['low', 'medium', 'high', 'urgent'];
  const operationCustomerNames = ['أحمد محمد', 'علي حسن', 'فاطمة علي', 'محمد يوسف', 'سارة أحمد', 'خالد إبراهيم', 'نورا سالم', 'يوسف عبدالله'];
  const locations = ['منطقة الشمال', 'منطقة الجنوب', 'منطقة الشرق', 'منطقة الغرب', 'المنطقة الوسطى'];
  
  const operationData = [
    {
      operationType: 'installation',
      status: 'scheduled',
      priority: 'high',
      title: 'تركيب عداد جديد - العميل أحمد محمد',
      description: 'تركيب عداد ذكي جديد للعميل في منطقة الشمال',
      scheduledDate: new Date('2024-12-20'),
      scheduledTime: '09:00:00',
    },
    {
      operationType: 'maintenance',
      status: 'assigned',
      priority: 'urgent',
      title: 'صيانة عداد تالف - العميل علي حسن',
      description: 'إصلاح عطل في العداد - يحتاج استبدال',
      scheduledDate: new Date('2024-12-19'),
      scheduledTime: '10:00:00',
    },
    {
      operationType: 'inspection',
      status: 'in_progress',
      priority: 'medium',
      title: 'فحص دوري للعدادات - منطقة الشمال',
      description: 'فحص دوري لعدادات المنطقة',
      scheduledDate: new Date('2024-12-18'),
      scheduledTime: '08:00:00',
    },
    {
      operationType: 'installation',
      status: 'completed',
      priority: 'high',
      title: 'تركيب عداد - العميل فاطمة علي',
      description: 'تركيب عداد ذكي جديد',
      scheduledDate: new Date('2024-12-15'),
      scheduledTime: '14:00:00',
    },
    {
      operationType: 'repair',
      status: 'in_progress',
      priority: 'urgent',
      title: 'إصلاح عطل كهربائي - العميل محمد يوسف',
      description: 'إصلاح عطل في التوصيلات الكهربائية',
      scheduledDate: new Date('2024-12-17'),
      scheduledTime: '11:00:00',
    },
    {
      operationType: 'meter_reading',
      status: 'scheduled',
      priority: 'low',
      title: 'قراءة عدادات - منطقة الجنوب',
      description: 'جولة قراءة دورية للعدادات',
      scheduledDate: new Date('2024-12-21'),
      scheduledTime: '07:00:00',
    },
    {
      operationType: 'replacement',
      status: 'assigned',
      priority: 'high',
      title: 'استبدال عداد قديم - العميل سارة أحمد',
      description: 'استبدال عداد قديم بآخر جديد',
      scheduledDate: new Date('2024-12-22'),
      scheduledTime: '09:30:00',
    },
    {
      operationType: 'maintenance',
      status: 'completed',
      priority: 'medium',
      title: 'صيانة دورية - العميل خالد إبراهيم',
      description: 'صيانة دورية للعداد',
      scheduledDate: new Date('2024-12-14'),
      scheduledTime: '13:00:00',
    },
    {
      operationType: 'installation',
      status: 'scheduled',
      priority: 'high',
      title: 'تركيب عداد - العميل نورا سالم',
      description: 'تركيب عداد ذكي جديد',
      scheduledDate: new Date('2024-12-23'),
      scheduledTime: '10:00:00',
    },
    {
      operationType: 'inspection',
      status: 'scheduled',
      priority: 'medium',
      title: 'فحص جودة - منطقة الشرق',
      description: 'فحص جودة التركيبات',
      scheduledDate: new Date('2024-12-24'),
      scheduledTime: '08:00:00',
    },
    {
      operationType: 'repair',
      status: 'assigned',
      priority: 'urgent',
      title: 'إصلاح عطل - العميل يوسف عبدالله',
      description: 'إصلاح عطل طارئ في العداد',
      scheduledDate: new Date('2024-12-16'),
      scheduledTime: '15:00:00',
    },
    {
      operationType: 'meter_reading',
      status: 'completed',
      priority: 'low',
      title: 'قراءة عدادات - منطقة الغرب',
      description: 'جولة قراءة دورية',
      scheduledDate: new Date('2024-12-13'),
      scheduledTime: '06:00:00',
    },
    {
      operationType: 'installation',
      status: 'in_progress',
      priority: 'high',
      title: 'تركيب عداد - العميل أحمد محمد',
      description: 'تركيب عداد ذكي جديد',
      scheduledDate: new Date('2024-12-17'),
      scheduledTime: '12:00:00',
    },
    {
      operationType: 'maintenance',
      status: 'scheduled',
      priority: 'medium',
      title: 'صيانة وقائية - منطقة الوسطى',
      description: 'صيانة وقائية للعدادات',
      scheduledDate: new Date('2024-12-25'),
      scheduledTime: '09:00:00',
    },
    {
      operationType: 'replacement',
      status: 'assigned',
      priority: 'high',
      title: 'استبدال عداد - العميل علي حسن',
      description: 'استبدال عداد قديم',
      scheduledDate: new Date('2024-12-18'),
      scheduledTime: '14:30:00',
    },
  ];

  for (let i = 0; i < operationData.length; i++) {
    const opData = operationData[i];
    const year = new Date().getFullYear();
    const operationNumber = `OP-${year}-${String(i + 1).padStart(6, '0')}`;

    const operation = await prisma.fieldOperation.upsert({
      where: { operationNumber },
      update: {
        operationType: opData.operationType,
        status: opData.status,
        priority: opData.priority,
        title: opData.title,
        description: opData.description,
        scheduledDate: opData.scheduledDate,
        scheduledTime: opData.scheduledTime,
        estimatedDuration: randomInt(30, 120),
      },
      create: {
        businessId: business.id,
        stationId: stations.length > 0 ? stations[0].id : null,
        branchId: branches.length > 0 ? branches[0].id : null,
        operationNumber,
        operationType: opData.operationType,
        status: opData.status,
        priority: opData.priority,
        title: opData.title,
        description: opData.description,
        scheduledDate: opData.scheduledDate,
        scheduledTime: opData.scheduledTime,
        estimatedDuration: randomInt(30, 120),
        createdBy: users.length > 0 ? users[0].id : null,
      },
    });

    // Create initial status log only if it doesn't exist
    const existingLog = await prisma.fieldOperationStatusLog.findFirst({
      where: {
        operationId: operation.id,
        fromStatus: null,
        toStatus: operation.status,
      },
    });

    if (!existingLog) {
      await prisma.fieldOperationStatusLog.create({
        data: {
          operationId: operation.id,
          fromStatus: null,
          toStatus: operation.status,
          changedBy: users.length > 0 ? users[0].id : null,
          reason: 'Operation created',
        },
      });
    }

    fieldOperations.push(operation);
  }
  console.log(`✅ ${fieldOperations.length} Field Operations created`);

  // ==================== FIELD TEAMS & WORKERS SEED DATA ====================
  console.log('🌱 Seeding Field Teams & Workers data...');

  // Create Field Workers
  const fieldWorkers = [];
  const workerNames = [
    { name: 'أحمد محمد علي', code: 'FW-001' },
    { name: 'محمد حسن أحمد', code: 'FW-002' },
    { name: 'علي سعيد محمد', code: 'FW-003' },
    { name: 'فاطمة يوسف علي', code: 'FW-004' },
    { name: 'خالد إبراهيم سالم', code: 'FW-005' },
    { name: 'نورا عبدالله أحمد', code: 'FW-006' },
    { name: 'يوسف محمد علي', code: 'FW-007' },
    { name: 'سارة أحمد حسن', code: 'FW-008' },
    { name: 'عبدالرحمن خالد', code: 'FW-009' },
    { name: 'مريم علي يوسف', code: 'FW-010' },
  ];
  const specializationsList = [
    ['installation', 'maintenance'],
    ['inspection', 'meter_reading'],
    ['collection'],
    ['installation'],
    ['maintenance'],
    ['meter_reading'],
    ['inspection'],
    ['installation', 'maintenance'],
    ['collection', 'meter_reading'],
    ['maintenance', 'repair'],
  ];
  const skillsList = [
    ['electrical', 'plumbing'],
    ['electrical'],
    ['customer_service'],
    ['electrical', 'safety'],
    ['mechanical', 'electrical'],
    ['meter_reading', 'data_entry'],
    ['quality_control', 'safety'],
    ['electrical', 'installation'],
    ['customer_service', 'communication'],
    ['mechanical', 'repair'],
  ];
  
  const workerData = workerNames.map((wn, idx) => ({
    workerCode: wn.code,
    name: wn.name,
    phone: `+967-777-111-${String(idx + 1).padStart(3, '0')}`,
    email: `worker${idx + 1}@united-energy.com`,
    specializations: specializationsList[idx % specializationsList.length],
    skills: skillsList[idx % skillsList.length],
    isActive: idx < 8, // 8 active, 2 inactive
    isAvailable: idx % 2 === 0,
  }));

  for (const workerInfo of workerData) {
    const worker = await prisma.fieldWorker.upsert({
      where: { workerCode: workerInfo.workerCode },
      update: {
        name: workerInfo.name,
        phone: workerInfo.phone,
        email: workerInfo.email,
        specializations: workerInfo.specializations,
        skills: workerInfo.skills,
        isActive: workerInfo.isActive,
        isAvailable: workerInfo.isAvailable,
      },
      create: {
        businessId: business.id,
        branchId: branches.length > 0 ? branches[0].id : null,
        workerCode: workerInfo.workerCode,
        name: workerInfo.name,
        phone: workerInfo.phone,
        email: workerInfo.email,
        specializations: workerInfo.specializations,
        skills: workerInfo.skills,
        isActive: workerInfo.isActive,
        isAvailable: workerInfo.isAvailable,
        rating: 4.5,
        totalOperations: 0,
        completedOperations: 0,
        cancelledOperations: 0,
      },
    });
    fieldWorkers.push(worker);
  }
  console.log(`✅ ${fieldWorkers.length} Field Workers created`);

  // Create Field Teams
  const fieldTeams = [];
  const teamData = [
    {
      code: 'TEAM-001',
      name: 'فريق التركيب والصيانة',
      specialization: 'installation',
      maxCapacity: 10,
      description: 'فريق متخصص في تركيب وصيانة العدادات',
    },
    {
      code: 'TEAM-002',
      name: 'فريق الفحص والقراءة',
      specialization: 'inspection',
      maxCapacity: 15,
      description: 'فريق متخصص في فحص العدادات وقراءة القراءات',
    },
    {
      code: 'TEAM-003',
      name: 'فريق الصيانة الطارئة',
      specialization: 'maintenance',
      maxCapacity: 8,
      description: 'فريق متخصص في الصيانة الطارئة والإصلاحات السريعة',
    },
    {
      code: 'TEAM-004',
      name: 'فريق القراءة والتحصيل',
      specialization: 'meter_reading',
      maxCapacity: 12,
      description: 'فريق متخصص في قراءة العدادات والتحصيل',
    },
    {
      code: 'TEAM-005',
      name: 'فريق الجودة والفحص',
      specialization: 'inspection',
      maxCapacity: 6,
      description: 'فريق متخصص في فحص الجودة والموافقة على التركيبات',
    },
  ];

  for (const teamInfo of teamData) {
    const team = await prisma.fieldTeam.upsert({
      where: { code: teamInfo.code },
      update: {
        name: teamInfo.name,
        specialization: teamInfo.specialization,
        maxCapacity: teamInfo.maxCapacity,
        description: teamInfo.description,
        isActive: true,
      },
      create: {
        businessId: business.id,
        stationId: stations.length > 0 ? stations[0].id : null,
        branchId: branches.length > 0 ? branches[0].id : null,
        code: teamInfo.code,
        name: teamInfo.name,
        specialization: teamInfo.specialization,
        maxCapacity: teamInfo.maxCapacity,
        description: teamInfo.description,
        isActive: true,
      },
    });
    fieldTeams.push(team);
  }
  console.log(`✅ ${fieldTeams.length} Field Teams created`);

  // Add Workers to Teams
  if (fieldTeams.length > 0 && fieldWorkers.length > 0) {
    // Add first 2 workers to first team
    await prisma.fieldTeamMember.upsert({
      where: { teamId_workerId: { teamId: fieldTeams[0].id, workerId: fieldWorkers[0].id } },
      update: { role: 'leader', isActive: true },
      create: {
        teamId: fieldTeams[0].id,
        workerId: fieldWorkers[0].id,
        role: 'leader',
        isActive: true,
      },
    });
    await prisma.fieldTeamMember.upsert({
      where: { teamId_workerId: { teamId: fieldTeams[0].id, workerId: fieldWorkers[1].id } },
      update: { role: 'member', isActive: true },
      create: {
        teamId: fieldTeams[0].id,
        workerId: fieldWorkers[1].id,
        role: 'member',
        isActive: true,
      },
    });

    // Add second worker to second team
    await prisma.fieldTeamMember.upsert({
      where: { teamId_workerId: { teamId: fieldTeams[1].id, workerId: fieldWorkers[1].id } },
      update: { role: 'leader', isActive: true },
      create: {
        teamId: fieldTeams[1].id,
        workerId: fieldWorkers[1].id,
        role: 'leader',
        isActive: true,
      },
    });
    console.log('✅ Team Members assigned');
  }

  // ==================== FIELD MATERIAL REQUESTS & EQUIPMENT SEED DATA ====================
  console.log('🌱 Seeding Field Material Requests & Equipment data...');

  // Create Field Equipment
  const fieldEquipment = [];
  const equipmentData = [
    {
      equipmentCode: 'EQ-TOOL-001',
      name: 'مفتاح ربط كهربائي',
      equipmentType: 'tool',
      brand: 'Bosch',
      model: 'GSR 120-LI',
      serialNumber: 'SN-TOOL-001',
      status: 'available',
      description: 'مفتاح ربط كهربائي محمول',
    },
    {
      equipmentCode: 'EQ-VEHICLE-001',
      name: 'سيارة خدمة',
      equipmentType: 'vehicle',
      brand: 'Toyota',
      model: 'Hilux 2023',
      serialNumber: 'SN-VEH-001',
      status: 'available',
      description: 'سيارة خدمة ميدانية',
    },
    {
      equipmentCode: 'EQ-DEVICE-001',
      name: 'جهاز قياس الجهد',
      equipmentType: 'device',
      brand: 'Fluke',
      model: '87V',
      serialNumber: 'SN-DEV-001',
      status: 'in_use',
      description: 'جهاز قياس الجهد الكهربائي',
    },
    {
      equipmentCode: 'EQ-TOOL-002',
      name: 'مثقاب كهربائي',
      equipmentType: 'tool',
      brand: 'DeWalt',
      model: 'DCD791',
      serialNumber: 'SN-TOOL-002',
      status: 'available',
      description: 'مثقاب كهربائي لاسلكي',
    },
    {
      equipmentCode: 'EQ-VEHICLE-002',
      name: 'شاحنة خدمة',
      equipmentType: 'vehicle',
      brand: 'Ford',
      model: 'Ranger 2023',
      serialNumber: 'SN-VEH-002',
      status: 'in_use',
      description: 'شاحنة خدمة ميدانية',
    },
    {
      equipmentCode: 'EQ-DEVICE-002',
      name: 'جهاز قياس التيار',
      equipmentType: 'device',
      brand: 'Fluke',
      model: '376 FC',
      serialNumber: 'SN-DEV-002',
      status: 'available',
      description: 'جهاز قياس التيار الكهربائي',
    },
    {
      equipmentCode: 'EQ-TOOL-003',
      name: 'منشار كهربائي',
      equipmentType: 'tool',
      brand: 'Makita',
      model: 'DHS680Z',
      serialNumber: 'SN-TOOL-003',
      status: 'maintenance',
      description: 'منشار كهربائي لاسلكي',
    },
    {
      equipmentCode: 'EQ-DEVICE-003',
      name: 'جهاز اختبار العزل',
      equipmentType: 'device',
      brand: 'Megger',
      model: 'MIT515',
      serialNumber: 'SN-DEV-003',
      status: 'available',
      description: 'جهاز اختبار العزل الكهربائي',
    },
    {
      equipmentCode: 'EQ-TOOL-004',
      name: 'مفتاح ربط عزم',
      equipmentType: 'tool',
      brand: 'Bosch',
      model: 'GDS 18 V-21',
      serialNumber: 'SN-TOOL-004',
      status: 'in_use',
      description: 'مفتاح ربط عزم كهربائي',
    },
    {
      equipmentCode: 'EQ-DEVICE-004',
      name: 'جهاز قياس الطاقة',
      equipmentType: 'device',
      brand: 'Fluke',
      model: '1738',
      serialNumber: 'SN-DEV-004',
      status: 'available',
      description: 'جهاز قياس الطاقة الكهربائية',
    },
  ];

  for (const equipmentInfo of equipmentData) {
    const equipment = await prisma.fieldEquipment.upsert({
      where: { equipmentCode: equipmentInfo.equipmentCode },
      update: {
        name: equipmentInfo.name,
        equipmentType: equipmentInfo.equipmentType,
        brand: equipmentInfo.brand,
        model: equipmentInfo.model,
        serialNumber: equipmentInfo.serialNumber,
        status: equipmentInfo.status as any,
        description: equipmentInfo.description,
      },
      create: {
        businessId: business.id,
        branchId: branches.length > 0 ? branches[0].id : null,
        stationId: stations.length > 0 ? stations[0].id : null,
        equipmentCode: equipmentInfo.equipmentCode,
        name: equipmentInfo.name,
        equipmentType: equipmentInfo.equipmentType,
        brand: equipmentInfo.brand,
        model: equipmentInfo.model,
        serialNumber: equipmentInfo.serialNumber,
        status: equipmentInfo.status as any,
        description: equipmentInfo.description,
      },
    });
    fieldEquipment.push(equipment);
  }
  console.log(`✅ ${fieldEquipment.length} Field Equipment created`);

  // Create Field Material Requests (if we have operations and items)
  if (fieldOperations.length > 0 && items.length > 0) {
    const materialRequests = [];
    const year = new Date().getFullYear();

    const requestStatuses = ['pending', 'approved', 'issued', 'partially_issued', 'completed'];
    for (let i = 0; i < 10; i++) {
      const requestNumber = `MR-${year}-${String(i + 1).padStart(6, '0')}`;
      const operation = fieldOperations[i % fieldOperations.length];
      const item1 = items[i % items.length];
      const item2 = items[(i + 1) % items.length];
      const status = requestStatuses[i % requestStatuses.length];

      // Check if request already exists
      const existingRequest = await prisma.fieldMaterialRequest.findUnique({
        where: { requestNumber },
        include: { items: true },
      });

      let request;
      if (existingRequest) {
        // Update existing request
        request = await prisma.fieldMaterialRequest.update({
          where: { requestNumber },
          data: {
            status: status as any,
            requestDate: randomDate(new Date('2024-12-01'), new Date()),
          },
        });
      } else {
        // Create new request
        request = await prisma.fieldMaterialRequest.create({
          data: {
            businessId: business.id,
            branchId: operation.branchId,
            stationId: operation.stationId,
            operationId: operation.id,
            requestNumber,
            requestDate: randomDate(new Date('2024-12-01'), new Date()),
            requestedBy: users.length > 0 ? users[i % users.length].id : null,
            status: status as any,
            items: {
              create: [
                {
                  itemId: item1.id,
                  requestedQuantity: randomDecimal(10, 50, 2),
                  issuedQuantity: (status === 'issued' || status === 'partially_issued' || status === 'completed') ? randomDecimal(5, 20, 2) : 0,
                  returnedQuantity: status === 'completed' ? randomDecimal(0, 5, 2) : 0,
                },
                {
                  itemId: item2.id,
                  requestedQuantity: randomDecimal(5, 25, 2),
                  issuedQuantity: (status === 'issued' || status === 'partially_issued' || status === 'completed') ? randomDecimal(3, 15, 2) : 0,
                  returnedQuantity: status === 'completed' ? randomDecimal(0, 3, 2) : 0,
                },
              ],
            },
          },
        });
      }
      materialRequests.push(request);
    }
    console.log(`✅ ${materialRequests.length} Material Requests created`);
  }

  // ==================== FIELD INSPECTIONS & APPROVALS SEED DATA ====================
  console.log('🌱 Seeding Field Inspections & Approvals data...');

  // Create Inspection Checklists
  const inspectionChecklists = [];
  const checklistData = [
    {
      name: 'قائمة فحص التركيب',
      operationType: 'installation',
      items: [
        { id: '1', name: 'التحقق من سلامة العداد', required: true },
        { id: '2', name: 'التحقق من التوصيلات الكهربائية', required: true },
        { id: '3', name: 'التحقق من الختم', required: true },
        { id: '4', name: 'التحقق من القراءة الابتدائية', required: true },
      ],
    },
    {
      name: 'قائمة فحص الصيانة',
      operationType: 'maintenance',
      items: [
        { id: '1', name: 'فحص حالة العداد', required: true },
        { id: '2', name: 'فحص التوصيلات', required: true },
        { id: '3', name: 'فحص الأمان', required: true },
      ],
    },
  ];

  for (const checklistInfo of checklistData) {
    const checklist = await prisma.fieldInspectionChecklist.create({
      data: {
        businessId: business.id,
        name: checklistInfo.name,
        operationType: checklistInfo.operationType,
        items: checklistInfo.items as any,
        isActive: true,
      },
    });
    inspectionChecklists.push(checklist);
  }
  console.log(`✅ ${inspectionChecklists.length} Inspection Checklists created`);

  // Create Inspections (if we have operations and users)
  if (fieldOperations.length > 0 && users.length > 0) {
    const inspections = [];
    const inspectionTypes = ['quality', 'safety', 'completion'];
    const statuses = ['pending', 'passed', 'failed', 'conditional'];

    for (let i = 0; i < 10; i++) {
      const operation = fieldOperations[i % fieldOperations.length];
      const inspector = users[i % users.length];
      const inspectionNumber = `INS-${String(i + 1).padStart(6, '0')}`;
      const inspectionType = inspectionTypes[i % inspectionTypes.length];
      const status = statuses[i % statuses.length];

      // Check if inspection already exists
      const existingInspection = await prisma.fieldInspection.findUnique({
        where: { inspectionNumber },
        include: { items: true },
      });

      let inspection;
      if (existingInspection) {
        // Update existing inspection
        inspection = await prisma.fieldInspection.update({
          where: { inspectionNumber },
          data: {
            status,
            overallScore: status === 'passed' ? randomDecimal(3.5, 5.0, 2) : status === 'failed' ? randomDecimal(0, 2.5, 2) : null,
            inspectionDate: randomDate(new Date('2024-12-01'), new Date()),
          },
        });
      } else {
        // Create new inspection
        inspection = await prisma.fieldInspection.create({
          data: {
            businessId: business.id,
            operationId: operation.id,
            inspectionNumber,
            inspectionType,
            inspectorId: inspector.id,
            inspectionDate: randomDate(new Date('2024-12-01'), new Date()),
            status,
            overallScore: status === 'passed' ? randomDecimal(3.5, 5.0, 2) : status === 'failed' ? randomDecimal(0, 2.5, 2) : null,
            checklistId: inspectionChecklists.length > 0 ? inspectionChecklists[i % inspectionChecklists.length].id : null,
            notes: `ملاحظات الفحص ${i + 1}`,
            items: {
              create: [
                {
                  itemName: 'التحقق من سلامة العداد',
                  isPassed: status === 'passed',
                  score: status === 'passed' ? randomDecimal(4.0, 5.0, 2) : randomDecimal(0, 2.0, 2),
                  notes: 'تم التحقق من سلامة العداد',
                },
                {
                  itemName: 'التحقق من التوصيلات الكهربائية',
                  isPassed: status === 'passed',
                  score: status === 'passed' ? randomDecimal(4.0, 5.0, 2) : randomDecimal(0, 2.0, 2),
                  notes: 'تم التحقق من التوصيلات',
                },
              ],
            },
          },
        });
      }
      inspections.push(inspection);
    }
    console.log(`✅ ${inspections.length} Inspections created`);
  }

  // Create Operation Approvals (if we have operations and users)
  if (fieldOperations.length > 0 && users.length > 0) {
    const approvals = [];
    const approvalStatuses = ['pending', 'approved', 'rejected'];

    for (let i = 0; i < 8; i++) {
      const operation = fieldOperations[i % fieldOperations.length];
      const approver = users[i % users.length];
      const status = approvalStatuses[i % approvalStatuses.length];

      const approval = await prisma.fieldOperationApproval.create({
        data: {
          operationId: operation.id,
          approvalLevel: i + 1,
          approverId: approver.id,
          status,
          decisionDate: status !== 'pending' ? new Date() : null,
          notes: status === 'approved' ? 'تمت الموافقة' : status === 'rejected' ? 'تم الرفض' : 'قيد المراجعة',
        },
      });
      approvals.push(approval);
    }
    console.log(`✅ ${approvals.length} Operation Approvals created`);
  }

  // ==================== FIELD EQUIPMENT MOVEMENTS ====================
  console.log('🌱 Seeding Field Equipment Movements...');
  if (fieldEquipment.length > 0 && fieldOperations.length > 0) {
    const equipmentMovements = [];
    const movementTypes = ['checkout', 'return', 'transfer', 'maintenance'];
    
    for (let i = 0; i < 20; i++) {
      const equipment = fieldEquipment[randomInt(0, fieldEquipment.length - 1)];
      const operation = fieldOperations[randomInt(0, fieldOperations.length - 1)];
      const movementType = movementTypes[randomInt(0, movementTypes.length - 1)];
      const movementDate = randomDate(new Date(2024, 0, 1), new Date());
      
      const movement = await prisma.fieldEquipmentMovement.create({
        data: {
          businessId: business.id,
          equipmentId: equipment.id,
          movementType: movementType,
          toHolderId: operation.id,
          toHolderType: 'operation',
          referenceType: 'operation',
          referenceId: operation.id,
          movementDate: movementDate,
          expectedReturnDate: movementType === 'checkout' ? randomDate(movementDate, new Date(2025, 11, 31)) : null,
          status: ['active', 'returned'][randomInt(0, 1)],
          notes: `حركة ${movementType} للمعدات ${equipment.name}`,
        }
      });
      equipmentMovements.push(movement);
    }
    console.log(`✅ ${equipmentMovements.length} Field Equipment Movements created`);
  }

  // ==================== HR EMPLOYEES ====================
  console.log('🌱 Seeding HR Employees...');
  const hrEmployees = [];
  const employeeNames = [
    { name: 'أحمد محمد علي', code: 'EMP-001' },
    { name: 'محمد حسن أحمد', code: 'EMP-002' },
    { name: 'علي سعيد محمد', code: 'EMP-003' },
    { name: 'فاطمة يوسف علي', code: 'EMP-004' },
    { name: 'خالد إبراهيم سالم', code: 'EMP-005' },
    { name: 'نورا عبدالله أحمد', code: 'EMP-006' },
    { name: 'يوسف محمد علي', code: 'EMP-007' },
    { name: 'سارة أحمد حسن', code: 'EMP-008' },
    { name: 'عبدالرحمن خالد', code: 'EMP-009' },
    { name: 'مريم علي يوسف', code: 'EMP-010' },
    { name: 'حسام الدين محمد', code: 'EMP-011' },
    { name: 'ليلى أحمد حسن', code: 'EMP-012' },
    { name: 'طارق يوسف علي', code: 'EMP-013' },
    { name: 'هند محمد سالم', code: 'EMP-014' },
    { name: 'وائل خالد أحمد', code: 'EMP-015' },
  ];

  for (let i = 0; i < employeeNames.length; i++) {
    const empData = employeeNames[i];
    const department = hrDepartments[randomInt(0, hrDepartments.length - 1)];
    const position = hrPositions.filter(p => p.departmentId === department.id)[0] || hrPositions[0];
    const salaryGrade = hrSalaryGrades[randomInt(0, hrSalaryGrades.length - 1)];
    const workSchedule = hrWorkSchedules[randomInt(0, hrWorkSchedules.length - 1)];
    const branch = branches[randomInt(0, branches.length - 1)];
    const hireDate = randomDate(new Date(2020, 0, 1), new Date(2023, 11, 31));

    const employee = await prisma.hrEmployee.upsert({
      where: { employeeNumber: empData.code },
      update: {
        firstName: empData.name.split(' ')[0],
        lastName: empData.name.split(' ').slice(1).join(' '),
        fullNameAr: empData.name,
        email: `employee${i + 1}@united-energy.com`,
        phone: `+967-777-${String(i + 1).padStart(7, '0')}`,
      },
      create: {
        businessId: business.id,
        branchId: branch?.id,
        employeeNumber: empData.code,
        firstName: empData.name.split(' ')[0],
        lastName: empData.name.split(' ').slice(1).join(' '),
        fullNameAr: empData.name,
        email: `employee${i + 1}@united-energy.com`,
        phone: `+967-777-${String(i + 1).padStart(7, '0')}`,
        mobile: `+967-7${randomInt(10000000, 99999999)}`,
        idType: 'national_id',
        idNumber: `${randomInt(100000, 999999)}`,
        gender: ['male', 'female'][randomInt(0, 1)],
        dateOfBirth: randomDate(new Date(1980, 0, 1), new Date(1995, 11, 31)),
        // employmentStatus is in HrEmploymentDetail, not HrEmployee
      }
    });

    // Check if employment details exist
    const existingEmployment = await prisma.hrEmploymentDetail.findFirst({
      where: { employeeId: employee.id },
    });

    if (!existingEmployment) {
      // Create employment details
      await prisma.hrEmploymentDetail.create({
        data: {
          employeeId: employee.id,
          hireDate: hireDate,
          contractType: ['permanent', 'contract', 'temporary'][randomInt(0, 2)],
          jobTitle: (position as any).titleAr || (position as any).title || 'موظف',
          jobTitleAr: (position as any).titleAr || (position as any).title || 'موظف',
          departmentId: department.id,
          positionId: position.id,
          managerId: i > 0 ? hrEmployees[randomInt(0, Math.min(i - 1, hrEmployees.length - 1))]?.id : null,
          workLocation: branch?.nameAr || 'المكتب الرئيسي',
          stationId: stations[randomInt(0, stations.length - 1)]?.id,
          workSchedule: 'full_time',
          workingHoursPerWeek: new Prisma.Decimal(40),
          employmentStatus: 'active',
          // salaryGradeId is not in HrEmploymentDetail - it's in HrEmployee or calculated from position
        }
      });
    }

    // Check if employee schedule exists
    const existingSchedule = await prisma.hrEmployeeSchedule.findFirst({
      where: { employeeId: employee.id, isCurrent: true },
    });

    if (!existingSchedule) {
      // Create employee schedule
      await prisma.hrEmployeeSchedule.create({
        data: {
          employeeId: employee.id,
          scheduleId: workSchedule.id,
          effectiveFrom: hireDate,
          isCurrent: true,
          createdBy: users[0].id,
        }
      });
    }

    hrEmployees.push(employee);
  }
  console.log(`✅ ${hrEmployees.length} HR Employees created`);

  // ==================== HR ATTENDANCE ====================
  console.log('🌱 Seeding HR Attendance...');
  if (hrEmployees.length > 0) {
    const attendanceRecords = [];
    const startDate = new Date(2024, 11, 1); // December 2024
    const endDate = new Date();

    for (const employee of hrEmployees.slice(0, 10)) { // First 10 employees
      // Get employee's current schedule
      const employeeSchedule = await prisma.hrEmployeeSchedule.findFirst({
        where: { employeeId: employee.id, isCurrent: true },
        include: { schedule: true }
      });
      if (!employeeSchedule || !employeeSchedule.schedule) continue;

      const workSchedule = employeeSchedule.schedule;
      if (!workSchedule.workStartTime || !workSchedule.workEndTime) continue;
      
      const workStartTime = workSchedule.workStartTime;
      const workEndTime = workSchedule.workEndTime;

      for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
        // Skip weekends (Friday = 5, Saturday = 6)
        if (date.getDay() === 5 || date.getDay() === 6) continue;

        const attendanceDate = new Date(date);
        const firstPunchIn = new Date(workStartTime);
        firstPunchIn.setFullYear(attendanceDate.getFullYear());
        firstPunchIn.setMonth(attendanceDate.getMonth());
        firstPunchIn.setDate(attendanceDate.getDate());
        firstPunchIn.setHours(firstPunchIn.getHours() + randomInt(-15, 15)); // ±15 minutes

        const lastPunchOut = new Date(workEndTime);
        lastPunchOut.setFullYear(attendanceDate.getFullYear());
        lastPunchOut.setMonth(attendanceDate.getMonth());
        lastPunchOut.setDate(attendanceDate.getDate());
        lastPunchOut.setHours(lastPunchOut.getHours() + randomInt(-30, 60)); // ±30 to +60 minutes

        const status = randomInt(0, 10) < 8 ? 'present' : randomInt(0, 1) === 0 ? 'absent' : 'late';
        
        if (status !== 'absent') {
          const actualWorkMinutes = status === 'present' ? randomInt(450, 540) : randomInt(300, 450); // 7.5-9 hours or 5-7.5 hours
          const expectedWorkMinutes = 480; // 8 hours
          const lateMinutes = status === 'late' ? randomInt(15, 60) : 0;
          const overtimeMinutes = status === 'present' && randomInt(0, 1) === 1 ? randomInt(30, 120) : 0;

          await prisma.hrDailyAttendance.upsert({
            where: {
              employeeId_attendanceDate: {
                employeeId: employee.id,
                attendanceDate: attendanceDate,
              },
            },
            update: {
              firstPunchIn: firstPunchIn,
              lastPunchOut: status === 'present' ? lastPunchOut : undefined,
              scheduleId: workSchedule.id,
              expectedStart: workStartTime,
              expectedEnd: workEndTime,
              actualWorkMinutes: actualWorkMinutes,
              expectedWorkMinutes: expectedWorkMinutes,
              lateMinutes: lateMinutes,
              overtimeMinutes: overtimeMinutes,
              status: status,
              notes: status === 'late' ? 'تأخر في الحضور' : null,
            },
            create: {
              employeeId: employee.id,
              attendanceDate: attendanceDate,
              firstPunchIn: firstPunchIn,
              lastPunchOut: status === 'present' ? lastPunchOut : undefined,
              scheduleId: workSchedule.id,
              expectedStart: workStartTime,
              expectedEnd: workEndTime,
              actualWorkMinutes: actualWorkMinutes,
              expectedWorkMinutes: expectedWorkMinutes,
              lateMinutes: lateMinutes,
              overtimeMinutes: overtimeMinutes,
              status: status,
              notes: status === 'late' ? 'تأخر في الحضور' : null,
            }
          });
          attendanceRecords.push({ employeeId: employee.id, date: attendanceDate });
        }
      }
    }
    console.log(`✅ ${attendanceRecords.length} HR Attendance records created`);
  }

  // ==================== HR PAYROLL ====================
  console.log('🌱 Seeding HR Payroll...');
  if (hrEmployees.length > 0) {
    const payrollRuns = [];
    const months = [
      { year: 2024, month: 10, name: 'أكتوبر 2024' },
      { year: 2024, month: 11, name: 'نوفمبر 2024' },
      { year: 2024, month: 12, name: 'ديسمبر 2024' },
    ];

    for (const monthData of months) {
      const payrollNumber = `PAY-${monthData.year}-${String(monthData.month).padStart(2, '0')}`;
      const payrollDate = new Date(monthData.year, monthData.month - 1, 25);

      const startDate = new Date(monthData.year, monthData.month - 1, 1);
      const endDate = new Date(monthData.year, monthData.month, 0);

      const payrollRun = await prisma.hrPayrollRun.upsert({
        where: { payrollNumber: payrollNumber },
        update: {
          status: ['draft', 'calculated', 'approved', 'paid'][randomInt(0, 3)],
          paymentDate: payrollDate,
        },
        create: {
          businessId: business.id,
          branchId: branches[0]?.id,
          payrollNumber: payrollNumber,
          periodYear: monthData.year,
          periodMonth: monthData.month,
          startDate: startDate,
          endDate: endDate,
          paymentDate: payrollDate,
          status: ['draft', 'calculated', 'approved', 'paid'][randomInt(0, 3)],
          totalEmployees: 0,
          totalGross: new Prisma.Decimal(0),
          totalDeductions: new Prisma.Decimal(0),
          totalNet: new Prisma.Decimal(0),
          calculatedBy: users[0].id,
          calculatedAt: payrollDate,
          approvedBy: randomInt(0, 1) === 1 ? users[0].id : null,
          approvedAt: randomInt(0, 1) === 1 ? payrollDate : null,
        },
      });

      // Create payroll details for each employee
      let totalGross = 0;
      let totalDeductions = 0;
      let totalNet = 0;
      let employeeCount = 0;

      for (const emp of hrEmployees.slice(0, 10)) {
        const employmentDetail = await prisma.hrEmploymentDetail.findFirst({
          where: { employeeId: emp.id }
        });
        if (!employmentDetail) continue;
        
        // Use a default salary grade or get from position
        const salaryGrade = hrSalaryGrades[randomInt(0, hrSalaryGrades.length - 1)];

        const minSalary = (salaryGrade as any).minSalary ? Math.floor(parseFloat((salaryGrade as any).minSalary.toString())) : 50000;
        const maxSalary = (salaryGrade as any).maxSalary ? Math.floor(parseFloat((salaryGrade as any).maxSalary.toString())) : 200000;
        const basicSalary = randomInt(minSalary, maxSalary);
        const housingPct = (salaryGrade as any).housingAllowancePct ? parseFloat((salaryGrade as any).housingAllowancePct.toString()) : 25;
        const housingAllowance = Math.floor(basicSalary * (housingPct / 100));
        const transportAllowance = (salaryGrade as any).transportAllowance ? Math.floor(parseFloat((salaryGrade as any).transportAllowance.toString())) : 10000;
        const otherAllowances = randomInt(0, 30000);
        
        const totalEarnings = basicSalary + housingAllowance + transportAllowance + otherAllowances;
        const deductions = Math.floor(totalEarnings * 0.1); // 10% deductions
        const netSalary = totalEarnings - deductions;
        
        totalGross += totalEarnings;
        totalDeductions += deductions;
        totalNet += netSalary;
        employeeCount++;

        await prisma.hrPayrollDetail.create({
          data: {
            payrollId: payrollRun.id,
            employeeId: emp.id,
            workingDays: 22,
            actualDays: randomInt(20, 22),
            absentDays: 22 - randomInt(20, 22),
            basicSalary: new Prisma.Decimal(basicSalary),
            housingAllowance: new Prisma.Decimal(housingAllowance),
            transportAllowance: new Prisma.Decimal(transportAllowance),
            otherAllowances: new Prisma.Decimal(otherAllowances),
            totalEarnings: new Prisma.Decimal(totalEarnings),
            absenceDeduction: new Prisma.Decimal(deductions * 0.5),
            lateDeduction: new Prisma.Decimal(deductions * 0.3),
            otherDeductions: new Prisma.Decimal(deductions * 0.2),
            totalDeductions: new Prisma.Decimal(deductions),
            netSalary: new Prisma.Decimal(netSalary),
          }
        });
      }

      await prisma.hrPayrollRun.update({
        where: { id: payrollRun.id },
        data: {
          totalEmployees: employeeCount,
          totalGross: new Prisma.Decimal(totalGross),
          totalDeductions: new Prisma.Decimal(totalDeductions),
          totalNet: new Prisma.Decimal(totalNet),
        }
      });
      payrollRuns.push(payrollRun);
    }
    console.log(`✅ ${payrollRuns.length} HR Payroll Runs created`);
  }

  console.log('🚀 Comprehensive seed completed successfully!');
  console.log(`
📊 Summary:
  - Business: 1
  - Company: 1
  - Branches: ${branches.length}
  - Users: ${users.length}
  - Roles: ${rolesData.length}
  - Stations: ${stations.length}
  - Customers: ${customers.length}
  - Meters: ${meters.length}
  - Items: ${items.length}
  - Suppliers: ${suppliers.length}
  - Collectors: ${collectors.length}
  - Assets: ${assets.length}
  - Field Operations: ${fieldOperations.length}
  - Field Teams: ${fieldTeams.length}
  - Field Workers: ${fieldWorkers.length}
  - Field Equipment: ${fieldEquipment.length}
  - Inspection Checklists: ${inspectionChecklists.length}
  - Technicians: ${technicians.length}
  - Contractors: ${contractors.length}
  - Distribution Boxes: ${distributionBoxes.length}
  - Migration Plans: ${migrationPlans.length}
  - Spare Parts: ${spareParts.length}
  - Maintenance Plans: ${maintenancePlans.length}
  - HR Departments: ${hrDepartments.length}
  - HR Positions: ${hrPositions.length}
  - HR Leave Types: ${hrLeaveTypes.length}
  - HR Salary Grades: ${hrSalaryGrades.length}
  - HR Work Schedules: ${hrWorkSchedules.length}
  - And much more...
  `);

  // ==================== BILLING SYSTEM SEED DATA ====================
  
  console.log('🌱 Seeding billing system data...');

  // Create Billing Tariffs
  const billingTariffs = [
    { code: 'TAR-RES', name: 'Residential Tariff', type: 'residential', rate: 10.5 },
    { code: 'TAR-COM', name: 'Commercial Tariff', type: 'commercial', rate: 15.0 },
    { code: 'TAR-IND', name: 'Industrial Tariff', type: 'industrial', rate: 20.0 },
    { code: 'TAR-GOV', name: 'Government Tariff', type: 'government', rate: 12.0 },
    { code: 'TAR-AGR', name: 'Agricultural Tariff', type: 'agricultural', rate: 8.0 },
  ];

  const createdBillingTariffs = [];
  for (const tariffData of billingTariffs) {
    const tariff = await prisma.coreTariff.upsert({
      where: { code: tariffData.code },
      update: {},
      create: {
        code: tariffData.code,
        name: tariffData.name,
        type: tariffData.type,
        rate: tariffData.rate,
        isActive: true,
      },
    });
    createdBillingTariffs.push(tariff);
  }
  console.log(`✅ ${createdBillingTariffs.length} Billing Tariffs created`);

  // Create Subscription Pricing
  const subscriptionPricing = [
    {
      code: 'PRICE-RES',
      name: 'Residential Subscription Pricing',
      customerType: 'residential',
      subscriptionFee: 20000,
      connectionFee: 5000,
      meterCost: 15000,
      depositAmount: 10000,
      depositRefundable: true,
      effectiveFrom: new Date('2024-01-01'),
    },
    {
      code: 'PRICE-COM',
      name: 'Commercial Subscription Pricing',
      customerType: 'commercial',
      subscriptionFee: 50000,
      connectionFee: 10000,
      meterCost: 25000,
      depositAmount: 25000,
      depositRefundable: true,
      effectiveFrom: new Date('2024-01-01'),
    },
    {
      code: 'PRICE-IND',
      name: 'Industrial Subscription Pricing',
      customerType: 'industrial',
      subscriptionFee: 100000,
      connectionFee: 20000,
      meterCost: 50000,
      depositAmount: 50000,
      depositRefundable: true,
      effectiveFrom: new Date('2024-01-01'),
    },
  ];

  for (const pricingData of subscriptionPricing) {
    await prisma.coreSubscriptionPricing.upsert({
      where: { code: pricingData.code },
      update: {},
      create: {
        businessId: business.id,
        ...pricingData,
      },
    });
  }
  console.log(`✅ ${subscriptionPricing.length} Subscription Pricing created`);

  // Create Subsidy Programs
  const subsidyPrograms = [
    {
      code: 'SUB-001',
      name: 'Residential Subsidy Program',
      fundingEntity: 'Ministry of Electricity',
      monthlyQuotaKwh: 200,
      ratePerKwh: 5.0,
      isActive: true,
    },
    {
      code: 'SUB-002',
      name: 'Agricultural Subsidy Program',
      fundingEntity: 'Ministry of Agriculture',
      monthlyQuotaKwh: 300,
      ratePerKwh: 3.0,
      isActive: true,
    },
  ];

  for (const programData of subsidyPrograms) {
    await prisma.coreSubsidyProgram.upsert({
      where: { code: programData.code },
      update: {},
      create: programData,
    });
  }
  console.log(`✅ ${subsidyPrograms.length} Subsidy Programs created`);

  // Create Payment Methods
  const paymentMethods = [
    { code: 'CASH', name: 'Cash', methodType: 'cash', requiresReference: false },
    { code: 'BANK', name: 'Bank Transfer', methodType: 'bank_transfer', requiresReference: true },
    { code: 'CARD', name: 'Card', methodType: 'card', requiresReference: true },
    { code: 'STS', name: 'STS Prepaid', methodType: 'sts', requiresReference: false },
    { code: 'CHECK', name: 'Check', methodType: 'check', requiresReference: true },
  ];

  for (const methodData of paymentMethods) {
    await prisma.corePaymentMethod.upsert({
      where: { code: methodData.code },
      update: {},
      create: methodData,
    });
  }
  console.log(`✅ ${paymentMethods.length} Payment Methods created`);

  // Create Sample Customers
  const sampleCustomers = [
    {
      customerNumber: 'CUS-2024-000001',
      name: 'محمد علي أحمد',
      nameEn: 'Mohammed Ali Ahmed',
      customerType: 'residential',
      mobile: '777123456',
      email: 'mohammed.ali@example.com',
      address: 'شارع الزبيري، صنعاء',
      city: 'صنعاء',
      district: 'الزبيري',
      status: 'active',
      creditLimit: 0,
      isSubsidized: true,
      paymentTerms: 'prepaid',
      billingCycle: 'monthly',
    },
    {
      customerNumber: 'CUS-2024-000002',
      name: 'سوبر ماركت الهدى',
      nameEn: 'Al-Huda Supermarket',
      customerType: 'commercial',
      mobile: '777654321',
      email: 'info@alhuda.com',
      address: 'شارع الزبيري، صنعاء',
      city: 'صنعاء',
      district: 'الزبيري',
      status: 'active',
      creditLimit: 50000,
      isSubsidized: false,
      paymentTerms: 'postpaid',
      billingCycle: 'monthly',
    },
    {
      customerNumber: 'CUS-2024-000003',
      name: 'مصنع الأمل',
      nameEn: 'Al-Amal Factory',
      customerType: 'industrial',
      mobile: '777987654',
      email: 'info@alamal.com',
      address: 'المنطقة الصناعية، صنعاء',
      city: 'صنعاء',
      district: 'المنطقة الصناعية',
      status: 'active',
      creditLimit: 200000,
      isSubsidized: false,
      paymentTerms: 'postpaid',
      billingCycle: 'monthly',
    },
  ];

  for (const customerData of sampleCustomers) {
    await prisma.coreCustomer.upsert({
      where: { customerNumber: customerData.customerNumber },
      update: {},
      create: {
        businessId: business.id,
        branchId: branches[0].id,
        ...customerData,
        tariffId: createdBillingTariffs.find(t => t.type === customerData.customerType)?.id || createdBillingTariffs[0].id,
      },
    });
  }
  console.log(`✅ ${sampleCustomers.length} Sample Customers created`);

  // Create Billing Cycles
  const now = new Date();
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const billingCycles = [
    {
      cycleCode: `CYC-${now.getFullYear()}-${String(now.getMonth()).padStart(2, '0')}`,
      cycleName: `Billing Cycle ${now.toLocaleString('default', { month: 'long', year: 'numeric' })}`,
      startDate: currentMonth,
      endDate: nextMonth,
      readingStartDate: currentMonth,
      readingEndDate: new Date(currentMonth.getTime() + 10 * 24 * 60 * 60 * 1000),
      billingDate: new Date(currentMonth.getTime() + 15 * 24 * 60 * 60 * 1000),
      dueDate: new Date(nextMonth.getTime() + 7 * 24 * 60 * 60 * 1000),
      status: 'reading',
    },
    {
      cycleCode: `CYC-${prevMonth.getFullYear()}-${String(prevMonth.getMonth()).padStart(2, '0')}`,
      cycleName: `Billing Cycle ${prevMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}`,
      startDate: prevMonth,
      endDate: currentMonth,
      readingStartDate: prevMonth,
      readingEndDate: new Date(prevMonth.getTime() + 10 * 24 * 60 * 60 * 1000),
      billingDate: new Date(prevMonth.getTime() + 15 * 24 * 60 * 60 * 1000),
      dueDate: new Date(currentMonth.getTime() + 7 * 24 * 60 * 60 * 1000),
      status: 'closed',
    },
  ];

  const createdCycles = [];
  for (const cycleData of billingCycles) {
    const cycle = await prisma.coreBillingCycle.upsert({
      where: { cycleCode: cycleData.cycleCode },
      update: {},
      create: cycleData,
    });
    createdCycles.push(cycle);
  }
  console.log(`✅ ${billingCycles.length} Billing Cycles created`);

  // Get created customers for meter readings
  const allCustomers = await prisma.coreCustomer.findMany({
    where: { businessId: business.id },
    include: { meter: true },
  });

  // Create Sample Meter Readings
  const meterReadings = [];
  for (const customer of allCustomers) {
    if (!customer.meter) continue;

    const readingDate = new Date(currentMonth);
    readingDate.setDate(readingDate.getDate() + Math.floor(Math.random() * 10));

    const previousReading = Math.floor(Math.random() * 10000);
    const currentReading = previousReading + Math.floor(Math.random() * 500) + 100;
    const consumption = currentReading - previousReading;

    const reading = await prisma.coreMeterReading.create({
      data: {
        businessId: business.id,
        customerId: customer.id,
        meterId: customer.meter.id,
        readingDate,
        previousReading,
        currentReading,
        consumption,
        readingMethod: 'manual',
        isVerified: Math.random() > 0.3, // 70% verified
      },
    });
    meterReadings.push(reading);
  }
  console.log(`✅ ${meterReadings.length} Meter Readings created`);

  // Create Sample Invoices
  const invoices = [];
  for (const customer of allCustomers.slice(0, 5)) { // Create invoices for first 5 customers
    const invoiceDate = new Date(currentMonth);
    invoiceDate.setDate(invoiceDate.getDate() + 15);

    // Get customer's latest reading
    const latestReading = await prisma.coreMeterReading.findFirst({
      where: {
        customerId: customer.id,
        meterId: customer.meterId || undefined,
      },
      orderBy: { readingDate: 'desc' },
    });

    const subtotal = Math.floor(Math.random() * 50000) + 10000;
    const taxAmount = subtotal * 0.05;
    const totalAmount = subtotal + taxAmount;
    const previousBalance = Number(customer.currentBalance || 0);
    const finalTotal = totalAmount + previousBalance;

    const invoiceNumber = `INV-${now.getFullYear()}-${String(invoices.length + 1).padStart(6, '0')}`;
    const invoice = await prisma.coreInvoice.upsert({
      where: { invoiceNumber },
      update: {},
      create: {
        businessId: business.id,
        branchId: customer.branchId,
        customerId: customer.id,
        invoiceNumber,
        invoiceDate,
        dueDate: new Date(invoiceDate.getTime() + 30 * 24 * 60 * 60 * 1000),
        periodFrom: createdCycles[0].startDate,
        periodTo: createdCycles[0].endDate,
        previousReading: latestReading?.previousReading || 0,
        currentReading: latestReading?.currentReading || 0,
        consumption: latestReading?.consumption || 0,
        energyCharges: subtotal * 0.8,
        fixedCharges: subtotal * 0.15,
        meterRent: subtotal * 0.05,
        subtotal,
        taxAmount,
        previousBalance,
        totalAmount: finalTotal,
        remainingAmount: finalTotal,
        status: Math.random() > 0.5 ? 'issued' : 'draft',
        billingCycleId: createdCycles[0].id,
      },
    });
    invoices.push(invoice);
  }
  console.log(`✅ ${invoices.length} Sample Invoices created`);

  // Create Sample Payments
  const payments = [];
  for (const invoice of invoices.slice(0, 3)) { // Create payments for first 3 invoices
    const paymentDate = new Date(invoice.invoiceDate);
    paymentDate.setDate(paymentDate.getDate() + Math.floor(Math.random() * 10));

    const paymentNumber = `PAY-${now.getFullYear()}-${String(payments.length + 1).padStart(6, '0')}`;
    const payment = await prisma.corePayment.upsert({
      where: { paymentNumber },
      update: {},
      create: {
        businessId: business.id,
        branchId: invoice.branchId,
        customerId: invoice.customerId,
        paymentNumber,
        paymentDate,
        amount: invoice.totalAmount,
        paymentMethod: 'cash',
        allocatedAmount: invoice.totalAmount,
        unallocatedAmount: 0,
        status: 'completed',
        collectionPoint: 'pos',
      },
    });

    // Create payment allocation
    await prisma.corePaymentAllocation.create({
      data: {
        paymentId: payment.id,
        invoiceId: invoice.id,
        amount: invoice.totalAmount,
        allocationDate: paymentDate,
      },
    });

    payments.push(payment);
  }
  console.log(`✅ ${payments.length} Sample Payments created`);

  // Create Sample Debts
  const debts = [];
  for (const customer of allCustomers.slice(0, 3)) {
    const debt = await prisma.coreDebt.create({
      data: {
        customerId: customer.id,
        debtType: 'invoice',
        originalAmount: Math.floor(Math.random() * 50000) + 10000,
        paidAmount: 0,
        remainingAmount: Math.floor(Math.random() * 50000) + 10000,
        dueDate: new Date(now.getTime() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000),
        status: 'outstanding',
      },
    });
    debts.push(debt);
  }
  console.log(`✅ ${debts.length} Sample Debts created`);

  // Create Payment Plans
  const paymentPlans = [];
  for (const debt of debts.slice(0, 2)) {
    const planNumber = `PLAN-${now.getFullYear()}-${String(paymentPlans.length + 1).padStart(6, '0')}`;
    const plan = await prisma.corePaymentPlan.upsert({
      where: { planNumber },
      update: {},
      create: {
        businessId: business.id,
        planNumber,
        customerId: debt.customerId,
        totalAmount: Number(debt.remainingAmount),
        downPayment: Number(debt.remainingAmount) * 0.1,
        remainingAmount: Number(debt.remainingAmount) * 0.9,
        numberOfInstallments: 6,
        installmentAmount: (Number(debt.remainingAmount) * 0.9) / 6,
        startDate: new Date(),
        endDate: new Date(now.getTime() + 6 * 30 * 24 * 60 * 60 * 1000),
        status: 'active',
      },
    });

    // Create installments
    for (let i = 1; i <= 6; i++) {
      await prisma.corePaymentPlanInstallment.create({
        data: {
          planId: plan.id,
          installmentNumber: i,
          dueDate: new Date(now.getTime() + i * 30 * 24 * 60 * 60 * 1000),
          amount: Number(plan.installmentAmount),
          status: i === 1 ? 'pending' : 'pending',
        },
      });
    }

    paymentPlans.push(plan);
  }
  console.log(`✅ ${paymentPlans.length} Payment Plans created`);

  // Create Notification Templates
  const notificationTemplates = [
    {
      templateCode: 'INVOICE_ISSUED',
      templateName: 'Invoice Issued Notification',
      channel: 'sms',
      subject: null,
      bodyTemplate: 'Dear {{customerName}}, your invoice {{invoiceNumber}} for {{amount}} YER is due on {{dueDate}}.',
      isActive: true,
      isSystem: true,
      language: 'ar',
    },
    {
      templateCode: 'PAYMENT_RECEIVED',
      templateName: 'Payment Received Notification',
      channel: 'sms',
      subject: null,
      bodyTemplate: 'Dear {{customerName}}, we received your payment of {{amount}} YER. Thank you!',
      isActive: true,
      isSystem: true,
      language: 'ar',
    },
    {
      templateCode: 'OVERDUE_REMINDER',
      templateName: 'Overdue Reminder',
      channel: 'sms',
      subject: null,
      bodyTemplate: 'Dear {{customerName}}, your invoice {{invoiceNumber}} is overdue. Please pay {{amount}} YER.',
      isActive: true,
      isSystem: true,
      language: 'ar',
    },
  ];

  for (const templateData of notificationTemplates) {
    await prisma.coreNotificationTemplate.upsert({
      where: { templateCode: templateData.templateCode },
      update: {},
      create: {
        businessId: business.id,
        ...templateData,
      },
    });
  }
  console.log(`✅ ${notificationTemplates.length} Notification Templates created`);

  // Create Reminders
  const reminders = [];
  for (const invoice of invoices.slice(0, 2)) {
    if (invoice.status === 'issued') {
      const reminder = await prisma.coreReminder.create({
        data: {
          customerId: invoice.customerId,
          invoiceId: invoice.id,
          reminderType: 'overdue',
          reminderLevel: 1,
          scheduledDate: new Date(invoice.dueDate.getTime() + 7 * 24 * 60 * 60 * 1000),
          channel: 'sms',
          status: 'pending',
        },
      });
      reminders.push(reminder);
    }
  }
  console.log(`✅ ${reminders.length} Reminders created`);

  // Create Disconnection Orders
  const disconnectionOrders = [];
  for (const customer of allCustomers.slice(0, 2)) {
    const orderNumber = `DISC-${now.getFullYear()}-${String(disconnectionOrders.length + 1).padStart(6, '0')}`;
    const order = await prisma.coreDisconnectionOrder.upsert({
      where: { orderNumber },
      update: {},
      create: {
        businessId: business.id,
        orderNumber,
        customerId: customer.id,
        orderType: 'non_payment',
        reason: 'Overdue payment',
        scheduledDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        status: 'pending',
      },
    });
    disconnectionOrders.push(order);
  }
  console.log(`✅ ${disconnectionOrders.length} Disconnection Orders created`);

  // Create Recurring Invoices
  const recurringInvoices = [];
  for (const customer of allCustomers.slice(0, 3)) {
    const recurring = await prisma.coreRecurringInvoice.create({
      data: {
        customerId: customer.id,
        frequency: 'monthly',
        startDate: currentMonth,
        endDate: new Date(now.getFullYear() + 1, now.getMonth(), 1),
        fixedAmount: Math.floor(Math.random() * 30000) + 10000,
        isActive: true,
      },
    });
    recurringInvoices.push(recurring);
  }
  console.log(`✅ ${recurringInvoices.length} Recurring Invoices created`);

  // Create POS Terminal
  const posTerminal = await prisma.corePosTerminal.upsert({
    where: { terminalCode: 'POS-001' },
    update: {},
    create: {
      businessId: business.id,
      branchId: branches[0].id,
      terminalCode: 'POS-001',
      name: 'Main POS Terminal',
      location: 'Main Branch - Reception',
      isActive: true,
    },
  });
  console.log(`✅ POS Terminal created`);

  // Create Bank Accounts
  const bankAccounts = [
    {
      accountNumber: 'BANK-001',
      bankName: 'Yemen Bank',
      accountName: 'United Energy Company - Main Account',
      accountType: 'current',
      currency: 'YER',
      isActive: true,
    },
    {
      accountNumber: 'BANK-002',
      bankName: 'National Bank',
      accountName: 'United Energy Company - Collection Account',
      accountType: 'savings',
      currency: 'YER',
      isActive: true,
    },
  ];

  for (const accountData of bankAccounts) {
    // Check if account exists first
    const existing = await prisma.coreBankAccount.findFirst({
      where: {
        businessId: business.id,
        accountNumber: accountData.accountNumber,
      },
    });
    
    if (!existing) {
      await prisma.coreBankAccount.create({
        data: {
          businessId: business.id,
          branchId: branches[0].id,
          ...accountData,
        },
      });
    }
  }
  console.log(`✅ ${bankAccounts.length} Bank Accounts created`);

  // Create Tariff Tiers
  for (const tariff of createdBillingTariffs) {
    await prisma.coreTariffTier.createMany({
      data: [
        {
          tariffId: tariff.id,
          tierNumber: 1,
          fromUnits: 0,
          toUnits: 100,
          rate: Number(tariff.rate) * 0.8,
        },
        {
          tariffId: tariff.id,
          tierNumber: 2,
          fromUnits: 100,
          toUnits: 300,
          rate: Number(tariff.rate),
        },
        {
          tariffId: tariff.id,
          tierNumber: 3,
          fromUnits: 300,
          toUnits: null,
          rate: Number(tariff.rate) * 1.2,
        },
      ],
      skipDuplicates: true,
    });
  }
  console.log(`✅ Tariff Tiers created for all tariffs`);

  // Create Invoice Items for existing invoices
  for (const invoice of invoices) {
    await prisma.coreInvoiceItem.create({
      data: {
        invoiceId: invoice.id,
        itemType: 'energy',
        description: 'Electricity Consumption',
        quantity: Math.floor(Math.random() * 500) + 100,
        unitPrice: 10.5,
        amount: Number(invoice.subtotal),
      },
    });
  }
  console.log(`✅ Invoice Items created for all invoices`);

  // Create Prepaid Balances for prepaid customers
  for (const customer of allCustomers.filter(c => c.paymentTerms === 'prepaid' && c.meterId)) {
    await prisma.corePrepaidBalance.upsert({
      where: { meterId: customer.meterId },
      update: {},
      create: {
        customerId: customer.id,
        meterId: customer.meterId,
        currentBalance: Math.floor(Math.random() * 1000) + 100,
        monetaryBalance: Math.floor(Math.random() * 10000) + 1000,
        lastRechargeDate: new Date(now.getTime() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log(`✅ Prepaid Balances created`);

  // Create Communication Logs
  const communicationLogs = [];
  for (const invoice of invoices.slice(0, 3)) {
    const log = await prisma.coreCommunicationLog.create({
      data: {
        customerId: invoice.customerId,
        communicationType: 'invoice_sent',
        channel: 'sms',
        subject: `Invoice ${invoice.invoiceNumber}`,
        content: `Your invoice ${invoice.invoiceNumber} for ${invoice.totalAmount} YER is ready.`,
        sentAt: invoice.invoiceDate,
        status: 'sent',
      },
    });
    communicationLogs.push(log);
  }
  console.log(`✅ ${communicationLogs.length} Communication Logs created`);

  // ==================== OPTIONAL TABLES SEEDS ====================

  // Create Subscription Requests
  const subscriptionRequests = [];
  for (let i = 0; i < 3; i++) {
    const requestNumber = `SUB-REQ-${now.getFullYear()}-${String(i + 1).padStart(6, '0')}`;
    const request = await prisma.coreSubscriptionRequest.upsert({
      where: { requestNumber },
      update: {},
      create: {
        businessId: business.id,
        requestNumber,
        customerName: `Customer ${i + 1}`,
        customerType: ['residential', 'commercial', 'industrial'][i],
        mobile: `777${String(i + 1).padStart(6, '0')}`,
        address: `Address ${i + 1}`,
        city: 'صنعاء',
        subscriptionFee: [20000, 50000, 100000][i],
        connectionFee: [5000, 10000, 20000][i],
        depositAmount: [10000, 25000, 50000][i],
        totalAmount: [35000, 85000, 170000][i],
        status: ['pending_review', 'approved', 'pending_payment'][i],
        requestDate: new Date(now.getTime() - (i * 7 * 24 * 60 * 60 * 1000)),
      },
    });
    subscriptionRequests.push(request);
  }
  console.log(`✅ ${subscriptionRequests.length} Subscription Requests created`);

  // Create Subscription Upgrades
  const subscriptionUpgrades = [];
  for (const customer of allCustomers.slice(0, 2)) {
    const upgradeNumber = `UPG-${now.getFullYear()}-${String(subscriptionUpgrades.length + 1).padStart(6, '0')}`;
    const upgrade = await prisma.coreSubscriptionUpgrade.upsert({
      where: { upgradeNumber },
      update: {},
      create: {
        businessId: business.id,
        upgradeNumber,
        customerId: customer.id,
        fromType: 'traditional',
        toType: 'sts_prepaid',
        status: 'pending',
        appliedPrice: 50000,
        createdBy: null,
      },
    });
    subscriptionUpgrades.push(upgrade);
  }
  console.log(`✅ ${subscriptionUpgrades.length} Subscription Upgrades created`);

  // Create Invoice Templates
  const invoiceTemplates = [
    {
      templateCode: 'STANDARD',
      templateName: 'Standard Invoice Template',
      headerText: 'Electricity Invoice',
      footerText: 'Thank you for your business',
      isActive: true,
      isDefault: true,
    },
    {
      templateCode: 'DETAILED',
      templateName: 'Detailed Invoice Template',
      headerText: 'Detailed Electricity Invoice',
      footerText: 'For inquiries, contact us',
      isActive: true,
      isDefault: false,
    },
  ];

  for (const templateData of invoiceTemplates) {
    await prisma.coreInvoiceTemplate.upsert({
      where: { templateCode: templateData.templateCode },
      update: {},
      create: {
        ...templateData,
      },
    });
  }
  console.log(`✅ ${invoiceTemplates.length} Invoice Templates created`);

  // Create Payment Gateways
  const paymentGateways = [
    {
      code: 'PAYPAL',
      name: 'PayPal Gateway',
      gatewayType: 'paypal',
      isActive: true,
    },
    {
      code: 'STRIPE',
      name: 'Stripe Gateway',
      gatewayType: 'stripe',
      isActive: true,
    },
  ];

  for (const gatewayData of paymentGateways) {
    await prisma.corePaymentGateway.upsert({
      where: { code: gatewayData.code },
      update: {},
      create: {
        businessId: business.id,
        ...gatewayData,
        apiKey: 'test-key',
        apiSecret: 'test-secret',
      },
    });
  }
  console.log(`✅ ${paymentGateways.length} Payment Gateways created`);

  // Create Payment Links
  const paymentLinks = [];
  for (const invoice of invoices.slice(0, 3)) {
    const token = `token-${invoice.id.substring(0, 8)}`;
    const existingLink = await prisma.corePaymentLink.findUnique({
      where: { token },
    });
    if (!existingLink) {
      const link = await prisma.corePaymentLink.create({
        data: {
          invoiceId: invoice.id,
          customerId: invoice.customerId,
          token,
        shortUrl: `https://pay.example.com/${invoice.id.substring(0, 8)}`,
          expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
        },
      });
      paymentLinks.push(link);
    }
  }
  console.log(`✅ ${paymentLinks.length} Payment Links created`);

  // Create POS Sessions
  const posSessions = [];
  const operators = await prisma.coreUser.findMany({ take: 2 });
  if (operators.length > 0 && posTerminal) {
    for (let i = 0; i < 2; i++) {
      const sessionNumber = `SESS-${now.getFullYear()}-${String(i + 1).padStart(6, '0')}`;
      const existingSession = await prisma.corePosSession.findUnique({
        where: { sessionNumber },
      });
      if (!existingSession) {
        const session = await prisma.corePosSession.create({
          data: {
            terminalId: posTerminal.id,
            operatorId: operators[i % operators.length].id,
            sessionNumber,
          openedAt: new Date(now.getTime() - (i * 24 * 60 * 60 * 1000)),
          openingCash: 100000,
          status: i === 0 ? 'open' : 'closed',
          closingCash: i === 1 ? 150000 : null,
          totalSales: i === 1 ? 50000 : null,
          totalTransactions: i === 1 ? 10 : null,
            closedAt: i === 1 ? new Date() : null,
          },
        });
        posSessions.push(session);
      }
    }
  }
  console.log(`✅ ${posSessions.length} POS Sessions created`);

  // Create POS Transactions
  const posTransactions = [];
  if (posSessions.length > 0) {
    for (const session of posSessions) {
      for (let i = 0; i < 3; i++) {
        const transaction = await prisma.corePosTransaction.create({
          data: {
            businessId: business.id,
            sessionId: session.id,
            transactionNumber: `TXN-${now.getFullYear()}-${String(posTransactions.length + 1).padStart(6, '0')}`,
            customerId: allCustomers[i % allCustomers.length].id,
            transactionType: 'payment',
            amount: Math.floor(Math.random() * 50000) + 10000,
            paymentMethod: 'cash',
            status: 'completed',
            transactionTime: new Date(session.openedAt.getTime() + (i * 60 * 60 * 1000)),
          },
        });
        posTransactions.push(transaction);
      }
    }
  }
  console.log(`✅ ${posTransactions.length} POS Transactions created`);

  // Create STS Transactions
  const stsTransactions = [];
  for (const customer of allCustomers.filter(c => c.paymentTerms === 'prepaid').slice(0, 3)) {
    if (customer.meterId) {
      const transactionNumber = `STS-${now.getFullYear()}-${String(stsTransactions.length + 1).padStart(6, '0')}`;
      const existing = await prisma.coreStsTransaction.findUnique({
        where: { transactionNumber },
      });
      if (!existing) {
        const transaction = await prisma.coreStsTransaction.create({
          data: {
            businessId: business.id,
            customerId: customer.id,
            meterId: customer.meterId,
            transactionNumber,
            amount: Math.floor(Math.random() * 20000) + 5000,
            units: Math.floor(Math.random() * 100) + 50,
            token: `token-${customer.id.substring(0, 8)}`,
            status: 'generated',
            transactionDate: new Date(now.getTime() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000),
          },
        });
        stsTransactions.push(transaction);
      }
    }
  }
  console.log(`✅ ${stsTransactions.length} STS Transactions created`);

  // Create Online Payments
  const onlinePayments = [];
  const gateways = await prisma.corePaymentGateway.findMany({ take: 1 });
  if (gateways.length > 0) {
    for (const invoice of invoices.slice(0, 2)) {
      const payment = await prisma.coreOnlinePayment.create({
        data: {
          businessId: business.id,
          gatewayId: gateways[0].id,
          customerId: invoice.customerId,
          invoiceId: invoice.id,
          paymentReference: `ONLINE-${now.getFullYear()}-${String(onlinePayments.length + 1).padStart(6, '0')}`,
          amount: Number(invoice.totalAmount),
          status: 'completed',
          initiatedAt: new Date(now.getTime() - Math.floor(Math.random() * 7) * 24 * 60 * 60 * 1000),
          completedAt: new Date(now.getTime() - Math.floor(Math.random() * 7) * 24 * 60 * 60 * 1000),
        },
      });
      onlinePayments.push(payment);
    }
  }
  console.log(`✅ ${onlinePayments.length} Online Payments created`);

  // Create Payment Webhooks
  const webhooks = [];
  if (gateways.length > 0) {
    for (let i = 0; i < 2; i++) {
      const webhook = await prisma.corePaymentWebhook.create({
        data: {
          gatewayId: gateways[0].id,
          eventType: ['payment.success', 'payment.failed'][i],
          payload: JSON.stringify({ event: 'test' }),
          processed: true,
          processedAt: new Date(),
        },
      });
      webhooks.push(webhook);
    }
  }
  console.log(`✅ ${webhooks.length} Payment Webhooks created`);

  // Create Bank Deposits
  const bankDeposits = [];
  const createdBankAccounts = await prisma.coreBankAccount.findMany({
    where: { businessId: business.id },
    take: 2,
  });
  if (createdBankAccounts.length > 0) {
    for (let i = 0; i < 3; i++) {
      const deposit = await prisma.coreBankDeposit.create({
        data: {
          businessId: business.id,
          accountId: createdBankAccounts[i % createdBankAccounts.length].id,
          depositNumber: `DEP-${now.getFullYear()}-${String(i + 1).padStart(6, '0')}`,
          depositDate: new Date(now.getTime() - (i * 7 * 24 * 60 * 60 * 1000)),
          amount: Math.floor(Math.random() * 100000) + 50000,
          referenceNumber: `REF-${i + 1}`,
          description: `Bank deposit ${i + 1}`,
          status: ['pending', 'matched', 'matched'][i],
        },
      });
      bankDeposits.push(deposit);
    }
  }
  console.log(`✅ ${bankDeposits.length} Bank Deposits created`);

  console.log('✅ All billing system seed data (including optional tables) completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

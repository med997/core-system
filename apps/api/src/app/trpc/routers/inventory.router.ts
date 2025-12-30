import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import { PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';

// Helper function to create accounting journal entries
async function createJournalEntry(
  prisma: any,
  data: {
    businessId: string;
    stationId?: string;
    entryDate: Date;
    description: string;
    referenceType: string;
    referenceId: string;
    sourceSystem: string;
    lines: Array<{
      accountId: string;
      debit: number;
      credit: number;
      description?: string;
      costCenterId?: string;
    }>;
    createdBy: string;
  }
) {
  // Generate entry number
  const year = new Date().getFullYear();
  const count = await prisma.coreJournalEntry.count({
    where: {
      entryDate: {
        gte: new Date(`${year}-01-01`),
        lt: new Date(`${year + 1}-01-01`),
      },
      businessId: data.businessId,
    },
  });
  const entryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

  // Calculate totals
  const totalDebit = data.lines.reduce((sum, line) => sum + line.debit, 0);
  const totalCredit = data.lines.reduce((sum, line) => sum + line.credit, 0);

  if (Math.abs(totalDebit - totalCredit) > 0.01) {
    throw new Error('Journal entry is not balanced');
  }

  // Create journal entry
  const entry = await prisma.coreJournalEntry.create({
    data: {
      businessId: data.businessId,
      stationId: data.stationId,
      entryNumber,
      entryDate: data.entryDate,
      description: data.description,
      referenceType: data.referenceType,
      referenceId: data.referenceId,
      sourceSystem: data.sourceSystem,
      totalDebit,
      totalCredit,
      status: 'posted',
      createdBy: data.createdBy,
      postedBy: data.createdBy,
      postedAt: new Date(),
    },
  });

  // Create journal lines
  for (const line of data.lines) {
    await prisma.coreJournalLine.create({
      data: {
        journalEntryId: entry.id,
        accountId: line.accountId,
        debit: line.debit,
        credit: line.credit,
        description: line.description,
        costCenterId: line.costCenterId,
      },
    });
  }

  return entry;
}

// Helper function to find account by code or system account name
async function findAccount(
  prisma: any,
  businessId: string,
  accountCodeOrSystemName: string
) {
  // Try by system account first
  const accountBySystem = await prisma.coreAccount.findFirst({
    where: {
      businessId,
      systemAccount: accountCodeOrSystemName,
      isActive: true,
    },
  });
  if (accountBySystem) return accountBySystem;

  // Try by code
  const accountByCode = await prisma.coreAccount.findFirst({
    where: {
      businessId,
      code: accountCodeOrSystemName,
      isActive: true,
    },
  });
  if (accountByCode) return accountByCode;

  throw new Error(`Account not found: ${accountCodeOrSystemName}`);
}

// Helper function to get businessId from user or first business
async function getBusinessId(prisma: any, userId?: string): Promise<string> {
  // Try to get from user
  if (userId) {
    const user = await prisma.coreUser.findUnique({
      where: { id: userId },
      include: { business: true },
    });
    if (user?.businessId) return user.businessId;
  }

  // Fallback to first business
  const business = await prisma.coreBusiness.findFirst({
    orderBy: { createdAt: 'asc' },
  });
  if (business) return business.id;

  throw new Error('No business found');
}

// Helper function to ensure businessId is in where clause
function ensureBusinessFilter(where: any, businessId: string) {
  return { ...where, businessId };
}

// Categories
const categorySchema = z.object({
  businessId: z.string().optional(), // Will be auto-filled from user context
  code: z.string(),
  name: z.string(),
  parentId: z.string().optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

// Items
const itemSchema = z.object({
  businessId: z.string().optional(), // Will be auto-filled from user context
  code: z.string(),
  name: z.string(),
  nameEn: z.string().optional(),
  barcode: z.string().optional(),
  categoryId: z.string(),
  unitId: z.string(),
  isStockable: z.boolean().optional(),
  isActive: z.boolean().optional(),
  minimumStock: z.number().optional(),
  maximumStock: z.number().optional(),
  reorderPoint: z.number().optional(),
  description: z.string().optional(),
});

// Units
const unitSchema = z.object({
  businessId: z.string().optional(), // Will be auto-filled from user context
  code: z.string(),
  name: z.string(),
  nameEn: z.string().optional(),
  baseUnitId: z.string().optional(),
  conversionFactor: z.number().optional(),
  isBase: z.boolean().optional(),
});

// Warehouses
const warehouseSchema = z.object({
  businessId: z.string().optional(), // Will be auto-filled from user context
  branchId: z.string().optional(),
  stationId: z.string().optional(),
  code: z.string(),
  name: z.string(),
  location: z.string().optional(),
  isActive: z.boolean().optional(),
});

// Storage Locations
const storageLocationSchema = z.object({
  warehouseId: z.string(),
  code: z.string(),
  name: z.string().optional(),
  zone: z.string().optional(),
  rack: z.string().optional(),
  shelf: z.string().optional(),
  bin: z.string().optional(),
  capacity: z.number().optional(),
  isActive: z.boolean().optional(),
});

// Inventory Movements
const movementSchema = z.object({
  movementType: z.enum(['in', 'out', 'transfer', 'adjustment']),
  itemId: z.string(),
  fromWarehouseId: z.string().optional(),
  toWarehouseId: z.string().optional(),
  fromLocationId: z.string().optional(),
  toLocationId: z.string().optional(),
  quantity: z.number(),
  unitCost: z.number().optional(),
  referenceType: z.string().optional(),
  referenceId: z.string().optional(),
  batchNumber: z.string().optional(),
  serialNumber: z.string().optional(),
  notes: z.string().optional(),
});

// Inventory Transfer
const transferSchema = z.object({
  fromWarehouseId: z.string(),
  toWarehouseId: z.string(),
  fromLocationId: z.string().optional(),
  toLocationId: z.string().optional(),
  items: z.array(
    z.object({
      itemId: z.string(),
      quantity: z.number(),
      batchNumber: z.string().optional(),
      serialNumber: z.string().optional(),
    })
  ),
  notes: z.string().optional(),
});

// Inventory Adjustment
const adjustmentSchema = z.object({
  warehouseId: z.string(),
  locationId: z.string().optional(),
  adjustmentType: z.enum(['increase', 'decrease', 'write_off']),
  reason: z.string().optional(),
  items: z.array(
    z.object({
      itemId: z.string(),
      quantity: z.number(),
      unitCost: z.number().optional(),
      batchNumber: z.string().optional(),
      serialNumber: z.string().optional(),
    })
  ),
  notes: z.string().optional(),
});

// Suppliers
const supplierSchema = z.object({
  businessId: z.string().optional(), // Will be auto-filled from user context
  code: z.string(),
  name: z.string(),
  nameEn: z.string().optional(),
  type: z.string().optional(),
  phone: z.string().optional(),
  mobile: z.string().optional(),
  email: z.string().optional(),
  website: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  taxNumber: z.string().optional(),
  commercialRegister: z.string().optional(),
  paymentTerms: z.string().optional(),
  creditLimit: z.number().optional(),
  currency: z.string().optional(),
});

// Purchase Request Items
const purchaseRequestItemSchema = z.object({
  itemId: z.string(),
  quantity: z.number(),
  unitId: z.string().optional(),
  estimatedPrice: z.number().optional(),
  specifications: z.string().optional(),
  preferredSupplierId: z.string().optional(),
  requiredDate: z.date().optional(),
  notes: z.string().optional(),
});

// Purchase Requests
const purchaseRequestSchema = z.object({
  requestDate: z.date(),
  departmentId: z.string().optional(),
  priority: z.string().optional(),
  purpose: z.string().optional(),
  notes: z.string().optional(),
  // Project Integration
  linkedEntityType: z.enum(['project', 'work_order', 'maintenance_request']).optional(),
  linkedEntityId: z.string().optional(),
  items: z.array(purchaseRequestItemSchema),
});

// Purchase Order Items
const purchaseOrderItemSchema = z.object({
  itemId: z.string(),
  quantity: z.number(),
  unitId: z.string().optional(),
  unitPrice: z.number(),
  discountPercent: z.number().optional(),
  discountAmount: z.number().optional(),
  taxPercent: z.number().optional(),
  taxAmount: z.number().optional(),
  notes: z.string().optional(),
});

// Purchase Orders
const purchaseOrderSchema = z.object({
  orderDate: z.date(),
  supplierId: z.string(),
  purchaseRequestId: z.string().optional(),
  quotationId: z.string().optional(),
  paymentTerms: z.string().optional(),
  deliveryTerms: z.string().optional(),
  expectedDelivery: z.date().optional(),
  warehouseId: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(purchaseOrderItemSchema),
});

// GRN Items
const grnItemSchema = z.object({
  poItemId: z.string().optional(),
  itemId: z.string(),
  orderedQuantity: z.number().optional(),
  receivedQuantity: z.number(),
  acceptedQuantity: z.number().optional(),
  rejectedQuantity: z.number().optional(),
  unitId: z.string().optional(),
  unitCost: z.number().optional(),
  batchNumber: z.string().optional(),
  serialNumbers: z.array(z.string()).optional(),
  expiryDate: z.date().optional(),
  locationId: z.string().optional(),
  rejectionReason: z.string().optional(),
  notes: z.string().optional(),
});

// GRN
const grnSchema = z.object({
  grnDate: z.date(),
  purchaseOrderId: z.string().optional(),
  supplierId: z.string().optional(),
  warehouseId: z.string().optional(),
  deliveryNoteNumber: z.string().optional(),
  invoiceNumber: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(grnItemSchema),
});

// Purchase Invoice
const purchaseInvoiceSchema = z.object({
  invoiceDate: z.date(),
  supplierInvoiceNumber: z.string().optional(),
  dueDate: z.date().optional(),
  supplierId: z.string().optional(),
  purchaseOrderId: z.string().optional(),
  grnId: z.string().optional(),
  subtotal: z.number().optional(),
  taxAmount: z.number().optional(),
  discountAmount: z.number().optional(),
  totalAmount: z.number(),
  currency: z.string().optional(),
});

// Supplier Payment
const supplierPaymentSchema = z.object({
  paymentDate: z.date(),
  supplierId: z.string().optional(),
  invoiceId: z.string().optional(),
  amount: z.number(),
  currency: z.string().optional(),
  paymentMethod: z.string().optional(),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});

export const inventoryRouter = router({
  // Categories
  categories: {
    create: publicProcedure.input(categorySchema).mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
      
      return prisma.inv_categories.create({
        data: {
          ...input,
          businessId,
        },
        include: {
          parent: true,
          children: true,
        },
      });
    }),

    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(), // Will be auto-filled from user context
          page: z.number().optional(),
          limit: z.number().optional(),
          search: z.string().optional(),
          parentId: z.string().optional(),
          isActive: z.boolean().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const { page = 1, limit = 50, search, parentId, isActive } = input || {};
        const skip = (page - 1) * limit;
        
        // Get businessId from user context
        const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);

        const where: any = { businessId }; // Filter by businessId
        if (search) {
          where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { code: { contains: search, mode: 'insensitive' } },
          ];
        }
        if (parentId) where.parentId = parentId;
        if (isActive !== undefined) where.isActive = isActive;

        const [categories, total] = await Promise.all([
          prisma.inv_categories.findMany({
            where,
            include: { parent: true, children: true },
            skip,
            take: limit,
            orderBy: { code: 'asc' },
          }),
          prisma.inv_categories.count({ where }),
        ]);

        return {
          categories,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findTree: publicProcedure
      .input(z.object({ businessId: z.string().optional() }).optional())
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        return prisma.inv_categories.findMany({
          where: { 
            businessId,
            isActive: true 
          },
          include: {
            children: {
              where: { businessId, isActive: true },
              include: {
                children: { where: { businessId, isActive: true } },
              },
            },
          },
          orderBy: { code: 'asc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        const category = await prisma.inv_categories.findUnique({
          where: { id: input.id },
          include: { parent: true, children: true, items: true },
        });
        
        // Security check: ensure category belongs to user's business
        if (category && category.businessId !== businessId) {
          throw new Error('Category not found or access denied');
        }
        
        return category;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          data: categorySchema.partial(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_categories.update({
          where: { id: input.id },
          data: input.data,
          include: { parent: true, children: true },
        });
      }),

    remove: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const category = await (ctx.prisma as any).inv_categories.findUnique({
          where: { id: input.id },
          include: { items: true, children: true },
        });

        if (category?.items.length || category?.children.length) {
          throw new Error('Cannot delete category with items or subcategories');
        }

        return (ctx.prisma as any).inv_categories.delete({ where: { id: input.id } });
      }),
  },

  // Items
  items: {
    create: publicProcedure.input(itemSchema).mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
      
      return prisma.inv_items.create({
        data: {
          ...input,
          businessId,
        },
        include: { category: true, unit: true },
      });
    }),

    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(), // Will be auto-filled from user context
          page: z.number().optional(),
          limit: z.number().optional(),
          search: z.string().optional(),
          categoryId: z.string().optional(),
          isActive: z.boolean().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const { page = 1, limit = 50, search, categoryId, isActive } = input || {};
        const skip = (page - 1) * limit;
        
        // Get businessId from user context
        const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);

        const where: any = { businessId }; // Filter by businessId
        if (search) {
          where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { nameEn: { contains: search, mode: 'insensitive' } },
            { code: { contains: search, mode: 'insensitive' } },
            { barcode: { contains: search, mode: 'insensitive' } },
          ];
        }
        if (categoryId) where.categoryId = categoryId;
        if (isActive !== undefined) where.isActive = isActive;

        const [items, total] = await Promise.all([
          prisma.inv_items.findMany({
            where,
            include: { category: true, unit: true },
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' },
          }),
          prisma.inv_items.count({ where }),
        ]);

        return {
          items,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        const item = await prisma.inv_items.findUnique({
          where: { id: input.id },
          include: {
            category: true,
            unit: true,
            inventory: {
              include: { warehouse: true, location: true },
            },
          },
        });
        
        // Security check: ensure item belongs to user's business
        if (item && item.businessId !== businessId) {
          throw new Error('Item not found or access denied');
        }
        
        return item;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          data: itemSchema.partial(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_items.update({
          where: { id: input.id },
          data: input.data,
          include: { category: true, unit: true },
        });
      }),

    remove: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_items.delete({ where: { id: input.id } });
      }),

    getLowStockItems: publicProcedure
      .input(z.object({ businessId: z.string().optional() }).optional())
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        const items = await prisma.inv_items.findMany({
          where: {
            businessId,
            isActive: true,
            isStockable: true,
          },
          include: {
            category: true,
            unit: true,
            inventory: { include: { warehouse: true } },
          },
        });

        // Filter items where total inventory <= minimumStock
        return items.filter((item: any) => {
          const totalStock = item.inventory.reduce(
            (sum: number, inv: any) => sum + Number(inv.quantity || 0),
            0
          );
          return totalStock <= Number(item.minimumStock || 0);
        });
      }),

    getItemStock: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_inventory.findMany({
          where: { itemId: input.id },
          include: { warehouse: true, location: true },
        });
      }),
  },

  // Units
  units: {
    create: publicProcedure.input(unitSchema).mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
      
      return prisma.inv_units.create({
        data: {
          ...input,
          businessId,
        },
        include: { baseUnit: true, derivedUnits: true },
      });
    }),

    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(), // Will be auto-filled from user context
          page: z.number().optional(),
          limit: z.number().optional(),
          search: z.string().optional(),
          isBase: z.boolean().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const { page = 1, limit = 50, search, isBase } = input || {};
        const skip = (page - 1) * limit;
        
        // Get businessId from user context
        const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);

        const where: any = { businessId }; // Filter by businessId
        if (search) {
          where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { nameEn: { contains: search, mode: 'insensitive' } },
            { code: { contains: search, mode: 'insensitive' } },
          ];
        }
        if (isBase !== undefined) where.isBase = isBase;

        const [units, total] = await Promise.all([
          prisma.inv_units.findMany({
            where,
            include: { baseUnit: true, derivedUnits: true },
            skip,
            take: limit,
            orderBy: { code: 'asc' },
          }),
          prisma.inv_units.count({ where }),
        ]);

        return {
          units,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findBaseUnits: publicProcedure
      .input(z.object({ businessId: z.string().optional() }).optional())
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        return prisma.inv_units.findMany({
          where: { 
            isBase: true,
            businessId, // Filter by businessId
          },
          include: { derivedUnits: true },
          orderBy: { code: 'asc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        const unit = await prisma.inv_units.findUnique({
          where: { id: input.id },
          include: { baseUnit: true, derivedUnits: true, items: true },
        });
        
        // Security check: ensure unit belongs to user's business
        if (unit && unit.businessId !== businessId) {
          throw new Error('Unit not found or access denied');
        }
        
        return unit;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          data: unitSchema.partial(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_units.update({
          where: { id: input.id },
          data: input.data,
          include: { baseUnit: true, derivedUnits: true },
        });
      }),

    remove: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const unit = await (ctx.prisma as any).inv_units.findUnique({
          where: { id: input.id },
          include: { items: true, derivedUnits: true },
        });

        if (unit?.items.length || unit?.derivedUnits.length) {
          throw new Error(
            'Cannot delete unit that is used by items or has derived units'
          );
        }

        return (ctx.prisma as any).inv_units.delete({ where: { id: input.id } });
      }),
  },

  // Warehouses
  warehouses: {
    create: publicProcedure
      .input(warehouseSchema)
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        return prisma.inv_warehouses.create({
          data: {
            ...input,
            businessId,
          },
        });
      }),

    findAll: publicProcedure
      .input(z.object({ businessId: z.string().optional(), branchId: z.string().optional(), stationId: z.string().optional() }).optional())
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        const where: any = { businessId };
        if (input?.branchId) where.branchId = input.branchId;
        if (input?.stationId) where.stationId = input.stationId;
        
        return prisma.inv_warehouses.findMany({
          where,
          orderBy: { name: 'asc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        const warehouse = await prisma.inv_warehouses.findUnique({
          where: { id: input.id },
        });
        
        // Security check: ensure warehouse belongs to user's business
        if (warehouse && warehouse.businessId !== businessId) {
          throw new Error('Warehouse not found or access denied');
        }
        
        return warehouse;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          data: warehouseSchema.partial(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_warehouses.update({
          where: { id: input.id },
          data: input.data,
        });
      }),

    remove: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_warehouses.delete({ where: { id: input.id } });
      }),
  },

  // Storage Locations
  storageLocations: {
    create: publicProcedure
      .input(storageLocationSchema)
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_storage_locations.create({
          data: input,
          include: { warehouse: true },
        });
      }),

    findAll: publicProcedure
      .input(
        z.object({
          warehouseId: z.string().optional(),
          isActive: z.boolean().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const where: any = {};
        if (input?.warehouseId) where.warehouseId = input.warehouseId;
        if (input?.isActive !== undefined) where.isActive = input.isActive;

        return (ctx.prisma as any).inv_storage_locations.findMany({
          where,
          include: { warehouse: true },
          orderBy: { code: 'asc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_storage_locations.findUnique({
          where: { id: input.id },
          include: { warehouse: true, inventory: true },
        });
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          data: storageLocationSchema.partial(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_storage_locations.update({
          where: { id: input.id },
          data: input.data,
          include: { warehouse: true },
        });
      }),

    remove: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_storage_locations.delete({
          where: { id: input.id },
        });
      }),
  },

  // Inventory Movements
  movements: {
    create: publicProcedure
      .input(movementSchema)
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);
        
        // CRITICAL: Verify warehouses belong to business
        if (input.fromWarehouseId) {
          const fromWarehouse = await prisma.inv_warehouses.findFirst({
            where: { id: input.fromWarehouseId, businessId },
          });
          if (!fromWarehouse) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Source warehouse not found or does not belong to your business',
            });
          }
        }

        if (input.toWarehouseId) {
          const toWarehouse = await prisma.inv_warehouses.findFirst({
            where: { id: input.toWarehouseId, businessId },
          });
          if (!toWarehouse) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Destination warehouse not found or does not belong to your business',
            });
          }
        }

        // Verify item belongs to business
        const item = await prisma.inv_items.findFirst({
          where: { id: input.itemId, businessId },
        });
        if (!item) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Item not found or does not belong to your business',
          });
        }
        
        // Generate movement number
        const year = new Date().getFullYear();
        const count = await prisma.inv_inventory_movements.count({
          where: {
            movementDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
            OR: [
              { fromWarehouse: { businessId } },
              { toWarehouse: { businessId } },
            ],
          },
        });
        const movementNumber = `MOV-${year}-${String(count + 1).padStart(6, '0')}`;

        // Create movement
        const movement = await prisma.inv_inventory_movements.create({
          data: {
            movementNumber,
            movementDate: new Date(),
            movementType: input.movementType,
            itemId: input.itemId,
            fromWarehouseId: input.fromWarehouseId,
            toWarehouseId: input.toWarehouseId,
            fromLocationId: input.fromLocationId,
            toLocationId: input.toLocationId,
            quantity: input.quantity,
            unitCost: input.unitCost,
            totalCost: input.unitCost
              ? input.quantity * input.unitCost
              : null,
            referenceType: input.referenceType,
            referenceId: input.referenceId,
            batchNumber: input.batchNumber,
            serialNumber: input.serialNumber,
            notes: input.notes,
            createdBy: ctx.user?.id,
          },
          include: {
            item: true,
            fromWarehouse: true,
            toWarehouse: true,
          },
        });

        // Update inventory based on movement type
        if (input.movementType === 'in' && input.toWarehouseId) {
          // Stock in - increase inventory
          await prisma.inv_inventory.upsert({
            where: {
              itemId_warehouseId_locationId_batchNumber_serialNumber: {
                itemId: input.itemId,
                warehouseId: input.toWarehouseId,
                locationId: input.toLocationId || null,
                batchNumber: input.batchNumber || null,
                serialNumber: input.serialNumber || null,
              },
            },
            create: {
              itemId: input.itemId,
              warehouseId: input.toWarehouseId,
              locationId: input.toLocationId,
              quantity: input.quantity,
              unitCost: input.unitCost,
              totalCost: input.unitCost ? input.quantity * input.unitCost : null,
              batchNumber: input.batchNumber,
              serialNumber: input.serialNumber,
              lastMovementDate: new Date(),
            },
            update: {
              quantity: { increment: input.quantity },
              unitCost: input.unitCost,
              totalCost: input.unitCost
                ? { increment: input.quantity * input.unitCost }
                : undefined,
              lastMovementDate: new Date(),
            },
          });
        } else if (input.movementType === 'out' && input.fromWarehouseId) {
          // Stock out - decrease inventory
          const inventory = await prisma.inv_inventory.findFirst({
            where: {
              itemId: input.itemId,
              warehouseId: input.fromWarehouseId,
              locationId: input.fromLocationId || null,
              batchNumber: input.batchNumber || null,
              serialNumber: input.serialNumber || null,
            },
          });

          if (!inventory || Number(inventory.quantity) < input.quantity) {
            throw new Error('Insufficient stock');
          }

          await prisma.inv_inventory.update({
            where: { id: inventory.id },
            data: {
              quantity: { decrement: input.quantity },
              totalCost: inventory.unitCost
                ? { decrement: input.quantity * Number(inventory.unitCost) }
                : undefined,
              lastMovementDate: new Date(),
            },
          });
        } else if (input.movementType === 'transfer') {
          // Transfer - decrease from source, increase in destination
          if (!input.fromWarehouseId || !input.toWarehouseId) {
            throw new Error('Both source and destination warehouses required for transfer');
          }

          const fromInventory = await prisma.inv_inventory.findFirst({
            where: {
              itemId: input.itemId,
              warehouseId: input.fromWarehouseId,
              locationId: input.fromLocationId || null,
              batchNumber: input.batchNumber || null,
              serialNumber: input.serialNumber || null,
            },
          });

          if (!fromInventory || Number(fromInventory.quantity) < input.quantity) {
            throw new Error('Insufficient stock in source warehouse');
          }

          // Decrease from source
          await prisma.inv_inventory.update({
            where: { id: fromInventory.id },
            data: {
              quantity: { decrement: input.quantity },
              totalCost: fromInventory.unitCost
                ? { decrement: input.quantity * Number(fromInventory.unitCost) }
                : undefined,
              lastMovementDate: new Date(),
            },
          });

          // Increase in destination
          await prisma.inv_inventory.upsert({
            where: {
              itemId_warehouseId_locationId_batchNumber_serialNumber: {
                itemId: input.itemId,
                warehouseId: input.toWarehouseId,
                locationId: input.toLocationId || null,
                batchNumber: input.batchNumber || null,
                serialNumber: input.serialNumber || null,
              },
            },
            create: {
              itemId: input.itemId,
              warehouseId: input.toWarehouseId,
              locationId: input.toLocationId,
              quantity: input.quantity,
              unitCost: fromInventory.unitCost,
              totalCost: fromInventory.unitCost
                ? input.quantity * Number(fromInventory.unitCost)
                : null,
              batchNumber: input.batchNumber,
              serialNumber: input.serialNumber,
              lastMovementDate: new Date(),
            },
            update: {
              quantity: { increment: input.quantity },
              unitCost: fromInventory.unitCost,
              totalCost: fromInventory.unitCost
                ? { increment: input.quantity * Number(fromInventory.unitCost) }
                : undefined,
              lastMovementDate: new Date(),
            },
          });
        }

        return movement;
      }),

    findAll: publicProcedure
      .input(
        z.object({
          page: z.number().optional(),
          limit: z.number().optional(),
          itemId: z.string().optional(),
          warehouseId: z.string().optional(),
          movementType: z.enum(['in', 'out', 'transfer', 'adjustment']).optional(),
          fromDate: z.date().optional(),
          toDate: z.date().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const { page = 1, limit = 50, itemId, warehouseId, movementType, fromDate, toDate } =
          input || {};
        const skip = (page - 1) * limit;

        // CRITICAL: Always filter by businessId through warehouse relation
        const where: any = {
          OR: [
            { fromWarehouse: { businessId } },
            { toWarehouse: { businessId } },
          ],
        };

        // Verify item belongs to business if provided
        if (itemId) {
          const item = await (ctx.prisma as any).inv_items.findFirst({
            where: { id: itemId, businessId },
          });
          if (!item) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Item not found',
            });
          }
          where.itemId = itemId;
        }

        // Verify warehouse belongs to business if provided
        if (warehouseId) {
          const warehouse = await (ctx.prisma as any).inv_warehouses.findFirst({
            where: { id: warehouseId, businessId },
          });
          if (!warehouse) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Warehouse not found',
            });
          }
          // Add warehouse filter while maintaining businessId filter
          where.AND = [
            {
              OR: [
                { fromWarehouseId: warehouseId },
                { toWarehouseId: warehouseId },
              ],
            },
          ];
        }

        if (movementType) where.movementType = movementType;
        if (fromDate || toDate) {
          where.movementDate = {};
          if (fromDate) where.movementDate.gte = fromDate;
          if (toDate) where.movementDate.lte = toDate;
        }

        const [movements, total] = await Promise.all([
          (ctx.prisma as any).inv_inventory_movements.findMany({
            where,
            include: {
              item: { include: { category: true, unit: true } },
              fromWarehouse: true,
              toWarehouse: true,
            },
            skip,
            take: limit,
            orderBy: { movementDate: 'desc' },
          }),
          (ctx.prisma as any).inv_inventory_movements.count({ where }),
        ]);

        return {
          movements,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const movement = await (ctx.prisma as any).inv_inventory_movements.findFirst({
          where: {
            id: input.id,
            OR: [
              { fromWarehouse: { businessId } },
              { toWarehouse: { businessId } },
            ],
          },
          include: {
            item: { include: { category: true, unit: true } },
            fromWarehouse: true,
            toWarehouse: true,
          },
        });

        if (!movement) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Inventory movement not found',
          });
        }

        return movement;
      }),
  },

  // Inventory Transfers
  transfers: {
    create: publicProcedure
      .input(transferSchema)
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);
        const movements = [];

        // CRITICAL: Verify warehouses belong to business
        const fromWarehouse = await prisma.inv_warehouses.findFirst({
          where: { id: input.fromWarehouseId, businessId },
        });
        if (!fromWarehouse) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Source warehouse not found or does not belong to your business',
          });
        }

        const toWarehouse = await prisma.inv_warehouses.findFirst({
          where: { id: input.toWarehouseId, businessId },
        });
        if (!toWarehouse) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Destination warehouse not found or does not belong to your business',
          });
        }

        for (const item of input.items) {
          // Verify item belongs to business
          const itemRecord = await prisma.inv_items.findFirst({
            where: { id: item.itemId, businessId },
          });
          if (!itemRecord) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: `Item ${item.itemId} not found or does not belong to your business`,
            });
          }

          // Create movement for each item
          const year = new Date().getFullYear();
          const count = await prisma.inv_inventory_movements.count({
            where: {
              movementDate: {
                gte: new Date(`${year}-01-01`),
                lt: new Date(`${year + 1}-01-01`),
              },
              OR: [
                { fromWarehouse: { businessId } },
                { toWarehouse: { businessId } },
              ],
            },
          });
          const movementNumber = `TRF-${year}-${String(count + 1).padStart(6, '0')}`;

          // Check source inventory
          const fromInventory = await prisma.inv_inventory.findFirst({
            where: {
              itemId: item.itemId,
              warehouseId: input.fromWarehouseId,
              locationId: input.fromLocationId || null,
              batchNumber: item.batchNumber || null,
              serialNumber: item.serialNumber || null,
            },
          });

          if (!fromInventory || Number(fromInventory.quantity) < item.quantity) {
            throw new Error(
              `Insufficient stock for item ${item.itemId} in source warehouse`
            );
          }

          // Create movement
          const movement = await prisma.inv_inventory_movements.create({
            data: {
              movementNumber,
              movementDate: new Date(),
              movementType: 'transfer',
              itemId: item.itemId,
              fromWarehouseId: input.fromWarehouseId,
              toWarehouseId: input.toWarehouseId,
              fromLocationId: input.fromLocationId,
              toLocationId: input.toLocationId,
              quantity: item.quantity,
              unitCost: fromInventory.unitCost,
              totalCost: fromInventory.unitCost
                ? item.quantity * Number(fromInventory.unitCost)
                : null,
              referenceType: 'transfer',
              batchNumber: item.batchNumber,
              serialNumber: item.serialNumber,
              notes: input.notes,
              createdBy: ctx.user?.id,
            },
          });

          // Decrease from source
          await prisma.inv_inventory.update({
            where: { id: fromInventory.id },
            data: {
              quantity: { decrement: item.quantity },
              totalCost: fromInventory.unitCost
                ? { decrement: item.quantity * Number(fromInventory.unitCost) }
                : undefined,
              lastMovementDate: new Date(),
            },
          });

          // Increase in destination
          await prisma.inv_inventory.upsert({
            where: {
              itemId_warehouseId_locationId_batchNumber_serialNumber: {
                itemId: item.itemId,
                warehouseId: input.toWarehouseId,
                locationId: input.toLocationId || null,
                batchNumber: item.batchNumber || null,
                serialNumber: item.serialNumber || null,
              },
            },
            create: {
              itemId: item.itemId,
              warehouseId: input.toWarehouseId,
              locationId: input.toLocationId,
              quantity: item.quantity,
              unitCost: fromInventory.unitCost,
              totalCost: fromInventory.unitCost
                ? item.quantity * Number(fromInventory.unitCost)
                : null,
              batchNumber: item.batchNumber,
              serialNumber: item.serialNumber,
              lastMovementDate: new Date(),
            },
            update: {
              quantity: { increment: item.quantity },
              unitCost: fromInventory.unitCost,
              totalCost: fromInventory.unitCost
                ? { increment: item.quantity * Number(fromInventory.unitCost) }
                : undefined,
              lastMovementDate: new Date(),
            },
          });

          movements.push(movement);
        }

        return { movements, count: movements.length };
      }),
  },

  // Inventory Adjustments
  adjustments: {
    create: publicProcedure
      .input(adjustmentSchema)
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);
        
        // CRITICAL: Verify warehouse belongs to business
        const warehouse = await prisma.inv_warehouses.findFirst({
          where: { id: input.warehouseId, businessId },
        });
        if (!warehouse) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Warehouse not found or does not belong to your business',
          });
        }

        const year = new Date().getFullYear();
        const count = await prisma.inv_inventory_adjustments.count({
          where: {
            adjustmentDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
            warehouse: { businessId },
          },
        });
        const adjustmentNumber = `ADJ-${year}-${String(count + 1).padStart(6, '0')}`;

        let totalValue = 0;
        const movements = [];

        for (const item of input.items) {
          // Verify item belongs to business
          const itemRecord = await prisma.inv_items.findFirst({
            where: { id: item.itemId, businessId },
          });
          if (!itemRecord) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: `Item ${item.itemId} not found or does not belong to your business`,
            });
          }

          const inventory = await prisma.inv_inventory.findFirst({
            where: {
              itemId: item.itemId,
              warehouseId: input.warehouseId,
              locationId: input.locationId || null,
              batchNumber: item.batchNumber || null,
              serialNumber: item.serialNumber || null,
            },
          });

          const unitCost = item.unitCost || (inventory?.unitCost ? Number(inventory.unitCost) : 0);
          const itemValue = item.quantity * unitCost;

          if (input.adjustmentType === 'increase') {
            // Increase inventory
            await prisma.inv_inventory.upsert({
              where: {
                itemId_warehouseId_locationId_batchNumber_serialNumber: {
                  itemId: item.itemId,
                  warehouseId: input.warehouseId,
                  locationId: input.locationId || null,
                  batchNumber: item.batchNumber || null,
                  serialNumber: item.serialNumber || null,
                },
              },
              create: {
                itemId: item.itemId,
                warehouseId: input.warehouseId,
                locationId: input.locationId,
                quantity: item.quantity,
                unitCost: unitCost,
                totalCost: itemValue,
                batchNumber: item.batchNumber,
                serialNumber: item.serialNumber,
                lastMovementDate: new Date(),
              },
              update: {
                quantity: { increment: item.quantity },
                totalCost: { increment: itemValue },
                lastMovementDate: new Date(),
              },
            });
            totalValue += itemValue;
          } else if (input.adjustmentType === 'decrease') {
            // Decrease inventory
            if (!inventory || Number(inventory.quantity) < item.quantity) {
              throw new Error(
                `Insufficient stock for item ${item.itemId} to decrease`
              );
            }
            await prisma.inv_inventory.update({
              where: { id: inventory.id },
              data: {
                quantity: { decrement: item.quantity },
                totalCost: { decrement: itemValue },
                lastMovementDate: new Date(),
              },
            });
            totalValue -= itemValue;
          } else if (input.adjustmentType === 'write_off') {
            // Write off - set to zero
            if (inventory) {
              await prisma.inv_inventory.update({
                where: { id: inventory.id },
                data: {
                  quantity: 0,
                  totalCost: 0,
                  lastMovementDate: new Date(),
                },
              });
              totalValue -= Number(inventory.totalCost || 0);
            }
          }

          // Create movement record
          const movCount = await prisma.inv_inventory_movements.count({
            where: {
              movementDate: {
                gte: new Date(`${year}-01-01`),
                lt: new Date(`${year + 1}-01-01`),
              },
              OR: [
                { fromWarehouse: { businessId } },
                { toWarehouse: { businessId } },
              ],
            },
          });
          const movementNumber = `ADJ-${year}-${String(movCount + 1).padStart(6, '0')}`;

          const movement = await prisma.inv_inventory_movements.create({
            data: {
              movementNumber,
              movementDate: new Date(),
              movementType: 'adjustment',
              itemId: item.itemId,
              fromWarehouseId: input.adjustmentType === 'decrease' ? input.warehouseId : null,
              toWarehouseId: input.adjustmentType === 'increase' ? input.warehouseId : null,
              fromLocationId: input.adjustmentType === 'decrease' ? input.locationId : null,
              toLocationId: input.adjustmentType === 'increase' ? input.locationId : null,
              quantity: item.quantity,
              unitCost: unitCost,
              totalCost: itemValue,
              referenceType: 'adjustment',
              batchNumber: item.batchNumber,
              serialNumber: item.serialNumber,
              notes: input.notes,
              createdBy: ctx.user?.id,
            },
          });

          movements.push(movement);
        }

        // Create adjustment record
        const adjustment = await prisma.inv_inventory_adjustments.create({
          data: {
            adjustmentNumber,
            adjustmentDate: new Date(),
            warehouseId: input.warehouseId,
            adjustmentType: input.adjustmentType,
            reason: input.reason,
            totalValue: Math.abs(totalValue),
            status: 'draft',
            createdBy: ctx.user?.id,
          },
          include: {
            stockCount: true,
          },
        });

        return { adjustment, movements };
      }),

    findAll: publicProcedure
      .input(
        z.object({
          page: z.number().optional(),
          limit: z.number().optional(),
          warehouseId: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const { page = 1, limit = 50, warehouseId, status } = input || {};
        const skip = (page - 1) * limit;

        const where: any = {
          warehouse: { businessId },
        };
        
        if (warehouseId) {
          // Verify warehouse belongs to business
          const warehouse = await (ctx.prisma as any).inv_warehouses.findFirst({
            where: { id: warehouseId, businessId },
          });
          if (!warehouse) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Warehouse not found',
            });
          }
          where.warehouseId = warehouseId;
        }
        
        if (status) where.status = status;

        const [adjustments, total] = await Promise.all([
          (ctx.prisma as any).inv_inventory_adjustments.findMany({
            where,
            include: { stockCount: true },
            skip,
            take: limit,
            orderBy: { adjustmentDate: 'desc' },
          }),
          (ctx.prisma as any).inv_inventory_adjustments.count({ where }),
        ]);

        return {
          adjustments,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const adjustment = await (ctx.prisma as any).inv_inventory_adjustments.findFirst({
          where: {
            id: input.id,
            warehouse: { businessId },
          },
          include: { stockCount: true },
        });

        if (!adjustment) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Inventory adjustment not found',
          });
        }

        return adjustment;
      }),

    approve: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const adjustment = await prisma.inv_inventory_adjustments.findUnique({
          where: { id: input.id },
          include: {
            stockCount: true,
          },
        });

        if (!adjustment) {
          throw new Error('Adjustment not found');
        }

        // Get businessId
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        // Create accounting journal entry for adjustment
        // قيد عند تسوية المخزون (نقص):
        // من حـ/ خسائر المخزون (590)
        //     إلى حـ/ المخزون (130)
        // قيد عند تسوية المخزون (زيادة):
        // من حـ/ المخزون (130)
        //     إلى حـ/ أرباح المخزون (490)
        try {
          const inventoryAccount = await findAccount(prisma, businessId, '130'); // Inventory account
          const totalValue = Number(adjustment.totalValue || 0);

          if (inventoryAccount && totalValue > 0) {
            if (adjustment.adjustmentType === 'decrease' || adjustment.adjustmentType === 'write_off') {
              // Decrease - Loss
              const lossAccount = await findAccount(prisma, businessId, '590'); // Inventory Loss account
              if (lossAccount) {
                await createJournalEntry(prisma, {
                  businessId,
                  entryDate: new Date(),
                  description: `تسوية مخزون (نقص) - ${adjustment.adjustmentNumber}`,
                  referenceType: 'adjustment',
                  referenceId: adjustment.id,
                  sourceSystem: 'inventory',
                  lines: [
                    {
                      accountId: lossAccount.id,
                      debit: totalValue,
                      credit: 0,
                      description: `تسوية مخزون (نقص) - ${adjustment.adjustmentNumber}`,
                    },
                    {
                      accountId: inventoryAccount.id,
                      debit: 0,
                      credit: totalValue,
                      description: `تسوية مخزون (نقص) - ${adjustment.adjustmentNumber}`,
                    },
                  ],
                  createdBy: ctx.user?.id || '',
                });
              }
            } else if (adjustment.adjustmentType === 'increase') {
              // Increase - Gain
              const gainAccount = await findAccount(prisma, businessId, '490'); // Inventory Gain account
              if (gainAccount) {
                await createJournalEntry(prisma, {
                  businessId,
                  entryDate: new Date(),
                  description: `تسوية مخزون (زيادة) - ${adjustment.adjustmentNumber}`,
                  referenceType: 'adjustment',
                  referenceId: adjustment.id,
                  sourceSystem: 'inventory',
                  lines: [
                    {
                      accountId: inventoryAccount.id,
                      debit: totalValue,
                      credit: 0,
                      description: `تسوية مخزون (زيادة) - ${adjustment.adjustmentNumber}`,
                    },
                    {
                      accountId: gainAccount.id,
                      debit: 0,
                      credit: totalValue,
                      description: `تسوية مخزون (زيادة) - ${adjustment.adjustmentNumber}`,
                    },
                  ],
                  createdBy: ctx.user?.id || '',
                });
              }
            }
          }
        } catch (error) {
          // Log error but don't fail the operation
          console.error('Failed to create accounting entry for adjustment:', error);
        }

        return prisma.inv_inventory_adjustments.update({
          where: { id: input.id },
          data: {
            status: 'approved',
            approvedBy: ctx.user?.id,
            approvedAt: new Date(),
            journalEntryId: undefined, // Will be set if journal entry is created
          },
        });
      }),
  },

  // Suppliers
  suppliers: {
    create: publicProcedure.input(supplierSchema).mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
      
      return prisma.inv_suppliers.create({
        data: {
          ...input,
          businessId,
        },
      });
    }),

    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(), // Will be auto-filled from user context
          page: z.number().optional(),
          limit: z.number().optional(),
          search: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const { page = 1, limit = 50, search, status } = input || {};
        const skip = (page - 1) * limit;
        
        // Get businessId from user context
        const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);

        const where: any = { businessId }; // Filter by businessId
        if (search) {
          where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { nameEn: { contains: search, mode: 'insensitive' } },
            { code: { contains: search, mode: 'insensitive' } },
          ];
        }
        if (status) where.status = status;

        const [suppliers, total] = await Promise.all([
          prisma.inv_suppliers.findMany({
            where,
            skip,
            take: limit,
            orderBy: { name: 'asc' },
          }),
          (ctx.prisma as any).inv_suppliers.count({ where }),
        ]);

        return {
          suppliers,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        const supplier = await prisma.inv_suppliers.findUnique({
          where: { id: input.id },
          include: {
            purchaseOrders: true,
            quotations: true,
          },
        });
        
        // Security check: ensure supplier belongs to user's business
        if (supplier && supplier.businessId !== businessId) {
          throw new Error('Supplier not found or access denied');
        }
        
        return supplier;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          data: supplierSchema.partial(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_suppliers.update({
          where: { id: input.id },
          data: input.data,
        });
      }),

    remove: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_suppliers.delete({ where: { id: input.id } });
      }),

    getOrders: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_purchase_orders.findMany({
          where: { supplierId: input.id },
          include: { items: { include: { item: true } } },
          orderBy: { orderDate: 'desc' },
        });
      }),

    getInvoices: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_purchase_invoices.findMany({
          where: { supplierId: input.id },
          orderBy: { invoiceDate: 'desc' },
        });
      }),

    rate: publicProcedure
      .input(
        z.object({
          id: z.string(),
          rating: z.number().min(0).max(5),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const supplier = await (ctx.prisma as any).inv_suppliers.findUnique({
          where: { id: input.id },
        });

        if (!supplier) {
          throw new Error('Supplier not found');
        }

        // Calculate new average rating
        const currentRating = supplier.rating || 0;
        const newRating = (currentRating + input.rating) / 2;

        return (ctx.prisma as any).inv_suppliers.update({
          where: { id: input.id },
          data: { rating: newRating },
        });
      }),
  },

  // Purchase Requests
  purchaseRequests: {
    create: publicProcedure
      .input(purchaseRequestSchema.extend({ businessId: z.string().optional(), branchId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        const year = new Date().getFullYear();
        const count = await prisma.inv_purchase_requests.count({
          where: {
            businessId,
            requestDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const requestNumber = `PR-${year}-${String(count + 1).padStart(6, '0')}`;

        const request = await prisma.inv_purchase_requests.create({
          data: {
            businessId,
            branchId: input.branchId || undefined,
            requestNumber,
            requestDate: input.requestDate,
            departmentId: input.departmentId,
            requestedBy: ctx.user?.id,
            priority: input.priority || 'normal',
            purpose: input.purpose,
            notes: input.notes,
            status: 'draft',
            // Project Integration
            linkedEntityType: input.linkedEntityType,
            linkedEntityId: input.linkedEntityId,
            items: {
              create: input.items.map((item) => ({
                itemId: item.itemId,
                quantity: item.quantity,
                unitId: item.unitId,
                estimatedPrice: item.estimatedPrice,
                specifications: item.specifications,
                preferredSupplierId: item.preferredSupplierId,
                requiredDate: item.requiredDate,
                notes: item.notes,
              })),
            },
          },
          include: { items: { include: { item: true } } },
        });

        // Publish event for purchase request creation
        // Note: In a real implementation, you would use an event emitter
        // This is a placeholder for the event system
        // EventEmitter.emit('inventory.purchase_request.created', {
        //   requestId: request.id,
        //   requestNumber: request.requestNumber,
        //   linkedEntityType: request.linkedEntityType,
        //   linkedEntityId: request.linkedEntityId,
        // });

        return request;
      }),

    findAll: publicProcedure
      .input(
        z.object({
          page: z.number().optional(),
          limit: z.number().optional(),
          businessId: z.string().optional(),
          branchId: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);
        const { page = 1, limit = 50, branchId, status } = input || {};
        const skip = (page - 1) * limit;

        const where: any = { businessId };
        if (branchId) where.branchId = branchId;
        if (status) where.status = status;

        const [requests, total] = await Promise.all([
          prisma.inv_purchase_requests.findMany({
            where,
            include: { items: { include: { item: true } } },
            skip,
            take: limit,
            orderBy: { requestDate: 'desc' },
          }),
          prisma.inv_purchase_requests.count({ where }),
        ]);

        return {
          requests,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        const request = await prisma.inv_purchase_requests.findUnique({
          where: { id: input.id },
          include: {
            items: { include: { item: { include: { category: true, unit: true } } } },
            purchaseOrders: true,
          },
        });
        
        // Security check: ensure request belongs to user's business
        if (request && request.businessId !== businessId) {
          throw new Error('Purchase request not found or access denied');
        }
        
        return request;
      }),

    approve: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_purchase_requests.update({
          where: { id: input.id },
          data: {
            status: 'approved',
            approvedBy: ctx.user?.id,
            approvedAt: new Date(),
          },
        });
      }),

    reject: publicProcedure
      .input(
        z.object({
          id: z.string(),
          reason: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_purchase_requests.update({
          where: { id: input.id },
          data: {
            status: 'rejected',
            rejectionReason: input.reason,
            approvedBy: ctx.user?.id,
            approvedAt: new Date(),
          },
        });
      }),
  },

  // Purchase Orders
  purchaseOrders: {
    create: publicProcedure
      .input(purchaseOrderSchema.extend({ businessId: z.string().optional(), branchId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        // Get branchId from warehouse if not provided
        let branchId = input.branchId;
        if (!branchId && input.warehouseId) {
          const warehouse = await prisma.inv_warehouses.findUnique({
            where: { id: input.warehouseId },
            select: { branchId: true }
          });
          branchId = warehouse?.branchId || undefined;
        }
        
        const year = new Date().getFullYear();
        const count = await prisma.inv_purchase_orders.count({
          where: {
            businessId,
            orderDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const orderNumber = `PO-${year}-${String(count + 1).padStart(6, '0')}`;

        // Calculate totals
        let subtotal = 0;
        let totalTax = 0;
        let totalDiscount = 0;

        for (const item of input.items) {
          const itemSubtotal = item.quantity * item.unitPrice;
          const discount = item.discountAmount || (itemSubtotal * (item.discountPercent || 0) / 100);
          const afterDiscount = itemSubtotal - discount;
          const tax = item.taxAmount || (afterDiscount * (item.taxPercent || 0) / 100);

          subtotal += itemSubtotal;
          totalDiscount += discount;
          totalTax += tax;
        }

        const totalAmount = subtotal - totalDiscount + totalTax;

        return prisma.inv_purchase_orders.create({
          data: {
            businessId,
            branchId: branchId || undefined,
            orderNumber,
            orderDate: input.orderDate,
            supplierId: input.supplierId,
            purchaseRequestId: input.purchaseRequestId,
            quotationId: input.quotationId,
            subtotal,
            taxAmount: totalTax,
            discountAmount: totalDiscount,
            totalAmount,
            paymentTerms: input.paymentTerms,
            deliveryTerms: input.deliveryTerms,
            expectedDelivery: input.expectedDelivery,
            warehouseId: input.warehouseId,
            status: 'draft',
            notes: input.notes,
            createdBy: ctx.user?.id,
            items: {
              create: input.items.map((item) => {
                const itemSubtotal = item.quantity * item.unitPrice;
                const discount = item.discountAmount || (itemSubtotal * (item.discountPercent || 0) / 100);
                const afterDiscount = itemSubtotal - discount;
                const tax = item.taxAmount || (afterDiscount * (item.taxPercent || 0) / 100);
                const total = afterDiscount + tax;

                return {
                  itemId: item.itemId,
                  quantity: item.quantity,
                  unitId: item.unitId,
                  unitPrice: item.unitPrice,
                  discountPercent: item.discountPercent || 0,
                  discountAmount: discount,
                  taxPercent: item.taxPercent || 0,
                  taxAmount: tax,
                  totalAmount: total,
                  notes: item.notes,
                };
              }),
            },
          },
          include: {
            supplier: true,
            items: { include: { item: true } },
            purchaseRequest: true,
          },
        });
      }),

    findAll: publicProcedure
      .input(
        z.object({
          page: z.number().optional(),
          limit: z.number().optional(),
          businessId: z.string().optional(),
          branchId: z.string().optional(),
          supplierId: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);
        const { page = 1, limit = 50, branchId, supplierId, status } = input || {};
        const skip = (page - 1) * limit;

        const where: any = { businessId };
        if (branchId) where.branchId = branchId;
        if (supplierId) where.supplierId = supplierId;
        if (status) where.status = status;

        const [orders, total] = await Promise.all([
          prisma.inv_purchase_orders.findMany({
            where,
            include: {
              supplier: true,
              items: { include: { item: true } },
            },
            skip,
            take: limit,
            orderBy: { orderDate: 'desc' },
          }),
          prisma.inv_purchase_orders.count({ where }),
        ]);

        return {
          orders,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        const order = await prisma.inv_purchase_orders.findUnique({
          where: { id: input.id },
          include: {
            supplier: true,
            items: { include: { item: { include: { category: true, unit: true } } } },
            purchaseRequest: true,
            quotation: true,
            goodsReceivedNotes: true,
            invoices: true,
          },
        });
        
        // Security check: ensure order belongs to user's business
        if (order && order.businessId !== businessId) {
          throw new Error('Purchase order not found or access denied');
        }
        
        return order;
      }),

    approve: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_purchase_orders.update({
          where: { id: input.id },
          data: {
            status: 'approved',
            approvedBy: ctx.user?.id,
            approvedAt: new Date(),
          },
        });
      }),

    cancel: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_purchase_orders.update({
          where: { id: input.id },
          data: { status: 'cancelled' },
        });
      }),
  },

  // GRN (Goods Receipt Notes)
  grn: {
    create: publicProcedure
      .input(grnSchema.extend({ businessId: z.string().optional(), branchId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        // Get branchId from purchase order or warehouse if not provided
        let branchId = input.branchId;
        if (!branchId) {
          if (input.purchaseOrderId) {
            const po = await prisma.inv_purchase_orders.findUnique({
              where: { id: input.purchaseOrderId },
              select: { branchId: true }
            });
            branchId = po?.branchId || undefined;
          } else if (input.warehouseId) {
            const warehouse = await prisma.inv_warehouses.findUnique({
              where: { id: input.warehouseId },
              select: { branchId: true }
            });
            branchId = warehouse?.branchId || undefined;
          }
        }
        
        const year = new Date().getFullYear();
        const count = await prisma.inv_goods_received_notes.count({
          where: {
            businessId,
            grnDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const grnNumber = `GRN-${year}-${String(count + 1).padStart(6, '0')}`;

        const grn = await prisma.inv_goods_received_notes.create({
          data: {
            businessId,
            branchId: branchId || undefined,
            grnNumber,
            grnDate: input.grnDate,
            purchaseOrderId: input.purchaseOrderId,
            supplierId: input.supplierId,
            warehouseId: input.warehouseId,
            deliveryNoteNumber: input.deliveryNoteNumber,
            invoiceNumber: input.invoiceNumber,
            status: 'draft',
            notes: input.notes,
            receivedBy: ctx.user?.id,
            items: {
              create: input.items.map((item) => ({
                poItemId: item.poItemId,
                itemId: item.itemId,
                orderedQuantity: item.orderedQuantity,
                receivedQuantity: item.receivedQuantity,
                acceptedQuantity: item.acceptedQuantity || item.receivedQuantity,
                rejectedQuantity: item.rejectedQuantity || 0,
                unitId: item.unitId,
                unitCost: item.unitCost,
                batchNumber: item.batchNumber,
                serialNumbers: item.serialNumbers || [],
                expiryDate: item.expiryDate,
                locationId: item.locationId,
                rejectionReason: item.rejectionReason,
                notes: item.notes,
              })),
            },
          },
          include: {
            purchaseOrder: true,
            items: { include: { item: true, poItem: true } },
          },
        });

        return grn;
      }),

    findAll: publicProcedure
      .input(
        z.object({
          page: z.number().optional(),
          limit: z.number().optional(),
          businessId: z.string().optional(),
          branchId: z.string().optional(),
          purchaseOrderId: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);
        const { page = 1, limit = 50, branchId, purchaseOrderId, status } = input || {};
        const skip = (page - 1) * limit;

        const where: any = { businessId };
        if (branchId) where.branchId = branchId;
        if (purchaseOrderId) where.purchaseOrderId = purchaseOrderId;
        if (status) where.status = status;

        const [grns, total] = await Promise.all([
          prisma.inv_goods_received_notes.findMany({
            where,
            include: {
              purchaseOrder: true,
            },
            skip,
            take: limit,
            orderBy: { grnDate: 'desc' },
          }),
          prisma.inv_goods_received_notes.count({ where }),
        ]);

        return {
          grns,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        const grn = await prisma.inv_goods_received_notes.findUnique({
          where: { id: input.id },
          include: {
            purchaseOrder: true,
            items: {
              include: {
                item: { include: { category: true, unit: true } },
                poItem: true,
              },
            },
          },
        });
        
        // Security check: ensure GRN belongs to user's business
        if (grn && grn.businessId !== businessId) {
          throw new Error('GRN not found or access denied');
        }
        
        return grn;
      }),

    complete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const grn = await prisma.inv_goods_received_notes.findUnique({
          where: { id: input.id },
          include: { 
            items: { include: { item: true } },
            purchaseOrder: { include: { supplier: true } },
          },
        });

        if (!grn) {
          throw new Error('GRN not found');
        }

        // Get businessId
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        // Calculate total cost
        let totalCost = 0;
        for (const item of grn.items) {
          if (item.acceptedQuantity && item.acceptedQuantity > 0 && item.unitCost) {
            totalCost += Number(item.acceptedQuantity) * Number(item.unitCost);
          }
        }

        // Update inventory for accepted items
        for (const item of grn.items) {
          if (item.acceptedQuantity && item.acceptedQuantity > 0) {
            await prisma.inv_inventory.upsert({
              where: {
                itemId_warehouseId_locationId_batchNumber_serialNumber: {
                  itemId: item.itemId,
                  warehouseId: grn.warehouseId || '',
                  locationId: item.locationId || null,
                  batchNumber: item.batchNumber || null,
                  serialNumber: null, // Serial numbers are tracked separately
                },
              },
              create: {
                itemId: item.itemId,
                warehouseId: grn.warehouseId || '',
                locationId: item.locationId,
                quantity: item.acceptedQuantity,
                unitCost: item.unitCost,
                totalCost: item.unitCost
                  ? item.acceptedQuantity * Number(item.unitCost)
                  : null,
                batchNumber: item.batchNumber,
                expiryDate: item.expiryDate,
                lastMovementDate: new Date(),
              },
              update: {
                quantity: { increment: item.acceptedQuantity },
                unitCost: item.unitCost,
                totalCost: item.unitCost
                  ? { increment: item.acceptedQuantity * Number(item.unitCost) }
                  : undefined,
                lastMovementDate: new Date(),
              },
            });

            // Create movement record
            const year = new Date().getFullYear();
            const movCount = await prisma.inv_inventory_movements.count({
              where: {
                movementDate: {
                  gte: new Date(`${year}-01-01`),
                  lt: new Date(`${year + 1}-01-01`),
                },
              },
            });
            const movementNumber = `GRN-${year}-${String(movCount + 1).padStart(6, '0')}`;

            await prisma.inv_inventory_movements.create({
              data: {
                movementNumber,
                movementDate: new Date(),
                movementType: 'in',
                itemId: item.itemId,
                toWarehouseId: grn.warehouseId,
                toLocationId: item.locationId,
                quantity: item.acceptedQuantity,
                unitCost: item.unitCost,
                totalCost: item.unitCost
                  ? item.acceptedQuantity * Number(item.unitCost)
                  : null,
                referenceType: 'grn',
                referenceId: grn.id,
                batchNumber: item.batchNumber,
                notes: `GRN: ${grn.grnNumber}`,
                createdBy: ctx.user?.id,
              },
            });
          }
        }

        // Create accounting journal entry for GRN
        // قيد عند استلام البضائع:
        // من حـ/ المخزون (130)
        //     إلى حـ/ الموردين (210)
        try {
          const inventoryAccount = await findAccount(prisma, businessId, '130'); // Inventory account
          const supplierAccount = grn.purchaseOrder?.supplier?.accountId 
            ? await prisma.coreAccount.findUnique({ where: { id: grn.purchaseOrder.supplier.accountId } })
            : await findAccount(prisma, businessId, '210'); // Suppliers account

          if (inventoryAccount && supplierAccount && totalCost > 0) {
            await createJournalEntry(prisma, {
              businessId,
              entryDate: new Date(),
              description: `استلام بضائع - ${grn.grnNumber}`,
              referenceType: 'grn',
              referenceId: grn.id,
              sourceSystem: 'inventory',
              lines: [
                {
                  accountId: inventoryAccount.id,
                  debit: totalCost,
                  credit: 0,
                  description: `استلام بضائع - ${grn.grnNumber}`,
                },
                {
                  accountId: supplierAccount.id,
                  debit: 0,
                  credit: totalCost,
                  description: `استلام بضائع - ${grn.grnNumber}`,
                },
              ],
              createdBy: ctx.user?.id || '',
            });
          }
        } catch (error) {
          // Log error but don't fail the operation
          console.error('Failed to create accounting entry for GRN:', error);
        }

        return prisma.inv_goods_received_notes.update({
          where: { id: input.id },
          data: {
            status: 'completed',
            inspectedBy: ctx.user?.id,
            inspectedAt: new Date(),
          },
        });
      }),
  },

  // Purchase Invoices
  purchaseInvoices: {
    create: publicProcedure
      .input(purchaseInvoiceSchema.extend({ businessId: z.string().optional(), branchId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        // Get branchId from purchase order or GRN if not provided
        let branchId = input.branchId;
        if (!branchId) {
          if (input.purchaseOrderId) {
            const po = await prisma.inv_purchase_orders.findUnique({
              where: { id: input.purchaseOrderId },
              select: { branchId: true }
            });
            branchId = po?.branchId || undefined;
          } else if (input.grnId) {
            const grn = await prisma.inv_goods_received_notes.findUnique({
              where: { id: input.grnId },
              select: { branchId: true }
            });
            branchId = grn?.branchId || undefined;
          }
        }
        
        const year = new Date().getFullYear();
        const count = await prisma.inv_purchase_invoices.count({
          where: {
            businessId,
            invoiceDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const invoiceNumber = `PINV-${year}-${String(count + 1).padStart(6, '0')}`;

        return prisma.inv_purchase_invoices.create({
          data: {
            businessId,
            branchId: branchId || undefined,
            invoiceNumber,
            supplierInvoiceNumber: input.supplierInvoiceNumber,
            invoiceDate: input.invoiceDate,
            dueDate: input.dueDate,
            supplierId: input.supplierId,
            purchaseOrderId: input.purchaseOrderId,
            grnId: input.grnId,
            subtotal: input.subtotal || 0,
            taxAmount: input.taxAmount || 0,
            discountAmount: input.discountAmount || 0,
            totalAmount: input.totalAmount,
            paidAmount: 0,
            currency: input.currency || 'YER',
            status: 'draft',
          },
          include: {
            purchaseOrder: true,
            grn: true,
            payments: true,
          },
        });
      }),

    findAll: publicProcedure
      .input(
        z.object({
          page: z.number().optional(),
          limit: z.number().optional(),
          businessId: z.string().optional(),
          branchId: z.string().optional(),
          supplierId: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);
        const { page = 1, limit = 50, branchId, supplierId, status } = input || {};
        const skip = (page - 1) * limit;

        const where: any = { businessId };
        if (branchId) where.branchId = branchId;
        if (supplierId) where.supplierId = supplierId;
        if (status) where.status = status;

        const [invoices, total] = await Promise.all([
          prisma.inv_purchase_invoices.findMany({
            where,
            include: { purchaseOrder: true, grn: true },
            skip,
            take: limit,
            orderBy: { invoiceDate: 'desc' },
          }),
          prisma.inv_purchase_invoices.count({ where }),
        ]);

        return {
          invoices,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        const invoice = await prisma.inv_purchase_invoices.findUnique({
          where: { id: input.id },
          include: {
            purchaseOrder: true,
            grn: true,
            payments: true,
          },
        });
        
        // Security check: ensure invoice belongs to user's business
        if (invoice && invoice.businessId !== businessId) {
          throw new Error('Purchase invoice not found or access denied');
        }
        
        return invoice;
      }),

    post: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const invoice = await prisma.inv_purchase_invoices.findUnique({
          where: { id: input.id },
          include: {
            purchaseOrder: { include: { supplier: true } },
            grn: true,
          },
        });

        if (!invoice) {
          throw new Error('Invoice not found');
        }

        // Get businessId
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        // Create accounting journal entry for purchase invoice
        // قيد عند ترحيل فاتورة المشتريات:
        // من حـ/ المشتريات/المخزون (حسب نوع الصنف)
        //     إلى حـ/ الموردين (210)
        try {
          const supplierAccount = invoice.purchaseOrder?.supplier?.accountId
            ? await prisma.coreAccount.findUnique({ where: { id: invoice.purchaseOrder.supplier.accountId } })
            : await findAccount(prisma, businessId, '210'); // Suppliers account

          // Use inventory account if items are stockable, otherwise use expense account
          const expenseAccount = await findAccount(prisma, businessId, '510'); // Purchases/Expenses account
          const inventoryAccount = await findAccount(prisma, businessId, '130'); // Inventory account

          const totalAmount = Number(invoice.totalAmount || 0);
          const taxAmount = Number(invoice.taxAmount || 0);
          const subtotal = Number(invoice.subtotal || 0);

          if (supplierAccount && totalAmount > 0) {
            const lines: any[] = [];

            // Debit: Purchases/Inventory
            if (subtotal > 0) {
              lines.push({
                accountId: inventoryAccount?.id || expenseAccount.id,
                debit: subtotal,
                credit: 0,
                description: `فاتورة مشتريات - ${invoice.invoiceNumber}`,
              });
            }

            // Debit: Tax
            if (taxAmount > 0) {
              const taxAccount = await findAccount(prisma, businessId, '220'); // Tax Payable account
              if (taxAccount) {
                lines.push({
                  accountId: taxAccount.id,
                  debit: taxAmount,
                  credit: 0,
                  description: `ضريبة فاتورة مشتريات - ${invoice.invoiceNumber}`,
                });
              }
            }

            // Credit: Supplier
            lines.push({
              accountId: supplierAccount.id,
              debit: 0,
              credit: totalAmount,
              description: `فاتورة مشتريات - ${invoice.invoiceNumber}`,
            });

            await createJournalEntry(prisma, {
              businessId,
              entryDate: invoice.invoiceDate,
              description: `ترحيل فاتورة مشتريات - ${invoice.invoiceNumber}`,
              referenceType: 'purchase_invoice',
              referenceId: invoice.id,
              sourceSystem: 'inventory',
              lines,
              createdBy: ctx.user?.id || '',
            });
          }
        } catch (error) {
          // Log error but don't fail the operation
          console.error('Failed to create accounting entry for invoice:', error);
        }

        return prisma.inv_purchase_invoices.update({
          where: { id: input.id },
          data: {
            status: 'posted',
            postedBy: ctx.user?.id,
            postedAt: new Date(),
          },
        });
      }),
  },

  // Supplier Payments
  supplierPayments: {
    create: publicProcedure
      .input(supplierPaymentSchema)
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const year = new Date().getFullYear();
        const count = await prisma.inv_supplier_payments.count({
          where: {
            paymentDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const paymentNumber = `PAY-${year}-${String(count + 1).padStart(6, '0')}`;

        const payment = await prisma.inv_supplier_payments.create({
          data: {
            paymentNumber,
            paymentDate: input.paymentDate,
            supplierId: input.supplierId,
            invoiceId: input.invoiceId,
            amount: input.amount,
            currency: input.currency || 'YER',
            paymentMethod: input.paymentMethod,
            referenceNumber: input.referenceNumber,
            status: 'pending',
            notes: input.notes,
            createdBy: ctx.user?.id,
          },
        });

        // Update invoice paid amount if invoice is provided
        if (input.invoiceId) {
          const invoice = await prisma.inv_purchase_invoices.findUnique({
            where: { id: input.invoiceId },
          });

          if (invoice) {
            const newPaidAmount = Number(invoice.paidAmount || 0) + input.amount;
            await prisma.inv_purchase_invoices.update({
              where: { id: input.invoiceId },
              data: {
                paidAmount: newPaidAmount,
                status: newPaidAmount >= Number(invoice.totalAmount) ? 'paid' : 'partial',
              },
            });
          }
        }

        return payment;
      }),

    findAll: publicProcedure
      .input(
        z.object({
          page: z.number().optional(),
          limit: z.number().optional(),
          supplierId: z.string().optional(),
          invoiceId: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const { page = 1, limit = 50, supplierId, invoiceId } = input || {};
        const skip = (page - 1) * limit;

        const where: any = {};
        if (supplierId) where.supplierId = supplierId;
        if (invoiceId) where.invoiceId = invoiceId;

        const [payments, total] = await Promise.all([
          (ctx.prisma as any).inv_supplier_payments.findMany({
            where,
            include: { invoice: true },
            skip,
            take: limit,
            orderBy: { paymentDate: 'desc' },
          }),
          (ctx.prisma as any).inv_supplier_payments.count({ where }),
        ]);

        return {
          payments,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_supplier_payments.findUnique({
          where: { id: input.id },
          include: { invoice: { include: { purchaseOrder: true } } },
        });
      }),
  },

  // Stock Counts
  stockCounts: {
    create: publicProcedure
      .input(
        z.object({
          countDate: z.date(),
          warehouseId: z.string().optional(),
          countType: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const year = new Date().getFullYear();
        const count = await prisma.inv_stock_counts.count({
          where: {
            countDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const countNumber = `CNT-${year}-${String(count + 1).padStart(6, '0')}`;

        return prisma.inv_stock_counts.create({
          data: {
            countNumber,
            countDate: input.countDate,
            warehouseId: input.warehouseId,
            countType: input.countType,
            status: 'draft',
            notes: input.notes,
            createdBy: ctx.user?.id,
          },
        });
      }),

    findAll: publicProcedure
      .input(
        z.object({
          page: z.number().optional(),
          limit: z.number().optional(),
          warehouseId: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const { page = 1, limit = 50, warehouseId, status } = input || {};
        const skip = (page - 1) * limit;

        const where: any = {};
        if (warehouseId) where.warehouseId = warehouseId;
        if (status) where.status = status;

        const [counts, total] = await Promise.all([
          (ctx.prisma as any).inv_stock_counts.findMany({
            where,
            include: { items: { include: { item: true } } },
            skip,
            take: limit,
            orderBy: { countDate: 'desc' },
          }),
          (ctx.prisma as any).inv_stock_counts.count({ where }),
        ]);

        return {
          counts,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        const count = await (ctx.prisma as any).inv_stock_counts.findUnique({
          where: { id: input.id },
          include: {
            items: {
              include: {
                item: { include: { category: true, unit: true } },
              },
            },
            adjustments: true,
          },
        });

        if (count) {
          // Calculate variances
          const itemsWithVariance = count.items.map((item: any) => {
            const systemQty = Number(item.systemQuantity || 0);
            const countedQty = Number(item.countedQuantity || 0);
            const variance = countedQty - systemQty;
            return {
              ...item,
              variance,
              variancePercent: systemQty > 0 ? (variance / systemQty) * 100 : 0,
            };
          });

          return {
            ...count,
            items: itemsWithVariance,
          };
        }

        return count;
      }),

    addItems: publicProcedure
      .input(
        z.object({
          id: z.string(),
          items: z.array(
            z.object({
              itemId: z.string(),
              locationId: z.string().optional(),
              systemQuantity: z.number(),
              countedQuantity: z.number().optional(),
              batchNumber: z.string().optional(),
              serialNumber: z.string().optional(),
              notes: z.string().optional(),
            })
          ),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;

        // Get system quantities if not provided
        for (const item of input.items) {
          if (!item.systemQuantity) {
            const inventory = await prisma.inv_inventory.findFirst({
              where: {
                itemId: item.itemId,
                locationId: item.locationId || null,
                batchNumber: item.batchNumber || null,
                serialNumber: item.serialNumber || null,
              },
            });
            item.systemQuantity = inventory ? Number(inventory.quantity) : 0;
          }
        }

        return prisma.inv_stock_count_items.createMany({
          data: input.items.map((item) => ({
            countId: input.id,
            itemId: item.itemId,
            locationId: item.locationId,
            systemQuantity: item.systemQuantity,
            countedQuantity: item.countedQuantity || item.systemQuantity,
            batchNumber: item.batchNumber,
            serialNumber: item.serialNumber,
            notes: item.notes,
            countedBy: ctx.user?.id,
            countedAt: new Date(),
          })),
        });
      }),

    approve: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const count = await prisma.inv_stock_counts.findUnique({
          where: { id: input.id },
          include: { items: true },
        });

        if (!count) {
          throw new Error('Stock count not found');
        }

        // Create adjustments for variances
        const adjustments = [];
        for (const item of count.items) {
          const systemQty = Number(item.systemQuantity || 0);
          const countedQty = Number(item.countedQuantity || 0);
          const variance = countedQty - systemQty;

          if (variance !== 0) {
            adjustments.push({
              itemId: item.itemId,
              quantity: Math.abs(variance),
              adjustmentType: variance > 0 ? 'increase' : 'decrease',
              batchNumber: item.batchNumber,
              serialNumber: item.serialNumber,
            });
          }
        }

        // Update count status
        await prisma.inv_stock_counts.update({
          where: { id: input.id },
          data: {
            status: 'approved',
            approvedBy: ctx.user?.id,
            approvedAt: new Date(),
          },
        });

        // Create adjustments if there are variances
        if (adjustments.length > 0) {
          const year = new Date().getFullYear();
          const adjCount = await prisma.inv_inventory_adjustments.count({
            where: {
              adjustmentDate: {
                gte: new Date(`${year}-01-01`),
                lt: new Date(`${year + 1}-01-01`),
              },
            },
          });
          const adjustmentNumber = `ADJ-${year}-${String(adjCount + 1).padStart(6, '0')}`;

          await prisma.inv_inventory_adjustments.create({
            data: {
              adjustmentNumber,
              adjustmentDate: new Date(),
              warehouseId: count.warehouseId,
              stockCountId: count.id,
              adjustmentType: 'adjustment',
              reason: `Stock count variance: ${count.countNumber}`,
              totalValue: 0, // Will be calculated
              status: 'approved',
              createdBy: ctx.user?.id,
              approvedBy: ctx.user?.id,
              approvedAt: new Date(),
            },
          });
        }

        return count;
      }),
  },

  // Damaged Inventory
  damagedInventory: {
    create: publicProcedure
      .input(
        z.object({
          componentType: z.string(),
          serialNumber: z.string().optional(),
          model: z.string().optional(),
          brand: z.string().optional(),
          sourceType: z.string().optional(),
          damageReason: z.string().optional(),
          damageDescription: z.string().optional(),
          damageDate: z.date().optional(),
          warehouseId: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_damaged_inventory.create({
          data: {
            ...input,
            status: 'pending_inspection',
          },
        });
      }),

    findAll: publicProcedure
      .input(
        z.object({
          page: z.number().optional(),
          limit: z.number().optional(),
          status: z.string().optional(),
          componentType: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const { page = 1, limit = 50, status, componentType } = input || {};
        const skip = (page - 1) * limit;

        const where: any = {};
        if (status) where.status = status;
        if (componentType) where.componentType = componentType;

        const [items, total] = await Promise.all([
          (ctx.prisma as any).inv_damaged_inventory.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' },
          }),
          (ctx.prisma as any).inv_damaged_inventory.count({ where }),
        ]);

        return {
          items,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_damaged_inventory.findUnique({
          where: { id: input.id },
        });
      }),

    evaluate: publicProcedure
      .input(
        z.object({
          id: z.string(),
          estimatedRepairCost: z.number().optional(),
          originalValue: z.number().optional(),
          salvageValue: z.number().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_damaged_inventory.update({
          where: { id: input.id },
          data: {
            estimatedRepairCost: input.estimatedRepairCost,
            originalValue: input.originalValue,
            salvageValue: input.salvageValue,
            status: 'under_evaluation',
          },
        });
      }),

    makeDecision: publicProcedure
      .input(
        z.object({
          id: z.string(),
          decision: z.enum(['repair', 'dispose', 'sell_scrap']),
          decisionNotes: z.string().optional(),
          scrapSaleAmount: z.number().optional(), // For sell_scrap decision
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const item = await prisma.inv_damaged_inventory.findUnique({
          where: { id: input.id },
        });

        if (!item) {
          throw new Error('Damaged item not found');
        }

        const businessId = await getBusinessId(prisma, ctx.user?.id);
        let status = 'approved_disposal';

        if (input.decision === 'repair') {
          status = 'approved_repair';
          // Create repair order
          const year = new Date().getFullYear();
          const count = await prisma.inv_repair_orders.count({
            where: {
              createdAt: {
                gte: new Date(`${year}-01-01`),
                lt: new Date(`${year + 1}-01-01`),
              },
            },
          });
          const orderNumber = `REP-${year}-${String(count + 1).padStart(6, '0')}`;

          await prisma.inv_repair_orders.create({
            data: {
              orderNumber,
              damagedItemId: input.id,
              estimatedCost: item.estimatedRepairCost,
              status: 'pending',
            },
          });
        } else if (input.decision === 'dispose') {
          // Create accounting entry for disposal
          // قيد عند التخلص من المخزون التالف:
          // من حـ/ خسائر المخزون (590)
          //     إلى حـ/ المخزون (130)
          try {
            const inventoryAccount = await findAccount(prisma, businessId, '130'); // Inventory account
            const lossAccount = await findAccount(prisma, businessId, '590'); // Inventory Loss account
            const disposalValue = Number(item.originalValue || item.salvageValue || 0);

            if (inventoryAccount && lossAccount && disposalValue > 0) {
              await createJournalEntry(prisma, {
                businessId,
                entryDate: new Date(),
                description: `التخلص من مخزون تالف - ${item.componentType}`,
                referenceType: 'damaged_inventory',
                referenceId: input.id,
                sourceSystem: 'inventory',
                lines: [
                  {
                    accountId: lossAccount.id,
                    debit: disposalValue,
                    credit: 0,
                    description: `التخلص من مخزون تالف - ${item.componentType}`,
                  },
                  {
                    accountId: inventoryAccount.id,
                    debit: 0,
                    credit: disposalValue,
                    description: `التخلص من مخزون تالف - ${item.componentType}`,
                  },
                ],
                createdBy: ctx.user?.id || '',
              });
            }
          } catch (error) {
            console.error('Failed to create accounting entry for disposal:', error);
          }
        } else if (input.decision === 'sell_scrap' && input.scrapSaleAmount) {
          // Create accounting entry for scrap sale
          // قيد عند بيع الخردة:
          // من حـ/ البنك/الصندوق (101/102)
          //     إلى حـ/ إيرادات بيع الخردة (490)
          // من حـ/ خسائر المخزون (590)
          //     إلى حـ/ المخزون (130)
          try {
            const cashAccount = await findAccount(prisma, businessId, '101'); // Cash account
            const inventoryAccount = await findAccount(prisma, businessId, '130'); // Inventory account
            const lossAccount = await findAccount(prisma, businessId, '590'); // Inventory Loss account
            const scrapRevenueAccount = await findAccount(prisma, businessId, '490'); // Scrap Revenue account
            const scrapAmount = Number(input.scrapSaleAmount);
            const inventoryValue = Number(item.originalValue || item.salvageValue || 0);

            if (cashAccount && scrapRevenueAccount && scrapAmount > 0) {
              // Entry 1: Scrap sale revenue
              await createJournalEntry(prisma, {
                businessId,
                entryDate: new Date(),
                description: `بيع خردة - ${item.componentType}`,
                referenceType: 'damaged_inventory',
                referenceId: input.id,
                sourceSystem: 'inventory',
                lines: [
                  {
                    accountId: cashAccount.id,
                    debit: scrapAmount,
                    credit: 0,
                    description: `بيع خردة - ${item.componentType}`,
                  },
                  {
                    accountId: scrapRevenueAccount.id,
                    debit: 0,
                    credit: scrapAmount,
                    description: `بيع خردة - ${item.componentType}`,
                  },
                ],
                createdBy: ctx.user?.id || '',
              });
            }

            if (inventoryAccount && lossAccount && inventoryValue > 0) {
              // Entry 2: Remove from inventory
              await createJournalEntry(prisma, {
                businessId,
                entryDate: new Date(),
                description: `إزالة مخزون تالف - ${item.componentType}`,
                referenceType: 'damaged_inventory',
                referenceId: input.id,
                sourceSystem: 'inventory',
                lines: [
                  {
                    accountId: lossAccount.id,
                    debit: inventoryValue,
                    credit: 0,
                    description: `إزالة مخزون تالف - ${item.componentType}`,
                  },
                  {
                    accountId: inventoryAccount.id,
                    debit: 0,
                    credit: inventoryValue,
                    description: `إزالة مخزون تالف - ${item.componentType}`,
                  },
                ],
                createdBy: ctx.user?.id || '',
              });
            }
          } catch (error) {
            console.error('Failed to create accounting entry for scrap sale:', error);
          }
        }

        return prisma.inv_damaged_inventory.update({
          where: { id: input.id },
          data: {
            decision: input.decision,
            decisionNotes: input.decisionNotes,
            decisionDate: new Date(),
            decisionBy: ctx.user?.id,
            status,
            scrapSaleAmount: input.scrapSaleAmount,
          },
        });
      }),

    completeRepair: publicProcedure
      .input(
        z.object({
          repairOrderId: z.string(),
          actualCost: z.number(),
          repairNotes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const repairOrder = await prisma.inv_repair_orders.findUnique({
          where: { id: input.repairOrderId },
          include: { damagedItem: true },
        });

        if (!repairOrder) {
          throw new Error('Repair order not found');
        }

        const businessId = await getBusinessId(prisma, ctx.user?.id);

        // Create accounting entry for repair completion
        // قيد عند إكمال الإصلاح:
        // من حـ/ مصروفات الإصلاح (510)
        //     إلى حـ/ البنك/الصندوق (101/102)
        try {
          const expenseAccount = await findAccount(prisma, businessId, '510'); // Repairs/Expenses account
          const cashAccount = await findAccount(prisma, businessId, '101'); // Cash account
          const repairCost = Number(input.actualCost);

          if (expenseAccount && cashAccount && repairCost > 0) {
            await createJournalEntry(prisma, {
              businessId,
              entryDate: new Date(),
              description: `إصلاح مخزون - ${repairOrder.orderNumber}`,
              referenceType: 'repair_order',
              referenceId: input.repairOrderId,
              sourceSystem: 'inventory',
              lines: [
                {
                  accountId: expenseAccount.id,
                  debit: repairCost,
                  credit: 0,
                  description: `إصلاح مخزون - ${repairOrder.orderNumber}`,
                },
                {
                  accountId: cashAccount.id,
                  debit: 0,
                  credit: repairCost,
                  description: `إصلاح مخزون - ${repairOrder.orderNumber}`,
                },
              ],
              createdBy: ctx.user?.id || '',
            });
          }
        } catch (error) {
          console.error('Failed to create accounting entry for repair:', error);
        }

        // Update repair order
        await prisma.inv_repair_orders.update({
          where: { id: input.repairOrderId },
          data: {
            status: 'completed',
            actualCost: input.actualCost,
            repairNotes: input.repairNotes,
            completedAt: new Date(),
            completedBy: ctx.user?.id,
          },
        });

        // Update damaged inventory status
        await prisma.inv_damaged_inventory.update({
          where: { id: repairOrder.damagedItemId },
          data: {
            status: 'repaired',
          },
        });

        return repairOrder;
      }),
  },

  // Meter Status Tracking
  meterTracking: {
    trackBySerial: publicProcedure
      .input(z.object({ serialNumber: z.string() }))
      .query(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_meter_status_tracking.findUnique({
          where: { serialNumber: input.serialNumber },
        });
      }),

    findByStatus: publicProcedure
      .input(z.object({ status: z.string() }))
      .query(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_meter_status_tracking.findMany({
          where: { currentStatus: input.status },
        });
      }),

    updateStatus: publicProcedure
      .input(
        z.object({
          serialNumber: z.string(),
          status: z.string(),
          warehouseId: z.string().optional(),
          stationId: z.string().optional(),
          holderId: z.string().optional(),
          customerId: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const updateData: any = {
          currentStatus: input.status,
          notes: input.notes,
        };

        // Update status-specific dates
        if (input.status === 'in_main_warehouse') {
          updateData.receivedDate = new Date();
        } else if (input.status === 'in_station_warehouse') {
          updateData.issuedToStationDate = new Date();
          updateData.currentWarehouseId = input.warehouseId;
          updateData.currentStationId = input.stationId;
        } else if (input.status === 'with_technician') {
          updateData.issuedToTechnicianDate = new Date();
          updateData.currentHolderId = input.holderId;
        } else if (input.status === 'installed') {
          updateData.installationDate = new Date();
          updateData.customerId = input.customerId;
        }

        return prisma.inv_meter_status_tracking.upsert({
          where: { serialNumber: input.serialNumber },
          create: {
            serialNumber: input.serialNumber,
            ...updateData,
          },
          update: updateData,
        });
      }),
  },

  // Inventory Status Queries
  inventoryStatus: {
    getOverall: publicProcedure.query(async ({ ctx }) => {
      const prisma = ctx.prisma as any;
      const [totalItems, totalValue, warehouses] = await Promise.all([
        prisma.inv_inventory.count(),
        prisma.inv_inventory.aggregate({
          _sum: { totalCost: true },
        }),
        prisma.inv_warehouses.count({ where: { isActive: true } }),
      ]);

      return {
        totalItems,
        totalValue: totalValue._sum.totalCost || 0,
        warehouses,
      };
    }),

    getByWarehouse: publicProcedure
      .input(z.object({ warehouseId: z.string() }))
      .query(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_inventory.findMany({
          where: { warehouseId: input.warehouseId },
          include: {
            item: { include: { category: true, unit: true } },
            location: true,
          },
        });
      }),

    getUsed: publicProcedure.query(async ({ ctx }) => {
      return (ctx.prisma as any).inv_warehouses.findMany({
        where: { stockCondition: 'used' },
        include: {
          inventory: {
            include: {
              item: { include: { category: true, unit: true } },
            },
          },
        },
      });
    }),

    getDamaged: publicProcedure.query(async ({ ctx }) => {
      return (ctx.prisma as any).inv_warehouses.findMany({
        where: { stockCondition: 'damaged' },
        include: {
          inventory: {
            include: {
              item: { include: { category: true, unit: true } },
            },
          },
        },
      });
    }),
  },

  // Supplier Quotations
  quotations: {
    create: publicProcedure
      .input(
        z.object({
          supplierId: z.string(),
          quotationDate: z.date().optional(),
          validityDate: z.date().optional(),
          currency: z.string().optional(),
          items: z.array(
            z.object({
              itemId: z.string(),
              quantity: z.number(),
              unitPrice: z.number(),
              notes: z.string().optional(),
            })
          ),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const totalAmount = input.items.reduce(
          (sum, item) => sum + item.quantity * item.unitPrice,
          0
        );

        return prisma.inv_supplier_quotations.create({
          data: {
            supplierId: input.supplierId,
            quotationDate: input.quotationDate || new Date(),
            validityDate: input.validityDate,
            totalAmount,
            currency: input.currency || 'YER',
            status: 'received',
          },
        });
      }),

    findAll: publicProcedure
      .input(
        z.object({
          page: z.number().optional(),
          limit: z.number().optional(),
          supplierId: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const { page = 1, limit = 50, supplierId, status } = input || {};
        const skip = (page - 1) * limit;

        const where: any = {};
        if (supplierId) where.supplierId = supplierId;
        if (status) where.status = status;

        const [quotations, total] = await Promise.all([
          (ctx.prisma as any).inv_supplier_quotations.findMany({
            where,
            include: { supplier: true },
            skip,
            take: limit,
            orderBy: { quotationDate: 'desc' },
          }),
          (ctx.prisma as any).inv_supplier_quotations.count({ where }),
        ]);

        return {
          quotations,
          pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_supplier_quotations.findUnique({
          where: { id: input.id },
          include: {
            supplier: true,
            purchaseOrders: true,
          },
        });
      }),

    compare: publicProcedure
      .input(
        z.object({
          quotationIds: z.array(z.string()),
        })
      )
      .query(async ({ input, ctx }) => {
        return (ctx.prisma as any).inv_supplier_quotations.findMany({
          where: {
            id: { in: input.quotationIds },
          },
          include: {
            supplier: true,
          },
          orderBy: { totalAmount: 'asc' },
        });
      }),
  },

  // ==================== Critical Features: Three-Way Matching ====================
  matching: {
    perform: publicProcedure
      .input(
        z.object({
          purchaseOrderId: z.string(),
          grnId: z.string(),
          supplierInvoiceId: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;

        // Get the three documents
        const po = await prisma.inv_purchase_orders.findUnique({
          where: { id: input.purchaseOrderId },
          include: { items: { include: { item: true } } },
        });
        if (!po) throw new Error('Purchase Order not found');

        const grn = await prisma.inv_goods_received_notes.findUnique({
          where: { id: input.grnId },
          include: { items: { include: { item: true } } },
        });
        if (!grn) throw new Error('GRN not found');

        const invoice = input.supplierInvoiceId
          ? await prisma.inv_purchase_invoices.findUnique({
              where: { id: input.supplierInvoiceId },
            })
          : null;

        // Create match record
        const match = await prisma.inv_purchase_matches.create({
          data: {
            purchaseOrderId: input.purchaseOrderId,
            grnId: input.grnId,
            supplierInvoiceId: input.supplierInvoiceId || null,
            matchedBy: ctx.user?.id,
            matchedAt: new Date(),
            matchStatus: 'pending',
          },
        });

        // Match items
        const matchItems = [];
        let totalQuantityVariance = 0;
        let totalPriceVariance = 0;
        let totalVariance = 0;

        for (const poItem of po.items) {
          const grnItem = grn.items.find((g: any) => g.itemId === poItem.itemId);
          if (!grnItem) continue;

          const quantityVariance = Number(grnItem.acceptedQuantity || 0) - Number(poItem.quantity);
          const priceVariance = invoice
            ? Number(invoice.totalAmount || 0) / Number(po.totalAmount || 1) - 1
            : 0;
          const totalVarianceItem = quantityVariance * Number(poItem.unitPrice || 0);

          totalQuantityVariance += Math.abs(quantityVariance);
          totalPriceVariance += Math.abs(priceVariance);
          totalVariance += Math.abs(totalVarianceItem);

          const matchItem = await prisma.inv_purchase_match_items.create({
            data: {
              matchId: match.id,
              itemId: poItem.itemId,
              itemCode: poItem.item?.code,
              itemName: poItem.item?.name,
              poQuantity: poItem.quantity,
              poUnitPrice: poItem.unitPrice,
              poTotal: Number(poItem.quantity) * Number(poItem.unitPrice || 0),
              grnQuantity: grnItem.acceptedQuantity,
              invoiceQuantity: invoice ? grnItem.acceptedQuantity : null,
              invoiceUnitPrice: invoice ? Number(invoice.totalAmount || 0) / Number(grnItem.acceptedQuantity || 1) : null,
              invoiceTotal: invoice ? Number(invoice.totalAmount || 0) : null,
              quantityVariance,
              priceVariance,
              totalVariance: totalVarianceItem,
              itemStatus: Math.abs(quantityVariance) < 0.01 && Math.abs(priceVariance) < 0.01 ? 'matched' : 'variance',
            },
          });
          matchItems.push(matchItem);
        }

        // Calculate overall match status
        const tolerance = await prisma.inv_matching_tolerances.findFirst({
          where: {
            OR: [{ supplierId: po.supplierId }, { supplierId: null }],
            isActive: true,
          },
          orderBy: { supplierId: 'desc' }, // Prefer supplier-specific tolerance
        });

        const tolerancePercent = tolerance?.totalToleranceAmount || 100;
        const isMatched = totalVariance <= tolerancePercent;

        await prisma.inv_purchase_matches.update({
          where: { id: match.id },
          data: {
            quantityVariance: totalQuantityVariance,
            priceVariance: totalPriceVariance,
            totalVariance,
            variancePercent: po.totalAmount ? (totalVariance / Number(po.totalAmount)) * 100 : 0,
            matchStatus: isMatched ? 'matched' : 'mismatch',
            tolerancePercent: tolerance?.totalToleranceAmount || 100,
          },
        });

        return prisma.inv_purchase_matches.findUnique({
          where: { id: match.id },
          include: { items: { include: { item: true } } },
        });
      }),

    findAll: publicProcedure
      .input(
        z
          .object({
            purchaseOrderId: z.string().optional(),
            status: z.string().optional(),
            page: z.number().optional(),
            limit: z.number().optional(),
          })
          .optional()
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const page = input?.page || 1;
        const limit = input?.limit || 50;
        const skip = (page - 1) * limit;

        const where: any = {};
        if (input?.purchaseOrderId) where.purchaseOrderId = input.purchaseOrderId;
        if (input?.status) where.matchStatus = input.status;

        const [data, total] = await Promise.all([
          prisma.inv_purchase_matches.findMany({
            where,
            include: {
              purchaseOrder: { include: { supplier: true } },
              grn: true,
              invoice: true,
              items: { include: { item: true } },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limit,
          }),
          prisma.inv_purchase_matches.count({ where }),
        ]);

        return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_purchase_matches.findUnique({
          where: { id: input.id },
          include: {
            purchaseOrder: { include: { supplier: true, items: { include: { item: true } } } },
            grn: { include: { items: { include: { item: true } } } },
            invoice: true,
            items: { include: { item: true } },
          },
        });
      }),

    approve: publicProcedure
      .input(
        z.object({
          id: z.string(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_purchase_matches.update({
          where: { id: input.id },
          data: {
            matchStatus: 'approved',
            approvedBy: ctx.user?.id,
            approvedAt: new Date(),
            approvalNotes: input.notes,
          },
        });
      }),

    reject: publicProcedure
      .input(
        z.object({
          id: z.string(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_purchase_matches.update({
          where: { id: input.id },
          data: {
            matchStatus: 'rejected',
            approvedBy: ctx.user?.id,
            approvedAt: new Date(),
            approvalNotes: input.notes,
          },
        });
      }),
  },

  // ==================== Critical Features: Supplier Enhancements ====================
  supplierContacts: {
    create: publicProcedure
      .input(
        z.object({
          supplierId: z.string(),
          name: z.string(),
          position: z.string().optional(),
          department: z.string().optional(),
          phone: z.string().optional(),
          mobile: z.string().optional(),
          email: z.string().optional(),
          whatsapp: z.string().optional(),
          isPrimary: z.boolean().optional(),
          preferredContactMethod: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_supplier_contacts.create({
          data: input,
        });
      }),

    findAll: publicProcedure
      .input(z.object({ supplierId: z.string() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_supplier_contacts.findMany({
          where: { supplierId: input.supplierId, isActive: true },
          orderBy: [{ isPrimary: 'desc' }, { name: 'asc' }],
        });
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          data: z.object({
            name: z.string().optional(),
            position: z.string().optional(),
            department: z.string().optional(),
            phone: z.string().optional(),
            mobile: z.string().optional(),
            email: z.string().optional(),
            whatsapp: z.string().optional(),
            isPrimary: z.boolean().optional(),
            preferredContactMethod: z.string().optional(),
            notes: z.string().optional(),
            isActive: z.boolean().optional(),
          }),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_supplier_contacts.update({
          where: { id: input.id },
          data: input.data,
        });
      }),

    remove: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_supplier_contacts.update({
          where: { id: input.id },
          data: { isActive: false },
        });
      }),
  },

  supplierBankAccounts: {
    create: publicProcedure
      .input(
        z.object({
          supplierId: z.string(),
          bankName: z.string(),
          bankBranch: z.string().optional(),
          accountName: z.string(),
          accountNumber: z.string(),
          iban: z.string().optional(),
          swiftCode: z.string().optional(),
          currency: z.string().optional(),
          isPrimary: z.boolean().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_supplier_bank_accounts.create({
          data: input,
        });
      }),

    findAll: publicProcedure
      .input(z.object({ supplierId: z.string() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_supplier_bank_accounts.findMany({
          where: { supplierId: input.supplierId, isActive: true },
          orderBy: [{ isPrimary: 'desc' }, { createdAt: 'desc' }],
        });
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          data: z.object({
            bankName: z.string().optional(),
            bankBranch: z.string().optional(),
            accountName: z.string().optional(),
            accountNumber: z.string().optional(),
            iban: z.string().optional(),
            swiftCode: z.string().optional(),
            currency: z.string().optional(),
            isPrimary: z.boolean().optional(),
            isActive: z.boolean().optional(),
          }),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_supplier_bank_accounts.update({
          where: { id: input.id },
          data: input.data,
        });
      }),

    remove: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_supplier_bank_accounts.update({
          where: { id: input.id },
          data: { isActive: false },
        });
      }),
  },

  supplierRatings: {
    create: publicProcedure
      .input(
        z.object({
          supplierId: z.string(),
          periodStart: z.date(),
          periodEnd: z.date(),
          qualityScore: z.number().min(0).max(5),
          deliveryScore: z.number().min(0).max(5),
          priceScore: z.number().min(0).max(5),
          serviceScore: z.number().min(0).max(5),
          communicationScore: z.number().min(0).max(5),
          totalOrders: z.number().optional(),
          onTimeDeliveries: z.number().optional(),
          qualityIssues: z.number().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const overallScore =
          (input.qualityScore +
            input.deliveryScore +
            input.priceScore +
            input.serviceScore +
            input.communicationScore) /
          5;

        return prisma.inv_supplier_ratings.create({
          data: {
            ...input,
            overallScore,
            evaluatedBy: ctx.user?.id,
          },
        });
      }),

    findAll: publicProcedure
      .input(z.object({ supplierId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const where: any = {};
        if (input?.supplierId) where.supplierId = input.supplierId;

        return prisma.inv_supplier_ratings.findMany({
          where,
          include: { supplier: true },
          orderBy: { periodStart: 'desc' },
        });
      }),
  },

  supplierIncidents: {
    create: publicProcedure
      .input(
        z.object({
          supplierId: z.string(),
          incidentType: z.string(),
          severity: z.string().optional(),
          relatedPoId: z.string().optional(),
          relatedGrnId: z.string().optional(),
          description: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_supplier_incidents.create({
          data: {
            ...input,
            reportedBy: ctx.user?.id || '',
            status: 'open',
          },
        });
      }),

    findAll: publicProcedure
      .input(
        z.object({
          supplierId: z.string().optional(),
          status: z.string().optional(),
        })
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const where: any = {};
        if (input?.supplierId) where.supplierId = input.supplierId;
        if (input?.status) where.status = input.status;

        return prisma.inv_supplier_incidents.findMany({
          where,
          include: { supplier: true },
          orderBy: { reportedAt: 'desc' },
        });
      }),

    resolve: publicProcedure
      .input(
        z.object({
          id: z.string(),
          resolution: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_supplier_incidents.update({
          where: { id: input.id },
          data: {
            resolution: input.resolution,
            status: 'resolved',
            resolvedBy: ctx.user?.id,
            resolvedAt: new Date(),
          },
        });
      }),
  },

  // ==================== Critical Features: Payment Vouchers ====================
  paymentVouchers: {
    create: publicProcedure
      .input(
        z.object({
          supplierId: z.string(),
          voucherDate: z.date().optional(),
          totalAmount: z.number(),
          currency: z.string().optional(),
          exchangeRate: z.number().optional(),
          paymentMethod: z.string(),
          bankAccountId: z.string().optional(),
          checkNumber: z.string().optional(),
          checkDate: z.date().optional(),
          transactionReference: z.string().optional(),
          dueDate: z.date().optional(),
          notes: z.string().optional(),
          items: z.array(
            z.object({
              invoiceId: z.string(),
              invoiceAmount: z.number(),
              paidAmount: z.number(),
              discountAmount: z.number().optional(),
              notes: z.string().optional(),
            })
          ),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;

        // Generate voucher number
        const year = new Date().getFullYear();
        const count = await prisma.inv_payment_vouchers.count({
          where: {
            voucherDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const voucherNumber = `PV-${year}-${String(count + 1).padStart(6, '0')}`;

        return prisma.$transaction(async (tx: any) => {
          const voucher = await tx.inv_payment_vouchers.create({
            data: {
              voucherNumber,
              voucherDate: input.voucherDate || new Date(),
              supplierId: input.supplierId,
              totalAmount: input.totalAmount,
              currency: input.currency || 'YER',
              exchangeRate: input.exchangeRate || 1,
              paymentMethod: input.paymentMethod,
              bankAccountId: input.bankAccountId,
              checkNumber: input.checkNumber,
              checkDate: input.checkDate,
              transactionReference: input.transactionReference,
              dueDate: input.dueDate,
              notes: input.notes,
              status: 'draft',
              preparedBy: ctx.user?.id || '',
            },
          });

          // Create voucher items
          for (const item of input.items) {
            await tx.inv_payment_voucher_items.create({
              data: {
                voucherId: voucher.id,
                invoiceId: item.invoiceId,
                invoiceAmount: item.invoiceAmount,
                paidAmount: item.paidAmount,
                discountAmount: item.discountAmount || 0,
                notes: item.notes,
              },
            });

            // Update invoice paid amount
            await tx.inv_purchase_invoices.update({
              where: { id: item.invoiceId },
              data: {
                paidAmount: { increment: item.paidAmount },
                status: item.paidAmount >= item.invoiceAmount ? 'paid' : 'partial',
              },
            });
          }

          return voucher;
        });
      }),

    findAll: publicProcedure
      .input(
        z
          .object({
            supplierId: z.string().optional(),
            status: z.string().optional(),
            page: z.number().optional(),
            limit: z.number().optional(),
          })
          .optional()
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const page = input?.page || 1;
        const limit = input?.limit || 50;
        const skip = (page - 1) * limit;

        const where: any = {};
        if (input?.supplierId) where.supplierId = input.supplierId;
        if (input?.status) where.status = input.status;

        const [data, total] = await Promise.all([
          prisma.inv_payment_vouchers.findMany({
            where,
            include: {
              supplier: true,
              bankAccount: true,
              items: { include: { invoice: true } },
            },
            orderBy: { voucherDate: 'desc' },
            skip,
            take: limit,
          }),
          prisma.inv_payment_vouchers.count({ where }),
        ]);

        return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_payment_vouchers.findUnique({
          where: { id: input.id },
          include: {
            supplier: true,
            bankAccount: true,
            items: { include: { invoice: true } },
          },
        });
      }),

    approve: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_payment_vouchers.update({
          where: { id: input.id },
          data: {
            status: 'approved',
            approvedBy: ctx.user?.id,
            approvedAt: new Date(),
          },
        });
      }),

    pay: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const voucher = await prisma.inv_payment_vouchers.findUnique({
          where: { id: input.id },
          include: {
            supplier: true,
            bankAccount: true,
            items: { include: { invoice: true } },
          },
        });

        if (!voucher) {
          throw new Error('Payment voucher not found');
        }

        if (voucher.status !== 'approved') {
          throw new Error('Payment voucher must be approved before payment');
        }

        // Get businessId
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        // Create accounting journal entry for payment
        // قيد عند دفع فاتورة المورد:
        // من حـ/ الموردين (210)
        //     إلى حـ/ البنك/الصندوق
        try {
          const supplierAccount = voucher.supplier?.accountId
            ? await prisma.coreAccount.findUnique({ where: { id: voucher.supplier.accountId } })
            : await findAccount(prisma, businessId, '210'); // Suppliers account

          // Determine payment account based on payment method
          let paymentAccount;
          if (voucher.paymentMethod === 'bank_transfer' && voucher.bankAccountId) {
            // Use bank account if available
            const bankAccount = await prisma.coreFinancialEntity.findUnique({
              where: { id: voucher.bankAccountId },
            });
            if (bankAccount?.accountId) {
              paymentAccount = await prisma.coreAccount.findUnique({
                where: { id: bankAccount.accountId },
              });
            }
          }
          
          // Fallback to cash or bank account
          if (!paymentAccount) {
            if (voucher.paymentMethod === 'cash') {
              paymentAccount = await findAccount(prisma, businessId, '101'); // Cash account
            } else {
              paymentAccount = await findAccount(prisma, businessId, '102'); // Bank account
            }
          }

          const totalAmount = Number(voucher.totalAmount || 0);

          if (supplierAccount && paymentAccount && totalAmount > 0) {
            const journalEntry = await createJournalEntry(prisma, {
              businessId,
              entryDate: voucher.voucherDate,
              description: `دفع فاتورة مورد - ${voucher.voucherNumber}`,
              referenceType: 'payment_voucher',
              referenceId: voucher.id,
              sourceSystem: 'inventory',
              lines: [
                {
                  accountId: supplierAccount.id,
                  debit: totalAmount,
                  credit: 0,
                  description: `دفع فاتورة مورد - ${voucher.voucherNumber}`,
                },
                {
                  accountId: paymentAccount.id,
                  debit: 0,
                  credit: totalAmount,
                  description: `دفع فاتورة مورد - ${voucher.voucherNumber}`,
                },
              ],
              createdBy: ctx.user?.id || '',
            });

            // Update voucher with journal entry ID
            return prisma.inv_payment_vouchers.update({
              where: { id: input.id },
              data: {
                status: 'paid',
                paidBy: ctx.user?.id,
                paidAt: new Date(),
                journalEntryId: journalEntry.id,
              },
            });
          }
        } catch (error) {
          // Log error but don't fail the operation
          console.error('Failed to create accounting entry for payment:', error);
        }

        return prisma.inv_payment_vouchers.update({
          where: { id: input.id },
          data: {
            status: 'paid',
            paidBy: ctx.user?.id,
            paidAt: new Date(),
          },
        });
      }),
  },

  // ==================== Critical Features: GRN Quality Checks ====================
  grnQualityChecks: {
    create: publicProcedure
      .input(
        z.object({
          grnId: z.string(),
          grnItemId: z.string(),
          checkType: z.string(),
          checkDescription: z.string(),
          result: z.string(),
          notes: z.string().optional(),
          attachments: z.any().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_grn_quality_checks.create({
          data: {
            ...input,
            checkedBy: ctx.user?.id || '',
          },
        });
      }),

    findAll: publicProcedure
      .input(z.object({ grnId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const where: any = {};
        if (input?.grnId) where.grnId = input.grnId;

        return prisma.inv_grn_quality_checks.findMany({
          where,
          include: {
            grn: true,
            grnItem: { include: { item: true } },
          },
          orderBy: { checkedAt: 'desc' },
        });
      }),
  },

  grnAttachments: {
    create: publicProcedure
      .input(
        z.object({
          grnId: z.string(),
          attachmentType: z.string(),
          fileName: z.string(),
          filePath: z.string(),
          fileSize: z.number().optional(),
          mimeType: z.string().optional(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_grn_attachments.create({
          data: {
            ...input,
            uploadedBy: ctx.user?.id || '',
          },
        });
      }),

    findAll: publicProcedure
      .input(z.object({ grnId: z.string() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_grn_attachments.findMany({
          where: { grnId: input.grnId },
          orderBy: { uploadedAt: 'desc' },
        });
      }),

    remove: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        return prisma.inv_grn_attachments.delete({
          where: { id: input.id },
        });
      }),
  },

  // ==================== Data Migration ====================
  migration: {
    migrateSupplierBalance: publicProcedure
      .input(
        z.object({
          supplierCode: z.string(),
          balanceDate: z.date(),
          openingBalance: z.number(),
          currency: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        
        // Find supplier
        const supplier = await prisma.inv_suppliers.findUnique({
          where: { code: input.supplierCode },
        });
        
        if (!supplier) {
          throw new Error(`Supplier not found: ${input.supplierCode}`);
        }

        // Call migration function
        const result = await prisma.$queryRaw`
          SELECT migrate_supplier_balances(
            ${input.supplierCode}::VARCHAR,
            ${input.balanceDate}::DATE,
            ${input.openingBalance}::DECIMAL,
            ${input.currency || 'YER'}::VARCHAR,
            ${input.notes || null}::TEXT
          ) as id
        `;

        return { id: result[0].id, supplierId: supplier.id };
      }),

    migrateInventoryBalance: publicProcedure
      .input(
        z.object({
          itemCode: z.string(),
          warehouseCode: z.string(),
          balanceDate: z.date(),
          openingQuantity: z.number(),
          openingUnitCost: z.number().optional(),
          locationCode: z.string().optional(),
          batchNumber: z.string().optional(),
          serialNumber: z.string().optional(),
          expiryDate: z.date().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        
        // Call migration function
        const result = await prisma.$queryRaw`
          SELECT migrate_inventory_balances(
            ${input.itemCode}::VARCHAR,
            ${input.warehouseCode}::VARCHAR,
            ${input.balanceDate}::DATE,
            ${input.openingQuantity}::DECIMAL,
            ${input.openingUnitCost || null}::DECIMAL,
            ${input.locationCode || null}::VARCHAR,
            ${input.batchNumber || null}::VARCHAR,
            ${input.serialNumber || null}::VARCHAR,
            ${input.expiryDate || null}::DATE,
            ${input.notes || null}::TEXT
          ) as id
        `;

        return { id: result[0].id };
      }),

    getSupplierBalances: publicProcedure
      .input(
        z.object({
          supplierId: z.string().optional(),
          balanceDate: z.date().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const where: any = {};
        
        if (input?.supplierId) where.supplierId = input.supplierId;
        if (input?.balanceDate) where.balanceDate = input.balanceDate;

        return prisma.$queryRaw`
          SELECT * FROM v_supplier_opening_balances_summary
          WHERE (${input?.supplierId || null}::UUID IS NULL OR supplier_id = ${input?.supplierId || null}::UUID)
          AND (${input?.balanceDate || null}::DATE IS NULL OR balance_date = ${input?.balanceDate || null}::DATE)
          ORDER BY balance_date DESC, supplier_code
        `;
      }),

    getInventoryBalances: publicProcedure
      .input(
        z.object({
          itemId: z.string().optional(),
          warehouseId: z.string().optional(),
          balanceDate: z.date().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        
        return prisma.$queryRaw`
          SELECT * FROM v_inventory_opening_balances_summary
          WHERE (${input?.itemId || null}::UUID IS NULL OR item_id = ${input?.itemId || null}::UUID)
          AND (${input?.warehouseId || null}::UUID IS NULL OR warehouse_id = ${input?.warehouseId || null}::UUID)
          AND (${input?.balanceDate || null}::DATE IS NULL OR balance_date = ${input?.balanceDate || null}::DATE)
          ORDER BY balance_date DESC, item_code, warehouse_code
        `;
      }),
  },
});


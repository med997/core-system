import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';

// Helper function to create accounting journal entries (reused from inventory)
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

  const totalDebit = data.lines.reduce((sum, line) => sum + line.debit, 0);
  const totalCredit = data.lines.reduce((sum, line) => sum + line.credit, 0);

  if (Math.abs(totalDebit - totalCredit) > 0.01) {
    throw new Error('Journal entry is not balanced');
  }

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

async function findAccount(
  prisma: any,
  businessId: string,
  accountCodeOrSystemName: string
) {
  const accountBySystem = await prisma.coreAccount.findFirst({
    where: {
      businessId,
      systemAccount: accountCodeOrSystemName,
      isActive: true,
    },
  });
  if (accountBySystem) return accountBySystem;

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

async function getBusinessId(prisma: any, userId?: string): Promise<string> {
  if (userId) {
    const user = await prisma.coreUser.findUnique({
      where: { id: userId },
      include: { business: true },
    });
    if (user?.businessId) return user.businessId;
  }

  const business = await prisma.coreBusiness.findFirst({
    orderBy: { createdAt: 'asc' },
  });
  if (business) return business.id;

  throw new Error('No business found');
}

// ==================== Schemas ====================

// Asset Schema
const assetSchema = z.object({
  businessId: z.string().optional(),
  stationId: z.string().nullable().optional(),
  assetCode: z.string(),
  name: z.string(),
  purchaseCost: z.coerce.number().nullable().optional(),
  description: z.string().nullable().optional(),
  serialNumber: z.string().nullable().optional(),
  manufacturer: z.string().nullable().optional(),
  model: z.string().nullable().optional(),
  purchaseDate: z.coerce.date().nullable().optional(),
  status: z.enum(['active', 'under_maintenance', 'disposed', 'sold']).optional(),
});

// Maintenance Request Schema
const maintenanceRequestSchema = z.object({
  stationId: z.string().optional(),
  assetId: z.string().optional(),
  requestNumber: z.string().optional(), // Auto-generated if not provided
  title: z.string(),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  requestType: z.enum(['breakdown', 'malfunction', 'damage', 'other']).optional(),
  reportedBy: z.string().optional(),
  location: z.string().optional(),
});

// Work Order Schema
const workOrderSchema = z.object({
  businessId: z.string().optional(),
  stationId: z.string().optional(),
  requestId: z.string().optional(),
  assetId: z.string().optional(),
  technicianId: z.string().optional(),
  contractorId: z.string().optional(),
  workOrderNumber: z.string().optional(), // Auto-generated
  orderType: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  instructions: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  status: z.enum(['draft', 'approved', 'assigned', 'in_progress', 'completed', 'closed']).optional(),
  scheduledStart: z.date().optional(),
  scheduledEnd: z.date().optional(),
  actualStart: z.date().optional(),
  actualEnd: z.date().optional(),
  estimatedCost: z.number().optional(),
  actualCost: z.number().optional(),
  estimatedHours: z.number().optional(),
  actualHours: z.number().optional(),
  laborCost: z.number().optional(),
  materialsCost: z.number().optional(),
  totalCost: z.number().optional(),
  rootCause: z.string().optional(),
  actionTaken: z.string().optional(),
  conditionAfter: z.string().optional(),
});

// Technician Schema
const technicianSchema = z.object({
  businessId: z.string().optional(),
  name: z.string(),
  code: z.string(),
  phone: z.string().optional(),
  email: z.string().optional(),
  specializations: z.array(z.string()).optional(),
  skillsLevel: z.enum(['junior', 'mid', 'senior', 'expert']).optional(),
  hourlyRate: z.number().optional(),
  isAvailable: z.boolean().optional(),
});

// Contractor Schema
const contractorSchema = z.object({
  businessId: z.string().optional(),
  name: z.string(),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  taxNumber: z.string().optional(),
  status: z.enum(['active', 'inactive', 'blacklisted']).optional(),
});

// Spare Part Schema
const sparePartSchema = z.object({
  businessId: z.string().optional(),
  partCode: z.string(),
  name: z.string(),
  description: z.string().optional(),
  unit: z.string().optional(),
  minStock: z.number().optional(),
  maxStock: z.number().optional(),
  currentStock: z.number().optional(),
  unitCost: z.number().optional(),
  location: z.string().optional(),
  isCritical: z.boolean().optional(),
});

// ==================== Assets Router ====================

export const assetsRouter = router({
  // ========== Assets ==========
  
  assets: {
    // Find all assets
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          stationId: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const businessId = input?.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        return ctx.prisma.coreAsset.findMany({
          where: {
            businessId,
            ...(input?.stationId && { stationId: input.stationId }),
            ...(input?.status && { status: input.status }),
          },
          include: {
            business: true,
            station: true,
            maintenancerequests: true,
            workOrders: true,
          },
          orderBy: { id: 'desc' },
        });
      }),

    // Find one asset
    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const asset = await ctx.prisma.coreAsset.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
          include: {
            business: true,
            station: true,
            maintenancerequests: {
              include: {
                workOrders: true,
              },
            },
            workOrders: {
              include: {
                technician: true,
              },
            },
          },
        });

        if (!asset) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Asset not found',
          });
        }

        return asset;
      }),

    // Create asset
    create: publicProcedure
      .input(assetSchema)
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        const userId = ctx.user?.id || '';

        // Check if asset code already exists
        const existing = await ctx.prisma.coreAsset.findFirst({
          where: {
            businessId,
            assetCode: input.assetCode,
          },
        });

        if (existing) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Asset code already exists',
          });
        }

        const totalCost = input.purchaseCost || 0;

        const assetData: any = {
          businessId,
          assetCode: input.assetCode,
          name: input.name,
          status: input.status || 'active',
        };
        
        // Only include stationId if it's provided and not empty
        if (input.stationId && input.stationId.trim() !== '') {
          assetData.stationId = input.stationId;
        }
        
        // Only include purchaseDate if it's provided
        if (input.purchaseDate) {
          assetData.purchaseDate = input.purchaseDate;
        } else {
          // Set default purchase date if not provided
          assetData.purchaseDate = new Date();
        }
        
        // Optional fields
        if (input.manufacturer && input.manufacturer.trim() !== '') {
          assetData.manufacturer = input.manufacturer;
        }
        if (input.model && input.model.trim() !== '') {
          assetData.model = input.model;
        }
        if (input.serialNumber && input.serialNumber.trim() !== '') {
          assetData.serialNumber = input.serialNumber;
        }
        if (input.description && input.description.trim() !== '') {
          assetData.description = input.description;
        }
        if (totalCost > 0) {
          assetData.purchaseCost = parseFloat(totalCost.toString());
          assetData.totalCost = parseFloat(totalCost.toString());
        }

        const asset = await ctx.prisma.coreAsset.create({
          data: assetData,
        });

        // Create accounting entry for asset purchase if purchaseCost is provided
        if (totalCost > 0) {
          try {
            // Find fixed assets account (default: 1400 or system account 'fixed_assets')
            const fixedAssetsAccount = await findAccount(ctx.prisma, businessId, 'fixed_assets').catch(() => 
              findAccount(ctx.prisma, businessId, '1400').catch(() => null)
            );

            // Find cash/bank account (default: 1101 or system account 'cash')
            const cashAccount = await findAccount(ctx.prisma, businessId, 'cash').catch(() =>
              findAccount(ctx.prisma, businessId, '1101').catch(() => null)
            );

            if (fixedAssetsAccount && cashAccount) {
              await createJournalEntry(ctx.prisma, {
                businessId,
                ...(input.stationId && { stationId: input.stationId }),
                entryDate: input.purchaseDate || new Date(),
                description: `شراء أصل: ${input.name} (${input.assetCode})`,
                referenceType: 'asset_purchase',
                referenceId: asset.id,
                sourceSystem: 'assets',
                lines: [
                  {
                    accountId: fixedAssetsAccount.id,
                    debit: totalCost,
                    credit: 0,
                    description: `شراء أصل - ${input.assetCode}`,
                  },
                  {
                    accountId: cashAccount.id,
                    debit: 0,
                    credit: totalCost,
                    description: `دفع مقابل شراء أصل - ${input.assetCode}`,
                  },
                ],
                createdBy: userId,
              });
            }
          } catch (error) {
            // Log error but don't fail the operation
            console.error('Failed to create accounting entry for asset purchase:', error);
          }
        }

        return asset;
      }),

    // Update asset
    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          businessId: z.string().optional(),
        }).merge(assetSchema.partial())
      )
      .mutation(async ({ input, ctx }) => {
        try {
          const { id, businessId: inputBusinessId, ...data } = input;
          const businessId = inputBusinessId || await getBusinessId(ctx.prisma, ctx.user?.id);

          const asset = await ctx.prisma.coreAsset.findFirst({
            where: { 
              id,
              businessId,
            },
          });

          if (!asset) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Asset not found',
            });
          }

          const updateData: any = {};

          // Required fields
          if (data.assetCode !== undefined) {
            updateData.assetCode = data.assetCode;
          }
          if (data.name !== undefined) {
            updateData.name = data.name;
          }

          // Handle stationId - can be set to null to remove station assignment
          if (data.stationId !== undefined) {
            if (data.stationId && typeof data.stationId === 'string' && data.stationId.trim() !== '') {
              updateData.stationId = data.stationId;
            } else {
              updateData.stationId = null;
            }
          }

          // Handle purchaseDate - z.coerce.date() already converts it to Date
          if (data.purchaseDate !== undefined) {
            if (data.purchaseDate === null) {
              updateData.purchaseDate = null;
            } else {
              updateData.purchaseDate = data.purchaseDate;
            }
          }

          // Handle purchaseCost - already a number from schema
          if (data.purchaseCost !== undefined) {
            const cost = data.purchaseCost === null ? 0 : Number(data.purchaseCost);
            updateData.purchaseCost = cost > 0 ? cost : null;
            updateData.totalCost = cost > 0 ? cost : null;
          }

          // Optional string fields
          if (data.manufacturer !== undefined) {
            updateData.manufacturer = (data.manufacturer && typeof data.manufacturer === 'string' && data.manufacturer.trim() !== '') ? data.manufacturer : null;
          }
          if (data.model !== undefined) {
            updateData.model = (data.model && typeof data.model === 'string' && data.model.trim() !== '') ? data.model : null;
          }
          if (data.serialNumber !== undefined) {
            updateData.serialNumber = (data.serialNumber && typeof data.serialNumber === 'string' && data.serialNumber.trim() !== '') ? data.serialNumber : null;
          }
          if (data.description !== undefined) {
            updateData.description = (data.description && typeof data.description === 'string' && data.description.trim() !== '') ? data.description : null;
          }
          if (data.status !== undefined) {
            updateData.status = data.status;
          }

          return ctx.prisma.coreAsset.update({
            where: { id },
            data: updateData,
          });
        } catch (error: any) {
          console.error('Error updating asset:', error);
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: error.message || 'Failed to update asset',
          });
        }
      }),

    // Delete asset
    delete: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const asset = await ctx.prisma.coreAsset.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
          include: {
            maintenancerequests: true,
            workOrders: true,
          },
        });

        if (!asset) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Asset not found',
          });
        }

        if (asset.maintenancerequests.length > 0 || asset.workOrders.length > 0) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Cannot delete asset with associated maintenance requests or work orders',
          });
        }

        return ctx.prisma.coreAsset.delete({
          where: { id: input.id },
        });
      }),
  },

  // ========== Maintenance Requests ==========

  maintenanceRequests: {
    // Find all maintenance requests
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          stationId: z.string().optional(),
          assetId: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const businessId = input?.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        return ctx.prisma.coreMaintenanceRequest.findMany({
          where: {
            ...(businessId && { businessId }),
            ...(input?.stationId && { stationId: input.stationId }),
            ...(input?.assetId && { assetId: input.assetId }),
            ...(input?.status && { status: input.status }),
          },
          include: {
            business: true,
            station: true,
            asset: true,
            workOrders: {
              include: {
                technician: true,
              },
            },
          },
          orderBy: { id: 'desc' },
        });
      }),

    // Find one maintenance request
    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const request = await ctx.prisma.coreMaintenanceRequest.findFirst({
          where: { 
            id: input.id,
            ...(businessId && { businessId }),
          },
          include: {
            station: true,
            asset: true,
            workOrders: {
              include: {
                technician: true,
              },
            },
          },
        });

        if (!request) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Maintenance request not found',
          });
        }

        return request;
      }),

    // Create maintenance request
    create: publicProcedure
      .input(maintenanceRequestSchema)
      .mutation(async ({ input, ctx }) => {
        // Generate request number if not provided
        let requestNumber = input.requestNumber;
        if (!requestNumber) {
          const year = new Date().getFullYear();
          const count = await ctx.prisma.coreMaintenanceRequest.count({
            where: {
              requestNumber: {
                startsWith: `MR-${year}-`,
              },
            },
          });
          requestNumber = `MR-${year}-${String(count + 1).padStart(6, '0')}`;
        }

        return ctx.prisma.coreMaintenanceRequest.create({
          data: {
            stationId: input.stationId,
            assetId: input.assetId,
            requestNumber,
            title: input.title,
          },
        });
      }),

    // Update maintenance request
    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          businessId: z.string().optional(),
        }).merge(maintenanceRequestSchema.partial())
      )
      .mutation(async ({ input, ctx }) => {
        const { id, businessId: inputBusinessId, ...data } = input;
        const businessId = inputBusinessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        const request = await ctx.prisma.coreMaintenanceRequest.findFirst({
          where: { 
            id,
            ...(businessId && { businessId }),
          },
        });

        if (!request) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Maintenance request not found',
          });
        }

        return ctx.prisma.coreMaintenanceRequest.update({
          where: { id },
          data: {
            ...(data.title && { title: data.title }),
            ...(data.stationId !== undefined && { stationId: data.stationId }),
            ...(data.assetId !== undefined && { assetId: data.assetId }),
          },
        });
      }),

    // Delete maintenance request
    delete: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const request = await ctx.prisma.coreMaintenanceRequest.findFirst({
          where: { 
            id: input.id,
            ...(businessId && { businessId }),
          },
          include: {
            workOrders: true,
          },
        });

        if (!request) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Maintenance request not found',
          });
        }

        if (request.workOrders.length > 0) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Cannot delete maintenance request with associated work orders',
          });
        }

        return ctx.prisma.coreMaintenanceRequest.delete({
          where: { id: input.id },
        });
      }),
  },

  // ========== Work Orders ==========

  workOrders: {
    // Find all work orders
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          stationId: z.string().optional(),
          assetId: z.string().optional(),
          requestId: z.string().optional(),
          technicianId: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        try {
          const businessId = input?.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
          
          if (!businessId) {
            throw new TRPCError({
              code: 'BAD_REQUEST',
              message: 'Business ID is required',
            });
          }

          const where: any = {
            businessId,
          };
          
          if (input?.stationId) where.stationId = input.stationId;
          if (input?.assetId) where.assetId = input.assetId;
          if (input?.requestId) where.requestId = input.requestId;
          if (input?.technicianId) where.technicianId = input.technicianId;
          if (input?.status) where.status = input.status;

          return await ctx.prisma.coreWorkOrder.findMany({
            where,
            include: {
              business: true,
              station: true,
              request: true,
              asset: true,
              technician: true,
              contractor: true,
            },
            orderBy: { id: 'desc' },
          });
        } catch (error: any) {
          console.error('Error in workOrders.findAll:', error);
          console.error('Error stack:', error?.stack);
          console.error('Error name:', error?.name);
          console.error('Error code:', error?.code);
          if (error?.meta) {
            console.error('Prisma error meta:', JSON.stringify(error.meta, null, 2));
          }
          const errorMessage = error?.message || error?.toString() || 'Failed to fetch work orders';
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: `Work Orders Error: ${errorMessage}`,
            cause: error,
          });
        }
      }),

    // Find one work order
    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const workOrder = await ctx.prisma.coreWorkOrder.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
          include: {
            business: true,
            station: true,
            request: true,
            asset: true,
            technician: true,
            contractor: true,
          },
        });

        if (!workOrder) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Work order not found',
          });
        }

        return workOrder;
      }),

    // Create work order
    create: publicProcedure
      .input(workOrderSchema)
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        return ctx.prisma.coreWorkOrder.create({
          data: {
            businessId,
            stationId: input.stationId,
            requestId: input.requestId,
            assetId: input.assetId,
            technicianId: input.technicianId,
            contractorId: input.contractorId,
            orderType: input.orderType,
            title: input.title,
            description: input.description,
            instructions: input.instructions,
            priority: input.priority || 'medium',
            status: input.status || 'draft',
            scheduledStart: input.scheduledStart,
            scheduledEnd: input.scheduledEnd,
            estimatedCost: input.estimatedCost,
            estimatedHours: input.estimatedHours,
          },
        });
      }),

    // Update work order
    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          businessId: z.string().optional(),
        }).merge(workOrderSchema.partial())
      )
      .mutation(async ({ input, ctx }) => {
        const { id, businessId: inputBusinessId, ...data } = input;
        const userId = ctx.user?.id || '';
        const businessId = inputBusinessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        const workOrder = await ctx.prisma.coreWorkOrder.findFirst({
          where: { 
            id,
            businessId,
          },
          include: {
            asset: true,
            business: true,
          },
        });

        if (!workOrder) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Work order not found',
          });
        }

        const updateData: any = {};
        
        // Basic fields
        if (data.stationId !== undefined) updateData.stationId = data.stationId;
        if (data.requestId !== undefined) updateData.requestId = data.requestId;
        if (data.assetId !== undefined) updateData.assetId = data.assetId;
        if (data.technicianId !== undefined) updateData.technicianId = data.technicianId;
        if (data.contractorId !== undefined) updateData.contractorId = data.contractorId;
        if (data.status) updateData.status = data.status;
        if (data.title) updateData.title = data.title;
        if (data.description) updateData.description = data.description;
        if (data.instructions) updateData.instructions = data.instructions;
        if (data.priority) updateData.priority = data.priority;
        if (data.orderType) updateData.orderType = data.orderType;
        if (data.workOrderNumber) updateData.workOrderNumber = data.workOrderNumber;
        
        // Date fields
        if (data.scheduledStart) updateData.scheduledStart = data.scheduledStart;
        if (data.scheduledEnd) updateData.scheduledEnd = data.scheduledEnd;
        if (data.actualStart) updateData.actualStart = data.actualStart;
        if (data.actualEnd) updateData.actualEnd = data.actualEnd;
        
        // Cost fields
        if (data.estimatedCost !== undefined) updateData.estimatedCost = data.estimatedCost;
        if (data.actualCost !== undefined) updateData.actualCost = data.actualCost;
        if (data.estimatedHours !== undefined) updateData.estimatedHours = data.estimatedHours;
        if (data.actualHours !== undefined) updateData.actualHours = data.actualHours;
        if (data.laborCost !== undefined) updateData.laborCost = data.laborCost;
        if (data.materialsCost !== undefined) updateData.materialsCost = data.materialsCost;
        if (data.totalCost !== undefined) updateData.totalCost = data.totalCost;
        
        // Completion fields
        if (data.rootCause) updateData.rootCause = data.rootCause;
        if (data.actionTaken) updateData.actionTaken = data.actionTaken;
        if (data.conditionAfter) updateData.conditionAfter = data.conditionAfter;

        const updated = await ctx.prisma.coreWorkOrder.update({
          where: { id },
          data: updateData,
        });

        // Create accounting entry when work order is completed
        const totalCost = Number(updated.totalCost) || 0;
        if (data.status === 'completed' && workOrder.status !== 'completed' && totalCost > 0) {
          try {
            const businessId = workOrder.businessId;
            const laborCost = Number(updated.laborCost) || 0;
            const materialsCost = Number(updated.materialsCost) || 0;

            // Find maintenance expense account
            const maintenanceExpenseAccount = await findAccount(ctx.prisma, businessId, 'maintenance_expense').catch(() =>
              findAccount(ctx.prisma, businessId, '5300').catch(() => null)
            );

            // Find cash/bank account for labor
            const cashAccount = await findAccount(ctx.prisma, businessId, 'cash').catch(() =>
              findAccount(ctx.prisma, businessId, '1101').catch(() => null)
            );

            // Find inventory account for materials
            const inventoryAccount = await findAccount(ctx.prisma, businessId, 'inventory').catch(() =>
              findAccount(ctx.prisma, businessId, '1300').catch(() => null)
            );

            if (maintenanceExpenseAccount) {
              const lines: any[] = [];

              // Debit: Maintenance Expense
              lines.push({
                accountId: maintenanceExpenseAccount.id,
                debit: totalCost,
                credit: 0,
                description: `مصروف صيانة - أمر عمل ${updated.workOrderNumber || id}`,
              });

              // Credit: Cash (for labor)
              if (laborCost > 0 && cashAccount) {
                lines.push({
                  accountId: cashAccount.id,
                  debit: 0,
                  credit: laborCost,
                  description: `تكلفة العمالة - أمر عمل ${updated.workOrderNumber || id}`,
                });
              }

              // Credit: Inventory (for materials)
              if (materialsCost > 0 && inventoryAccount) {
                lines.push({
                  accountId: inventoryAccount.id,
                  debit: 0,
                  credit: materialsCost,
                  description: `قطع غيار مستخدمة - أمر عمل ${updated.workOrderNumber || id}`,
                });
              }

              // If only one credit account, use cash
              if (lines.length === 1 && cashAccount) {
                lines.push({
                  accountId: cashAccount.id,
                  debit: 0,
                  credit: totalCost,
                  description: `مصروف صيانة - أمر عمل ${updated.workOrderNumber || id}`,
                });
              }

              if (lines.length >= 2) {
                await createJournalEntry(ctx.prisma, {
                  businessId,
                  stationId: updated.stationId || undefined,
                  entryDate: updated.actualEnd || new Date(),
                  description: `مصروف صيانة - أمر عمل ${updated.workOrderNumber || id}`,
                  referenceType: 'maintenance_work_order',
                  referenceId: updated.id,
                  sourceSystem: 'assets',
                  lines,
                  createdBy: userId,
                });
              }
            }
          } catch (error) {
            console.error('Failed to create accounting entry for work order completion:', error);
          }
        }

        return updated;
      }),

    // Delete work order
    delete: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const workOrder = await ctx.prisma.coreWorkOrder.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
        });

        if (!workOrder) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Work order not found',
          });
        }

        return ctx.prisma.coreWorkOrder.delete({
          where: { id: input.id },
        });
      }),
  },

  // ========== Technicians ==========

  technicians: {
    // Find all technicians
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          isAvailable: z.boolean().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const businessId = input?.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        return ctx.prisma.coreTechnician.findMany({
          where: {
            businessId,
          },
          include: {
            business: true,
            workOrders: true,
          },
          orderBy: { name: 'asc' },
        });
      }),

    // Find one technician
    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const technician = await ctx.prisma.coreTechnician.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
          include: {
            business: true,
            workOrders: {
              include: {
                asset: true,
                request: true,
              },
            },
          },
        });

        if (!technician) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Technician not found',
          });
        }

        return technician;
      }),

    // Create technician
    create: publicProcedure
      .input(technicianSchema)
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        // Check if code already exists
        const existing = await ctx.prisma.coreTechnician.findFirst({
          where: {
            businessId,
            code: input.code,
          },
        });

        if (existing) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Technician code already exists',
          });
        }

        return ctx.prisma.coreTechnician.create({
          data: {
            businessId,
            name: input.name,
            code: input.code,
          },
        });
      }),

    // Update technician
    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          businessId: z.string().optional(),
        }).merge(technicianSchema.partial())
      )
      .mutation(async ({ input, ctx }) => {
        const { id, businessId: inputBusinessId, ...data } = input;
        const businessId = inputBusinessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        const technician = await ctx.prisma.coreTechnician.findFirst({
          where: { 
            id,
            businessId,
          },
        });

        if (!technician) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Technician not found',
          });
        }

        return ctx.prisma.coreTechnician.update({
          where: { id },
          data: {
            ...(data.name && { name: data.name }),
            ...(data.code && { code: data.code }),
          },
        });
      }),

    // Delete technician
    delete: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const technician = await ctx.prisma.coreTechnician.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
          include: {
            workOrders: true,
          },
        });

        if (!technician) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Technician not found',
          });
        }

        if (technician.workOrders.length > 0) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Cannot delete technician with associated work orders',
          });
        }

        return ctx.prisma.coreTechnician.delete({
          where: { id: input.id },
        });
      }),
  },

  // ========== Contractors ==========

  contractors: {
    // Find all contractors
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const businessId = input?.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        return ctx.prisma.coreContractor.findMany({
          where: {
            businessId,
          },
          include: {
            business: true,
          },
          orderBy: { name: 'asc' },
        });
      }),

    // Find one contractor
    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const contractor = await ctx.prisma.coreContractor.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
          include: {
            business: true,
          },
        });

        if (!contractor) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Contractor not found',
          });
        }

        return contractor;
      }),

    // Create contractor
    create: publicProcedure
      .input(contractorSchema)
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        return ctx.prisma.coreContractor.create({
          data: {
            businessId,
            name: input.name,
          },
        });
      }),

    // Update contractor
    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          businessId: z.string().optional(),
        }).merge(contractorSchema.partial())
      )
      .mutation(async ({ input, ctx }) => {
        const { id, businessId: inputBusinessId, ...data } = input;
        const businessId = inputBusinessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        const contractor = await ctx.prisma.coreContractor.findFirst({
          where: { 
            id,
            businessId,
          },
        });

        if (!contractor) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Contractor not found',
          });
        }

        return ctx.prisma.coreContractor.update({
          where: { id },
          data: {
            ...(data.name && { name: data.name }),
          },
        });
      }),

    // Delete contractor
    delete: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const contractor = await ctx.prisma.coreContractor.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
        });

        if (!contractor) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Contractor not found',
          });
        }

        return ctx.prisma.coreContractor.delete({
          where: { id: input.id },
        });
      }),
  },

  // ========== Spare Parts ==========

  spareParts: {
    // Find all spare parts
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          isCritical: z.boolean().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const businessId = input?.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        return ctx.prisma.coreSparePart.findMany({
          where: {
            businessId,
          },
          include: {
            business: true,
          },
          orderBy: { name: 'asc' },
        });
      }),

    // Find one spare part
    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const sparePart = await ctx.prisma.coreSparePart.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
          include: {
            business: true,
          },
        });

        if (!sparePart) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Spare part not found',
          });
        }

        return sparePart;
      }),

    // Create spare part
    create: publicProcedure
      .input(sparePartSchema)
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        // Check if part code already exists
        const existing = await ctx.prisma.coreSparePart.findFirst({
          where: {
            businessId,
            partCode: input.partCode,
          },
        });

        if (existing) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Spare part code already exists',
          });
        }

        return ctx.prisma.coreSparePart.create({
          data: {
            businessId,
            partCode: input.partCode,
            name: input.name,
            description: input.description,
            unit: input.unit,
            minStock: input.minStock,
            maxStock: input.maxStock,
            currentStock: input.currentStock,
            unitCost: input.unitCost,
            location: input.location,
            isCritical: input.isCritical,
          },
        });
      }),

    // Update spare part
    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          businessId: z.string().optional(),
        }).merge(sparePartSchema.partial())
      )
      .mutation(async ({ input, ctx }) => {
        const { id, businessId: inputBusinessId, ...data } = input;
        const businessId = inputBusinessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        const sparePart = await ctx.prisma.coreSparePart.findFirst({
          where: { 
            id,
            businessId,
          },
        });

        if (!sparePart) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Spare part not found',
          });
        }

        return ctx.prisma.coreSparePart.update({
          where: { id },
          data: {
            ...(data.partCode && { partCode: data.partCode }),
            ...(data.name && { name: data.name }),
            ...(data.description !== undefined && { description: data.description }),
            ...(data.unit !== undefined && { unit: data.unit }),
            ...(data.minStock !== undefined && { minStock: data.minStock }),
            ...(data.maxStock !== undefined && { maxStock: data.maxStock }),
            ...(data.currentStock !== undefined && { currentStock: data.currentStock }),
            ...(data.unitCost !== undefined && { unitCost: data.unitCost }),
            ...(data.location !== undefined && { location: data.location }),
            ...(data.isCritical !== undefined && { isCritical: data.isCritical }),
          },
        });
      }),

    // Delete spare part
    delete: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const sparePart = await ctx.prisma.coreSparePart.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
        });

        if (!sparePart) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Spare part not found',
          });
        }

        return ctx.prisma.coreSparePart.delete({
          where: { id: input.id },
        });
      }),
  },

  // ========== Depreciation ==========

  depreciation: {
    // Calculate depreciation for an asset
    calculate: publicProcedure
      .input(
        z.object({
          assetId: z.string(),
          period: z.string().optional(), // Format: YYYY-MM
          businessId: z.string().optional(),
        })
      )
      .query(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const asset = await ctx.prisma.coreAsset.findFirst({
          where: { 
            id: input.assetId,
            businessId,
          },
        });

        if (!asset) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Asset not found',
          });
        }

        if (!asset.purchaseCost || !asset.usefulLifeMonths) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Asset must have purchase cost and useful life to calculate depreciation',
          });
        }

        const totalCost = Number(asset.purchaseCost) + (Number(asset.installationCost) || 0);
        const salvageValue = Number(asset.salvageValue) || 0;
        const usefulLifeMonths = asset.usefulLifeMonths;
        const depreciationMethod = asset.depreciationMethod || 'straight_line';

        let monthlyDepreciation = 0;
        let accumulatedDepreciation = Number(asset.accumulatedDepreciation) || 0;
        let currentValue = totalCost - accumulatedDepreciation;

        if (depreciationMethod === 'straight_line') {
          // Straight-line: (Cost - Salvage) / Useful Life
          monthlyDepreciation = (totalCost - salvageValue) / usefulLifeMonths;
        } else if (depreciationMethod === 'declining_balance') {
          // Declining balance: Current Value * Rate
          const annualRate = 2 / (usefulLifeMonths / 12); // Double declining balance
          monthlyDepreciation = currentValue * (annualRate / 12);
        }

        // Calculate for specific period if provided
        if (input.period) {
          const [year, month] = input.period.split('-').map(Number);
          const periodDate = new Date(year, month - 1, 1);
          
          // Check if depreciation already calculated for this period
          // TODO: Check depreciation history table when created
        }

        return {
          assetId: asset.id,
          assetCode: asset.assetCode,
          totalCost,
          salvageValue,
          usefulLifeMonths,
          depreciationMethod,
          monthlyDepreciation: Math.round(monthlyDepreciation * 100) / 100,
          accumulatedDepreciation: Math.round(accumulatedDepreciation * 100) / 100,
          currentValue: Math.round(currentValue * 100) / 100,
          bookValue: Math.round((totalCost - accumulatedDepreciation) * 100) / 100,
        };
      }),

    // Run monthly depreciation for all assets
    runMonthly: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          period: z.string().optional(), // Format: YYYY-MM, defaults to current month
        })
      )
      .mutation(async ({ input, ctx }) => {
        const businessId = input?.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        const userId = ctx.user?.id || '';

        const period = input?.period || 
          `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
        const [year, month] = period.split('-').map(Number);
        const periodDate = new Date(year, month - 1, 1);
        const periodEnd = new Date(year, month, 0);

        // Get all active assets with depreciation info
        const assets = await ctx.prisma.coreAsset.findMany({
          where: {
            businessId,
            status: 'active',
            purchaseCost: { not: null },
            usefulLifeMonths: { not: null },
          },
        });

        const results = [];
        let totalDepreciation = 0;

        for (const asset of assets) {
          const totalCost = Number(asset.purchaseCost) + (Number(asset.installationCost) || 0);
          const salvageValue = Number(asset.salvageValue) || 0;
          const usefulLifeMonths = asset.usefulLifeMonths!;
          const depreciationMethod = asset.depreciationMethod || 'straight_line';
          const accumulatedDepreciation = Number(asset.accumulatedDepreciation) || 0;
          const currentValue = totalCost - accumulatedDepreciation;

          if (currentValue <= salvageValue) {
            continue; // Already fully depreciated
          }

          let monthlyDepreciation = 0;
          if (depreciationMethod === 'straight_line') {
            monthlyDepreciation = (totalCost - salvageValue) / usefulLifeMonths;
          } else if (depreciationMethod === 'declining_balance') {
            const annualRate = 2 / (usefulLifeMonths / 12);
            monthlyDepreciation = Math.min(
              currentValue * (annualRate / 12),
              currentValue - salvageValue
            );
          }

          monthlyDepreciation = Math.round(monthlyDepreciation * 100) / 100;
          const newAccumulated = accumulatedDepreciation + monthlyDepreciation;
          const newBookValue = totalCost - newAccumulated;

          // Update asset
          await ctx.prisma.coreAsset.update({
            where: { id: asset.id },
            data: {
              accumulatedDepreciation: newAccumulated,
              currentValue: newBookValue,
              monthlyDepreciation,
            },
          });

          // Create accounting entry for depreciation
          try {
            const depreciationExpenseAccount = await findAccount(ctx.prisma, businessId, 'depreciation_expense').catch(() =>
              findAccount(ctx.prisma, businessId, '5600').catch(() => null)
            );
            const accumulatedDepAccount = await findAccount(ctx.prisma, businessId, 'accumulated_depreciation').catch(() =>
              findAccount(ctx.prisma, businessId, '1490').catch(() => null)
            );

            if (depreciationExpenseAccount && accumulatedDepAccount) {
              await createJournalEntry(ctx.prisma, {
                businessId,
                stationId: asset.stationId || undefined,
                entryDate: periodEnd,
                description: `إهلاك أصل - ${asset.assetCode} - ${period}`,
                referenceType: 'asset_depreciation',
                referenceId: asset.id,
                sourceSystem: 'assets',
                lines: [
                  {
                    accountId: depreciationExpenseAccount.id,
                    debit: monthlyDepreciation,
                    credit: 0,
                    description: `إهلاك - ${asset.assetCode}`,
                  },
                  {
                    accountId: accumulatedDepAccount.id,
                    debit: 0,
                    credit: monthlyDepreciation,
                    description: `مجمع إهلاك - ${asset.assetCode}`,
                  },
                ],
                createdBy: userId,
              });
            }
          } catch (error) {
            console.error(`Failed to create accounting entry for asset ${asset.assetCode}:`, error);
          }

          totalDepreciation += monthlyDepreciation;
          results.push({
            assetId: asset.id,
            assetCode: asset.assetCode,
            monthlyDepreciation,
            accumulatedDepreciation: newAccumulated,
            bookValue: newBookValue,
          });
        }

        return {
          period,
          totalAssets: assets.length,
          processedAssets: results.length,
          totalDepreciation: Math.round(totalDepreciation * 100) / 100,
          results,
        };
      }),

    // Get depreciation history for an asset
    getHistory: publicProcedure
      .input(z.object({ assetId: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        // TODO: When depreciation history table is created, query it
        // For now, return calculated values
        const asset = await ctx.prisma.coreAsset.findFirst({
          where: { 
            id: input.assetId,
            businessId,
          },
        });

        if (!asset) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Asset not found',
          });
        }

        return {
          assetId: asset.id,
          assetCode: asset.assetCode,
          accumulatedDepreciation: Number(asset.accumulatedDepreciation) || 0,
          monthlyDepreciation: Number(asset.monthlyDepreciation) || 0,
          currentValue: Number(asset.currentValue) || 0,
          // TODO: Add history records when table is created
          history: [],
        };
      }),
  },

  // ========== Maintenance Plans ==========

  maintenancePlans: {
    // Find all maintenance plans
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          isActive: z.boolean().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const businessId = input?.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        return ctx.prisma.coreMaintenancePlan.findMany({
          where: {
            businessId,
          },
          include: {
            business: true,
          },
          orderBy: { name: 'asc' },
        });
      }),

    // Find one maintenance plan
    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const plan = await ctx.prisma.coreMaintenancePlan.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
          include: {
            business: true,
          },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Maintenance plan not found',
          });
        }

        return plan;
      }),

    // Create maintenance plan
    create: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          name: z.string(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        return ctx.prisma.coreMaintenancePlan.create({
          data: {
            businessId,
            name: input.name,
          },
        });
      }),

    // Update maintenance plan
    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          businessId: z.string().optional(),
          name: z.string().optional(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, businessId: inputBusinessId, ...data } = input;
        const businessId = inputBusinessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        const plan = await ctx.prisma.coreMaintenancePlan.findFirst({
          where: { 
            id,
            businessId,
          },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Maintenance plan not found',
          });
        }

        return ctx.prisma.coreMaintenancePlan.update({
          where: { id },
          data: {
            ...(data.name && { name: data.name }),
          },
        });
      }),

    // Delete maintenance plan
    delete: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const plan = await ctx.prisma.coreMaintenancePlan.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Maintenance plan not found',
          });
        }

        return ctx.prisma.coreMaintenancePlan.delete({
          where: { id: input.id },
        });
      }),
  },

  // ========== Distribution Boxes ==========
  distributionBoxes: {
    // Find all distribution boxes
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          stationId: z.string().optional(),
          boxType: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const businessId = input?.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        return ctx.prisma.coreDistributionBox.findMany({
          where: {
            ...(businessId && { businessId }),
            ...(input?.stationId && { stationId: input.stationId }),
            ...(input?.boxType && { boxType: input.boxType }),
            ...(input?.status && { status: input.status }),
          },
          include: {
            station: true,
          },
          orderBy: { id: 'desc' },
        });
      }),

    // Find one distribution box
    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const box = await ctx.prisma.coreDistributionBox.findFirst({
          where: { 
            id: input.id,
            ...(businessId && { businessId }),
          },
          include: {
            station: true,
          },
        });

        if (!box) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Distribution box not found',
          });
        }

        return box;
      }),

    // Create distribution box
    create: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          stationId: z.string(),
          boxCode: z.string(),
          boxName: z.string().optional(),
          boxType: z.string(), // 'traditional', 'fiber', 'smart'
          latitude: z.number().nullable().optional(),
          longitude: z.number().nullable().optional(),
          address: z.string().optional(),
          maxConnections: z.number().optional().default(20),
          currentConnections: z.number().optional().default(0),
          status: z.string().optional().default('active'),
          installationDate: z.date().optional(),
          installationCost: z.number().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        // Check if box code already exists
        const existing = await ctx.prisma.coreDistributionBox.findFirst({
          where: {
            ...(businessId && { businessId }),
            boxCode: input.boxCode,
          },
        });

        if (existing) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Distribution box code already exists',
          });
        }

        return ctx.prisma.coreDistributionBox.create({
          data: {
            ...(businessId && { businessId }),
            stationId: input.stationId,
            boxCode: input.boxCode,
            boxName: input.boxName,
            boxType: input.boxType,
            latitude: input.latitude,
            longitude: input.longitude,
            address: input.address,
            maxConnections: input.maxConnections || 20,
            currentConnections: input.currentConnections || 0,
            status: input.status || 'active',
            installationDate: input.installationDate,
            installationCost: input.installationCost,
            notes: input.notes,
          },
        });
      }),

    // Update distribution box
    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          businessId: z.string().optional(),
          stationId: z.string().optional(),
          boxName: z.string().optional(),
          boxType: z.string().optional(),
          latitude: z.number().nullable().optional(),
          longitude: z.number().nullable().optional(),
          address: z.string().optional(),
          maxConnections: z.number().optional(),
          currentConnections: z.number().optional(),
          status: z.string().optional(),
          installationDate: z.date().optional(),
          decommissionDate: z.date().optional(),
          installationCost: z.number().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, businessId: inputBusinessId, ...data } = input;
        const businessId = inputBusinessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        const box = await ctx.prisma.coreDistributionBox.findFirst({
          where: { 
            id,
            ...(businessId && { businessId }),
          },
        });

        if (!box) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Distribution box not found',
          });
        }

        return ctx.prisma.coreDistributionBox.update({
          where: { id },
          data,
        });
      }),

    // Delete distribution box
    delete: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const box = await ctx.prisma.coreDistributionBox.findFirst({
          where: { 
            id: input.id,
            ...(businessId && { businessId }),
          },
        });

        if (!box) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Distribution box not found',
          });
        }

        // Check if box is used in migration plans
        const plansAsOld = await ctx.prisma.coreMigrationPlan.count({
          where: { 
            oldBoxId: input.id,
            businessId,
          },
        });
        const plansAsNew = await ctx.prisma.coreMigrationPlan.count({
          where: { 
            newBoxId: input.id,
            businessId,
          },
        });

        if (plansAsOld > 0 || plansAsNew > 0) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Cannot delete distribution box with associated migration plans',
          });
        }

        return ctx.prisma.coreDistributionBox.delete({
          where: { id: input.id },
        });
      }),

    // Get customers linked to distribution box
    getCustomers: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        // This would require a relation between customers and distribution boxes
        // For now, we'll return empty array - this can be implemented when customer schema is updated
        return [];
      }),

    // Calculate wire savings
    calculateWireSavings: publicProcedure
      .input(
        z.object({
          oldBoxId: z.string(),
          newBoxId: z.string(),
          customerIds: z.array(z.string()),
        })
      )
      .query(async ({ input, ctx }) => {
        // Calculate distance-based wire savings
        const oldBox = await ctx.prisma.coreDistributionBox.findUnique({
          where: { id: input.oldBoxId },
          select: {
            id: true,
            latitude: true,
            longitude: true,
          },
        });

        const newBox = await ctx.prisma.coreDistributionBox.findUnique({
          where: { id: input.newBoxId },
          select: {
            id: true,
            latitude: true,
            longitude: true,
          },
        });

        if (!oldBox || !newBox) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Distribution box not found',
          });
        }

        // Get customers
        const customers = await ctx.prisma.coreCustomer.findMany({
          where: {
            id: { in: input.customerIds },
          },
        });

        let totalOldWire = 0;
        let totalNewWire = 0;

        for (const customer of customers) {
          if (customer.latitude && customer.longitude && oldBox.latitude && oldBox.longitude) {
            // Calculate distance (simplified - using Euclidean distance)
            const oldDistance = Math.sqrt(
              Math.pow(Number(customer.latitude) - Number(oldBox.latitude), 2) +
              Math.pow(Number(customer.longitude) - Number(oldBox.longitude), 2)
            ) * 111; // Convert to km (approximate)
            totalOldWire += oldDistance * 1000; // Convert to meters
          }

          if (customer.latitude && customer.longitude && newBox.latitude && newBox.longitude) {
            const newDistance = Math.sqrt(
              Math.pow(Number(customer.latitude) - Number(newBox.latitude), 2) +
              Math.pow(Number(customer.longitude) - Number(newBox.longitude), 2)
            ) * 111;
            totalNewWire += newDistance * 1000;
          }
        }

        const wireSaved = totalOldWire - totalNewWire;

        return {
          totalOldWire: Math.round(totalOldWire),
          totalNewWire: Math.round(totalNewWire),
          wireSaved: Math.round(wireSaved),
          customersCount: customers.length,
        };
      }),
  },

  // ========== Migration Plans ==========
  migrationPlans: {
    // Find all migration plans
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          stationId: z.string().optional(),
          status: z.string().optional(),
        }).optional()
      )
      .query(async ({ input, ctx }) => {
        const businessId = input?.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        return ctx.prisma.coreMigrationPlan.findMany({
          where: {
            businessId,
            ...(input?.stationId && { stationId: input.stationId }),
            ...(input?.status && { status: input.status }),
          },
          include: {
            business: true,
            station: true,
            newBox: {
              select: {
                id: true,
                boxCode: true,
                boxName: true,
                latitude: true,
                longitude: true,
              },
            },
            oldBox: {
              select: {
                id: true,
                boxCode: true,
                boxName: true,
                latitude: true,
                longitude: true,
              },
            },
            creator: true,
            approver: true,
            items: {
              include: {
                customer: {
                  select: {
                    id: true,
                    name: true,
                    latitude: true,
                    longitude: true,
                  },
                },
                box: true,
              },
            },
          },
          orderBy: { id: 'desc' },
        });
      }),

    // Find one migration plan
    findOne: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const plan = await ctx.prisma.coreMigrationPlan.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
          include: {
            business: true,
            station: true,
            newBox: {
              select: {
                id: true,
                boxCode: true,
                boxName: true,
                latitude: true,
                longitude: true,
              },
            },
            oldBox: {
              select: {
                id: true,
                boxCode: true,
                boxName: true,
                latitude: true,
                longitude: true,
              },
            },
            creator: true,
            approver: true,
            items: {
              include: {
                customer: {
                  select: {
                    id: true,
                    name: true,
                    latitude: true,
                    longitude: true,
                  },
                },
                box: true,
              },
            },
          },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Migration plan not found',
          });
        }

        return plan;
      }),

    // Create migration plan
    create: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          stationId: z.string().optional(),
          planCode: z.string(),
          planName: z.string().optional(),
          description: z.string().optional(),
          newBoxId: z.string().optional(),
          oldBoxId: z.string().optional(),
          costPolicy: z.string(), // 'free', 'meter_only', 'full_cost', 'partial'
          costPercentage: z.number().optional().default(100),
          plannedStartDate: z.date().optional(),
          plannedEndDate: z.date().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        const userId = ctx.user?.id;

        // Check if plan code already exists
        const existing = await ctx.prisma.coreMigrationPlan.findFirst({
          where: {
            businessId,
            planCode: input.planCode,
          },
        });

        if (existing) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Migration plan code already exists',
          });
        }

        return ctx.prisma.coreMigrationPlan.create({
          data: {
            businessId,
            stationId: input.stationId,
            planCode: input.planCode,
            planName: input.planName,
            description: input.description,
            newBoxId: input.newBoxId,
            oldBoxId: input.oldBoxId,
            costPolicy: input.costPolicy,
            costPercentage: input.costPercentage || 100,
            plannedStartDate: input.plannedStartDate,
            plannedEndDate: input.plannedEndDate,
            createdBy: userId,
            status: 'draft',
          },
        });
      }),

    // Update migration plan
    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          businessId: z.string().optional(),
          planName: z.string().optional(),
          description: z.string().optional(),
          newBoxId: z.string().optional(),
          oldBoxId: z.string().optional(),
          costPolicy: z.string().optional(),
          costPercentage: z.number().optional(),
          plannedStartDate: z.date().optional(),
          plannedEndDate: z.date().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, businessId: inputBusinessId, ...data } = input;
        const businessId = inputBusinessId || await getBusinessId(ctx.prisma, ctx.user?.id);

        const plan = await ctx.prisma.coreMigrationPlan.findFirst({
          where: { 
            id,
            businessId,
          },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Migration plan not found',
          });
        }

        if (plan.status !== 'draft') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Cannot update migration plan that is not in draft status',
          });
        }

        return ctx.prisma.coreMigrationPlan.update({
          where: { id },
          data,
        });
      }),

    // Delete migration plan
    delete: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const plan = await ctx.prisma.coreMigrationPlan.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Migration plan not found',
          });
        }

        if (plan.status !== 'draft') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Cannot delete migration plan that is not in draft status',
          });
        }

        return ctx.prisma.coreMigrationPlan.delete({
          where: { id: input.id },
        });
      }),

    // Add customer to migration plan
    addCustomer: publicProcedure
      .input(
        z.object({
          planId: z.string(),
          customerId: z.string(),
          boxId: z.string().optional(),
          businessId: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const plan = await ctx.prisma.coreMigrationPlan.findFirst({
          where: { 
            id: input.planId,
            businessId,
          },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Migration plan not found',
          });
        }

        // Check if customer already exists in plan
        const existing = await ctx.prisma.coreMigrationPlanItem.findFirst({
          where: {
            planId: input.planId,
            customerId: input.customerId,
          },
        });

        if (existing) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Customer already exists in migration plan',
          });
        }

        return ctx.prisma.coreMigrationPlanItem.create({
          data: {
            planId: input.planId,
            customerId: input.customerId,
            boxId: input.boxId,
            status: 'pending',
          },
        });
      }),

    // Remove customer from migration plan
    removeCustomer: publicProcedure
      .input(
        z.object({
          planId: z.string(),
          customerId: z.string(),
          businessId: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        // Verify plan belongs to business
        const plan = await ctx.prisma.coreMigrationPlan.findFirst({
          where: { 
            id: input.planId,
            businessId,
          },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Migration plan not found',
          });
        }
        
        const item = await ctx.prisma.coreMigrationPlanItem.findFirst({
          where: {
            planId: input.planId,
            customerId: input.customerId,
          },
        });

        if (!item) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Customer not found in migration plan',
          });
        }

        return ctx.prisma.coreMigrationPlanItem.delete({
          where: { id: item.id },
        });
      }),

    // Calculate costs and savings
    calculate: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const plan = await ctx.prisma.coreMigrationPlan.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
          include: {
            items: {
              include: {
                customer: true,
              },
            },
            newBox: true,
            oldBox: true,
          },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Migration plan not found',
          });
        }

        if (!plan.newBox || !plan.oldBox) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Migration plan must have both old and new distribution boxes',
          });
        }

        let totalOldWire = 0;
        let totalNewWire = 0;
        let totalCost = 0;

        // Calculate wire lengths and costs for each customer
        for (const item of plan.items) {
          const customer = item.customer;
          
          if (customer.latitude && customer.longitude) {
            // Calculate old wire length
            if (plan.oldBox.latitude && plan.oldBox.longitude) {
              const oldDistance = Math.sqrt(
                Math.pow(Number(customer.latitude) - Number(plan.oldBox.latitude), 2) +
                Math.pow(Number(customer.longitude) - Number(plan.oldBox.longitude), 2)
              ) * 111 * 1000; // Convert to meters
              totalOldWire += oldDistance;
            }

            // Calculate new wire length
            if (plan.newBox.latitude && plan.newBox.longitude) {
              const newDistance = Math.sqrt(
                Math.pow(Number(customer.latitude) - Number(plan.newBox.latitude), 2) +
                Math.pow(Number(customer.longitude) - Number(plan.newBox.longitude), 2)
              ) * 111 * 1000;
              totalNewWire += newDistance;
            }
          }

          // Calculate costs (simplified - can be enhanced with actual pricing)
          const meterCost = 50000; // Example: 50,000 YER per meter
          const wireCostPerMeter = 1000; // Example: 1,000 YER per meter
          const installationCost = 20000; // Example: 20,000 YER per installation

          const oldWireLength = item.oldWireLength ? Number(item.oldWireLength) : 0;
          const newWireLength = item.newWireLength ? Number(item.newWireLength) : 0;
          const wireSaved = oldWireLength - newWireLength;

          const itemMeterCost = plan.costPolicy === 'free' ? 0 : 
                               plan.costPolicy === 'meter_only' ? meterCost : 
                               plan.costPolicy === 'full_cost' ? meterCost : 
                                meterCost * Number(plan.costPercentage || 100) / 100;

          const itemWireCost = plan.costPolicy === 'free' ? 0 : 
                              plan.costPolicy === 'meter_only' ? 0 : 
                              plan.costPolicy === 'full_cost' ? newWireLength * wireCostPerMeter : 
                              newWireLength * wireCostPerMeter * Number(plan.costPercentage || 100) / 100;

          const itemInstallationCost = plan.costPolicy === 'free' ? 0 : 
                                      plan.costPolicy === 'meter_only' ? 0 : 
                                      plan.costPolicy === 'full_cost' ? installationCost : 
                                      installationCost * Number(plan.costPercentage || 100) / 100;

          const itemTotalCost = itemMeterCost + itemWireCost + itemInstallationCost;
          const customerShare = itemTotalCost;

          // Update item
          await ctx.prisma.coreMigrationPlanItem.update({
            where: { id: item.id },
            data: {
              oldWireLength: oldWireLength || undefined,
              newWireLength: newWireLength || undefined,
              wireSaved: wireSaved || undefined,
              meterCost: itemMeterCost,
              wireCost: itemWireCost,
              installationCost: itemInstallationCost,
              totalCost: itemTotalCost,
              customerShare: customerShare,
            },
          });

          totalCost += itemTotalCost;
        }

        const wireSaved = totalOldWire - totalNewWire;

        // Update plan statistics
        const updatedPlan = await ctx.prisma.coreMigrationPlan.update({
          where: { id: input.id },
          data: {
            totalCustomers: plan.items.length,
            totalWireOld: totalOldWire,
            totalWireNew: totalNewWire,
            totalWireSaved: wireSaved,
            totalCost: totalCost,
          },
        });

        return updatedPlan;
      }),

    // Approve migration plan
    approve: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const plan = await ctx.prisma.coreMigrationPlan.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Migration plan not found',
          });
        }

        if (plan.status !== 'draft') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Only draft plans can be approved',
          });
        }

        const userId = ctx.user?.id;

        return ctx.prisma.coreMigrationPlan.update({
          where: { id: input.id },
          data: {
            status: 'approved',
            approvedBy: userId,
            approvedAt: new Date(),
          },
        });
      }),

    // Generate invoices (placeholder - would integrate with billing system)
    generateInvoices: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const plan = await ctx.prisma.coreMigrationPlan.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
          include: {
            items: true,
          },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Migration plan not found',
          });
        }

        if (plan.status !== 'approved') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Only approved plans can generate invoices',
          });
        }

        // TODO: Integrate with billing system to create invoices
        // For now, just update item status
        await ctx.prisma.coreMigrationPlanItem.updateMany({
          where: {
            planId: input.id,
            status: 'pending',
          },
          data: {
            status: 'invoiced',
          },
        });

        return { message: 'Invoices generated successfully' };
      }),

    // Generate work orders
    generateWorkOrders: publicProcedure
      .input(z.object({ id: z.string(), businessId: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const businessId = input.businessId || await getBusinessId(ctx.prisma, ctx.user?.id);
        
        const plan = await ctx.prisma.coreMigrationPlan.findFirst({
          where: { 
            id: input.id,
            businessId,
          },
          include: {
            items: true,
            newBox: true,
            oldBox: true,
          },
        });

        if (!plan) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Migration plan not found',
          });
        }

        if (plan.status !== 'approved' && plan.status !== 'in_progress') {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Only approved or in-progress plans can generate work orders',
          });
        }

        const userId = ctx.user?.id;

        // Create work orders for each customer
        const workOrders = [];
        for (const item of plan.items) {
          if (item.status === 'invoiced' || item.status === 'paid') {
            const workOrder = await ctx.prisma.coreWorkOrder.create({
              data: {
                businessId,
                stationId: plan.stationId,
                assetId: null, // Can be linked to meter if needed
                workOrderNumber: `WO-MIG-${plan.planCode}-${item.id.substring(0, 8)}`,
                title: `ترحيل مشترك - ${plan.planName || plan.planCode}`,
                description: `ترحيل مشترك من طبلون ${plan.oldBox?.boxCode} إلى طبلون ${plan.newBox?.boxCode}`,
                orderType: 'replacement',
                priority: 'medium',
                status: 'draft',
              },
            });

            // Update item with work order ID
            await ctx.prisma.coreMigrationPlanItem.update({
              where: { id: item.id },
              data: {
                workOrderId: workOrder.id,
                status: 'work_order_created',
              },
            });

            workOrders.push(workOrder);
          }
        }

        // Update plan status
        if (plan.status === 'approved') {
          await ctx.prisma.coreMigrationPlan.update({
            where: { id: input.id },
            data: {
              status: 'in_progress',
            },
          });
        }

        return { workOrders, count: workOrders.length };
      }),
  },
});


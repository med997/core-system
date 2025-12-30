import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';
import { Prisma } from '@prisma/client';

// Helper function to get businessId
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

// Helper function to create accounting journal entries
async function createJournalEntry(
  prisma: any,
  data: {
    businessId: string;
    branchId?: string;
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
      branchId: data.branchId,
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
  // Try to find by code first
  let account = await prisma.coreAccount.findFirst({
    where: {
      businessId,
      code: accountCodeOrSystemName,
    },
  });

  if (account) return account;

  // Try to find by system name
  account = await prisma.coreAccount.findFirst({
    where: {
      businessId,
      systemName: accountCodeOrSystemName,
    },
  });

  if (account) return account;

  throw new Error(`Account not found: ${accountCodeOrSystemName}`);
}

// ==================== Schemas ====================

// Operation Type Enum
const operationTypeEnum = z.enum([
  'installation',
  'maintenance',
  'inspection',
  'disconnection',
  'reconnection',
  'meter_reading',
  'collection',
]);

// Status Enum
const operationStatusEnum = z.enum([
  'draft',
  'scheduled',
  'assigned',
  'in_progress',
  'waiting_customer_cable',
  'on_hold',
  'completed',
  'cancelled',
  'rejected',
]);

// Priority Enum
const priorityEnum = z.enum(['low', 'medium', 'high', 'urgent']);

// Field Operation Schema
const fieldOperationSchema = z.object({
  id: z.string().optional(),
  businessId: z.string().optional(),
  stationId: z.string().nullable().optional(),
  branchId: z.string().nullable().optional(),
  operationNumber: z.string().optional(),
  operationType: operationTypeEnum,
  status: operationStatusEnum.optional(),
  priority: priorityEnum.optional(),
  title: z.string(),
  description: z.string().nullable().optional(),
  referenceType: z.string().nullable().optional(),
  referenceId: z.string().nullable().optional(),
  locationLat: z.coerce.number().nullable().optional(),
  locationLng: z.coerce.number().nullable().optional(),
  address: z.string().nullable().optional(),
  scheduledDate: z.coerce.date().nullable().optional(),
  scheduledTime: z.string().nullable().optional(),
  startedAt: z.coerce.date().nullable().optional(),
  completedAt: z.coerce.date().nullable().optional(),
  assignedTeamId: z.string().nullable().optional(),
  assignedWorkerId: z.string().nullable().optional(),
  estimatedDuration: z.coerce.number().int().nullable().optional(),
  actualDuration: z.coerce.number().int().nullable().optional(),
  notes: z.string().nullable().optional(),
});

// Installation Details Schema
const installationDetailsSchema = z.object({
  operationId: z.string(),
  customerId: z.string().nullable().optional(),
  meterSerialNumber: z.string().nullable().optional(),
  meterType: z.enum(['smart', 'traditional']).nullable().optional(),
  sealNumber: z.string().nullable().optional(),
  sealColor: z.string().nullable().optional(),
  sealType: z.string().nullable().optional(),
  breakerType: z.string().nullable().optional(),
  breakerCapacity: z.string().nullable().optional(),
  breakerBrand: z.string().nullable().optional(),
  cableLength: z.coerce.number().nullable().optional(),
  cableType: z.string().nullable().optional(),
  cableSize: z.string().nullable().optional(),
  initialReading: z.coerce.number().nullable().optional(),
  installationDate: z.coerce.date().nullable().optional(),
  installationTime: z.string().nullable().optional(),
  technicianId: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  customerSignature: z.string().nullable().optional(),
});

// Installation Photo Schema
const installationPhotoSchema = z.object({
  installationId: z.string().nullable().optional(),
  operationId: z.string(),
  photoType: z.enum([
    'meter_front',
    'meter_reading',
    'seal',
    'breaker',
    'wiring',
    'location',
    'customer_premises',
    'before_installation',
    'after_installation',
  ]),
  photoUrl: z.string(),
  caption: z.string().nullable().optional(),
  latitude: z.coerce.number().nullable().optional(),
  longitude: z.coerce.number().nullable().optional(),
  capturedAt: z.coerce.date().optional(),
});

// ==================== Operations Router ====================

export const fieldRouter = router({
  // ========== Operations ==========

  // Find All Operations
  operations: {
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          operationType: operationTypeEnum.optional(),
          status: operationStatusEnum.optional(),
          priority: priorityEnum.optional(),
          assignedTeamId: z.string().nullable().optional(),
          assignedWorkerId: z.string().nullable().optional(),
          startDate: z.coerce.date().optional(),
          endDate: z.coerce.date().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const where: any = {
          businessId,
          ...(input.stationId !== undefined && { stationId: input.stationId }),
          ...(input.branchId !== undefined && { branchId: input.branchId }),
          ...(input.operationType && { operationType: input.operationType }),
          ...(input.status && { status: input.status }),
          ...(input.priority && { priority: input.priority }),
          ...(input.assignedTeamId !== undefined && {
            assignedTeamId: input.assignedTeamId,
          }),
          ...(input.assignedWorkerId !== undefined && {
            assignedWorkerId: input.assignedWorkerId,
          }),
          ...(input.startDate &&
            input.endDate && {
              scheduledDate: {
                gte: input.startDate,
                lte: input.endDate,
              },
            }),
        };

        const operations = await ctx.prisma.fieldOperation.findMany({
          where,
          include: {
            business: true,
            station: true,
            branch: true,
            creator: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            installationDetails: {
              include: {
                customer: {
                  select: {
                    id: true,
                    customerNumber: true,
                    name: true,
                  },
                },
                technician: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
            installationPhotos: true,
            statusLogs: {
              orderBy: { changedAt: 'desc' },
              take: 10,
              include: {
                changer: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        });

        return operations;
      }),

    // Find One Operation
    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const operation = await ctx.prisma.fieldOperation.findFirst({
          where: {
            id: input.id,
            businessId,
          },
          include: {
            business: true,
            station: true,
            branch: true,
            creator: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            installationDetails: {
              include: {
                customer: {
                  select: {
                    id: true,
                    customerNumber: true,
                    name: true,
                    mobile: true,
                    address: true,
                  },
                },
                technician: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
              },
            },
            installationPhotos: {
              include: {
                uploader: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
              orderBy: { capturedAt: 'desc' },
            },
            statusLogs: {
              orderBy: { changedAt: 'desc' },
              include: {
                changer: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        });

        if (!operation) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Operation not found',
          });
        }

        return operation;
      }),

    // Create Operation
    create: publicProcedure
      .input(fieldOperationSchema.omit({ id: true, operationNumber: true }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Generate operation number
        const year = new Date().getFullYear();
        const count = await ctx.prisma.fieldOperation.count({
          where: {
            businessId,
            operationNumber: {
              startsWith: `OP-${year}-`,
            },
          },
        });
        const operationNumber = `OP-${year}-${String(count + 1).padStart(6, '0')}`;

        const operation = await ctx.prisma.fieldOperation.create({
          data: {
            businessId,
            stationId: input.stationId || null,
            branchId: input.branchId || null,
            operationNumber,
            operationType: input.operationType,
            status: input.status || 'draft',
            priority: input.priority || 'medium',
            title: input.title,
            description: input.description || null,
            referenceType: input.referenceType || null,
            referenceId: input.referenceId || null,
            locationLat: input.locationLat || null,
            locationLng: input.locationLng || null,
            address: input.address || null,
            scheduledDate: input.scheduledDate || null,
            scheduledTime: input.scheduledTime || null,
            startedAt: input.startedAt || null,
            completedAt: input.completedAt || null,
            assignedTeamId: input.assignedTeamId || null,
            assignedWorkerId: input.assignedWorkerId || null,
            estimatedDuration: input.estimatedDuration || null,
            actualDuration: input.actualDuration || null,
            notes: input.notes || null,
            createdBy: ctx.user?.id || null,
          },
        });

        // Create initial status log
        await ctx.prisma.fieldOperationStatusLog.create({
          data: {
            operationId: operation.id,
            fromStatus: null,
            toStatus: operation.status,
            changedBy: ctx.user?.id || null,
            reason: 'Operation created',
          },
        });

        return operation;
      }),

    // Update Operation
    update: publicProcedure
      .input(
        fieldOperationSchema.extend({
          id: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify ownership
        const existing = await ctx.prisma.fieldOperation.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Operation not found',
          });
        }

        // Check if status changed
        const statusChanged = input.status && input.status !== existing.status;

        const operation = await ctx.prisma.fieldOperation.update({
          where: { id: input.id },
          data: {
            stationId: input.stationId !== undefined ? input.stationId : undefined,
            branchId: input.branchId !== undefined ? input.branchId : undefined,
            operationType: input.operationType,
            status: input.status,
            priority: input.priority,
            title: input.title,
            description: input.description !== undefined ? input.description : undefined,
            referenceType: input.referenceType !== undefined ? input.referenceType : undefined,
            referenceId: input.referenceId !== undefined ? input.referenceId : undefined,
            locationLat: input.locationLat !== undefined ? input.locationLat : undefined,
            locationLng: input.locationLng !== undefined ? input.locationLng : undefined,
            address: input.address !== undefined ? input.address : undefined,
            scheduledDate: input.scheduledDate !== undefined ? input.scheduledDate : undefined,
            scheduledTime: input.scheduledTime !== undefined ? input.scheduledTime : undefined,
            startedAt: input.startedAt !== undefined ? input.startedAt : undefined,
            completedAt: input.completedAt !== undefined ? input.completedAt : undefined,
            assignedTeamId: input.assignedTeamId !== undefined ? input.assignedTeamId : undefined,
            assignedWorkerId: input.assignedWorkerId !== undefined ? input.assignedWorkerId : undefined,
            estimatedDuration: input.estimatedDuration !== undefined ? input.estimatedDuration : undefined,
            actualDuration: input.actualDuration !== undefined ? input.actualDuration : undefined,
            notes: input.notes !== undefined ? input.notes : undefined,
          },
        });

        // Create status log if status changed
        if (statusChanged) {
          await ctx.prisma.fieldOperationStatusLog.create({
            data: {
              operationId: operation.id,
              fromStatus: existing.status,
              toStatus: operation.status,
              changedBy: ctx.user?.id || null,
              reason: 'Status updated',
            },
          });
        }

        return operation;
      }),

    // Delete Operation
    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify ownership
        const existing = await ctx.prisma.fieldOperation.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Operation not found',
          });
        }

        await ctx.prisma.fieldOperation.delete({
          where: { id: input.id },
        });

        return { success: true };
      }),

    // Assign Operation
    assign: publicProcedure
      .input(
        z.object({
          id: z.string(),
          teamId: z.string().nullable().optional(),
          workerId: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const existing = await ctx.prisma.fieldOperation.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Operation not found',
          });
        }

        const operation = await ctx.prisma.fieldOperation.update({
          where: { id: input.id },
          data: {
            assignedTeamId: input.teamId || null,
            assignedWorkerId: input.workerId || null,
            status: 'assigned',
          },
        });

        // Create status log
        await ctx.prisma.fieldOperationStatusLog.create({
          data: {
            operationId: operation.id,
            fromStatus: existing.status,
            toStatus: 'assigned',
            changedBy: ctx.user?.id || null,
            reason: `Assigned to ${input.teamId ? 'team' : 'worker'}`,
          },
        });

        return operation;
      }),

    // Start Operation
    start: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const existing = await ctx.prisma.fieldOperation.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Operation not found',
          });
        }

        const operation = await ctx.prisma.fieldOperation.update({
          where: { id: input.id },
          data: {
            status: 'in_progress',
            startedAt: new Date(),
          },
        });

        // Create status log
        await ctx.prisma.fieldOperationStatusLog.create({
          data: {
            operationId: operation.id,
            fromStatus: existing.status,
            toStatus: 'in_progress',
            changedBy: ctx.user?.id || null,
            reason: 'Operation started',
          },
        });

        return operation;
      }),

    // Complete Operation
    complete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const existing = await ctx.prisma.fieldOperation.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Operation not found',
          });
        }

        const now = new Date();
        const startedAt = existing.startedAt || now;
        const actualDuration = Math.floor((now.getTime() - startedAt.getTime()) / 60000); // minutes

        const operation = await ctx.prisma.fieldOperation.update({
          where: { id: input.id },
          data: {
            status: 'completed',
            completedAt: now,
            actualDuration,
          },
        });

        // Create status log
        await ctx.prisma.fieldOperationStatusLog.create({
          data: {
            operationId: operation.id,
            fromStatus: existing.status,
            toStatus: 'completed',
            changedBy: ctx.user?.id || null,
            reason: 'Operation completed',
          },
        });

        // If installation type, activate customer and create accounting entries
        if (operation.operationType === 'installation') {
          const installationDetails = await ctx.prisma.fieldInstallationDetail.findUnique({
            where: { operationId: operation.id },
            include: {
              customer: true,
            },
          });

          if (installationDetails?.customerId) {
            // Activate customer
            await ctx.prisma.coreCustomer.update({
              where: { id: installationDetails.customerId },
              data: {
                status: 'active',
              },
            });

            // Create accounting journal entry for installation completion
            try {
              const account1 = await findAccount(ctx.prisma, businessId, '515'); // مصروفات العمليات الميدانية
              const account2 = await findAccount(ctx.prisma, businessId, '1141'); // عهد العاملين

              // Calculate installation cost (if available from installation details)
              const installationCost = installationDetails.initialReading
                ? Number(installationDetails.initialReading) * 0.1 // Example calculation
                : 0;

              if (installationCost > 0) {
                await createJournalEntry(ctx.prisma, {
                  businessId,
                  branchId: operation.branchId || undefined,
                  stationId: operation.stationId || undefined,
                  entryDate: new Date(),
                  description: `إكمال عملية تركيب - ${operation.operationNumber}`,
                  referenceType: 'field_operation',
                  referenceId: operation.id,
                  sourceSystem: 'field_operations',
                  createdBy: ctx.user?.id || '',
                  lines: [
                    {
                      accountId: account1.id,
                      debit: installationCost,
                      credit: 0,
                      description: `مصروفات تركيب - ${operation.operationNumber}`,
                    },
                    {
                      accountId: account2.id,
                      debit: 0,
                      credit: installationCost,
                      description: `عهدة عامل - ${operation.operationNumber}`,
                    },
                  ],
                });
              }
            } catch (error) {
              // Log error but don't fail the operation
              console.error('Failed to create accounting entry for installation:', error);
            }

            // Update Asset status if meter serial number exists
            if (installationDetails.meterSerialNumber) {
              try {
                // Find asset by serial number
                const asset = await ctx.prisma.coreAsset.findFirst({
                  where: {
                    businessId,
                    serialNumber: installationDetails.meterSerialNumber,
                  },
                });

                if (asset) {
                  // Update asset status to installed
                  await ctx.prisma.coreAsset.update({
                    where: { id: asset.id },
                    data: {
                      status: 'active', // أو 'installed' إذا كان موجود في enum
                      location: installationDetails.customer?.address || asset.location,
                      // Link to installation operation
                      referenceType: 'field_operation',
                      referenceId: operation.id,
                      // Update installation date if available
                      ...(installationDetails.installationDate && {
                        purchaseDate: installationDetails.installationDate,
                      }),
                    },
                  });
                  console.log(`Asset ${asset.assetCode} updated to installed status`);
                } else {
                  // Asset not found by serial number, try to create link via referenceType
                  // This handles case where asset might be linked via referenceType = 'meter'
                  const meterAsset = await ctx.prisma.coreAsset.findFirst({
                    where: {
                      businessId,
                      referenceType: 'meter',
                      referenceId: installationDetails.customer?.meterId || undefined,
                    },
                  });

                  if (meterAsset) {
                    await ctx.prisma.coreAsset.update({
                      where: { id: meterAsset.id },
                      data: {
                        status: 'active',
                        location: installationDetails.customer?.address || meterAsset.location,
                        referenceType: 'field_operation',
                        referenceId: operation.id,
                        serialNumber: installationDetails.meterSerialNumber,
                      },
                    });
                    console.log(`Asset ${meterAsset.assetCode} updated via meter reference`);
                  }
                }
              } catch (error) {
                // Log error but don't fail the operation
                console.error('Failed to update asset status:', error);
              }
            }
          }
        }

        return operation;
      }),

    // Cancel Operation
    cancel: publicProcedure
      .input(z.object({ id: z.string(), reason: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const existing = await ctx.prisma.fieldOperation.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Operation not found',
          });
        }

        const operation = await ctx.prisma.fieldOperation.update({
          where: { id: input.id },
          data: {
            status: 'cancelled',
          },
        });

        // Create status log
        await ctx.prisma.fieldOperationStatusLog.create({
          data: {
            operationId: operation.id,
            fromStatus: existing.status,
            toStatus: 'cancelled',
            changedBy: ctx.user?.id || null,
            reason: input.reason || 'Operation cancelled',
          },
        });

        return operation;
      }),
  },

  // ========== Installation Details ==========

  installations: {
    // Save Installation Details
    saveDetails: publicProcedure
      .input(installationDetailsSchema)
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify operation exists and belongs to business
        const operation = await ctx.prisma.fieldOperation.findFirst({
          where: {
            id: input.operationId,
            businessId,
          },
        });

        if (!operation) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Operation not found',
          });
        }

        if (operation.operationType !== 'installation') {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Operation is not an installation',
          });
        }

        const details = await ctx.prisma.fieldInstallationDetail.upsert({
          where: { operationId: input.operationId },
          create: {
            operationId: input.operationId,
            customerId: input.customerId || null,
            meterSerialNumber: input.meterSerialNumber || null,
            meterType: input.meterType || null,
            sealNumber: input.sealNumber || null,
            sealColor: input.sealColor || null,
            sealType: input.sealType || null,
            breakerType: input.breakerType || null,
            breakerCapacity: input.breakerCapacity || null,
            breakerBrand: input.breakerBrand || null,
            cableLength: input.cableLength || null,
            cableType: input.cableType || null,
            cableSize: input.cableSize || null,
            initialReading: input.initialReading || null,
            installationDate: input.installationDate || null,
            installationTime: input.installationTime || null,
            technicianId: input.technicianId || null,
            notes: input.notes || null,
            customerSignature: input.customerSignature || null,
          },
          update: {
            customerId: input.customerId !== undefined ? input.customerId : undefined,
            meterSerialNumber: input.meterSerialNumber !== undefined ? input.meterSerialNumber : undefined,
            meterType: input.meterType !== undefined ? input.meterType : undefined,
            sealNumber: input.sealNumber !== undefined ? input.sealNumber : undefined,
            sealColor: input.sealColor !== undefined ? input.sealColor : undefined,
            sealType: input.sealType !== undefined ? input.sealType : undefined,
            breakerType: input.breakerType !== undefined ? input.breakerType : undefined,
            breakerCapacity: input.breakerCapacity !== undefined ? input.breakerCapacity : undefined,
            breakerBrand: input.breakerBrand !== undefined ? input.breakerBrand : undefined,
            cableLength: input.cableLength !== undefined ? input.cableLength : undefined,
            cableType: input.cableType !== undefined ? input.cableType : undefined,
            cableSize: input.cableSize !== undefined ? input.cableSize : undefined,
            initialReading: input.initialReading !== undefined ? input.initialReading : undefined,
            installationDate: input.installationDate !== undefined ? input.installationDate : undefined,
            installationTime: input.installationTime !== undefined ? input.installationTime : undefined,
            technicianId: input.technicianId !== undefined ? input.technicianId : undefined,
            notes: input.notes !== undefined ? input.notes : undefined,
            customerSignature: input.customerSignature !== undefined ? input.customerSignature : undefined,
          },
        });

        return details;
      }),

    // Get Installation Details
    getDetails: publicProcedure
      .input(z.object({ operationId: z.string() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify operation exists and belongs to business
        const operation = await ctx.prisma.fieldOperation.findFirst({
          where: {
            id: input.operationId,
            businessId,
          },
        });

        if (!operation) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Operation not found',
          });
        }

        const details = await ctx.prisma.fieldInstallationDetail.findUnique({
          where: { operationId: input.operationId },
          include: {
            customer: {
              select: {
                id: true,
                customerNumber: true,
                name: true,
                mobile: true,
                address: true,
              },
            },
            technician: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        });

        return details;
      }),

    // Upload Installation Photo
    uploadPhoto: publicProcedure
      .input(installationPhotoSchema)
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify operation exists and belongs to business
        const operation = await ctx.prisma.fieldOperation.findFirst({
          where: {
            id: input.operationId,
            businessId,
          },
        });

        if (!operation) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Operation not found',
          });
        }

        const photo = await ctx.prisma.fieldInstallationPhoto.create({
          data: {
            installationId: input.installationId || null,
            operationId: input.operationId,
            photoType: input.photoType,
            photoUrl: input.photoUrl,
            caption: input.caption || null,
            latitude: input.latitude || null,
            longitude: input.longitude || null,
            capturedAt: input.capturedAt || new Date(),
            uploadedBy: ctx.user?.id || null,
          },
        });

        return photo;
      }),
  },

  // ========== Teams ==========
  teams: {
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          isActive: z.boolean().optional(),
          searchTerm: z.string().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const where: any = { businessId };

        if (input.stationId) where.stationId = input.stationId;
        if (input.branchId) where.branchId = input.branchId;
        if (input.isActive !== undefined) where.isActive = input.isActive;
        if (input.searchTerm) {
          where.OR = [
            { name: { contains: input.searchTerm, mode: 'insensitive' } },
            { code: { contains: input.searchTerm, mode: 'insensitive' } },
            { description: { contains: input.searchTerm, mode: 'insensitive' } },
          ];
        }

        return ctx.prisma.fieldTeam.findMany({
          where,
          include: {
            business: true,
            station: true,
            branch: true,
            teamLeader: {
              select: { id: true, name: true, email: true },
            },
            members: {
              include: {
                worker: {
                  select: {
                    id: true,
                    workerCode: true,
                    name: true,
                    phone: true,
                    rating: true,
                    isAvailable: true,
                  },
                },
              },
            },
            _count: {
              select: { assignedOperations: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const team = await ctx.prisma.fieldTeam.findFirst({
          where: { id: input.id, businessId },
          include: {
            business: true,
            station: true,
            branch: true,
            teamLeader: {
              select: { id: true, name: true, email: true, phone: true },
            },
            members: {
              where: { isActive: true },
              include: {
                worker: {
                  include: {
                    user: {
                      select: { id: true, name: true, email: true },
                    },
                    employee: {
                      select: { id: true, employeeNumber: true, fullNameAr: true },
                    },
                  },
                },
              },
              orderBy: { joinedAt: 'desc' },
            },
            assignedOperations: {
              take: 10,
              orderBy: { createdAt: 'desc' },
              select: {
                id: true,
                operationNumber: true,
                title: true,
                status: true,
                priority: true,
                scheduledDate: true,
              },
            },
          },
        });

        if (!team) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Team not found' });
        }

        return team;
      }),

    create: publicProcedure
      .input(
        z.object({
          name: z.string().min(1),
          code: z.string().min(1),
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          teamLeaderId: z.string().nullable().optional(),
          specialization: z.string().nullable().optional(),
          maxCapacity: z.coerce.number().int().nullable().optional(),
          description: z.string().nullable().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Check if code already exists
        const existing = await ctx.prisma.fieldTeam.findUnique({
          where: { code: input.code },
        });

        if (existing) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Team code already exists',
          });
        }

        const team = await ctx.prisma.fieldTeam.create({
          data: {
            businessId,
            stationId: input.stationId || null,
            branchId: input.branchId || null,
            name: input.name,
            code: input.code,
            teamLeaderId: input.teamLeaderId || null,
            specialization: input.specialization || null,
            maxCapacity: input.maxCapacity || null,
            description: input.description || null,
            isActive: input.isActive ?? true,
          },
          include: {
            teamLeader: {
              select: { id: true, name: true, email: true },
            },
          },
        });

        return team;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          name: z.string().min(1).optional(),
          code: z.string().min(1).optional(),
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          teamLeaderId: z.string().nullable().optional(),
          specialization: z.string().nullable().optional(),
          maxCapacity: z.coerce.number().int().nullable().optional(),
          description: z.string().nullable().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const { id, ...updateData } = input;

        const existing = await ctx.prisma.fieldTeam.findFirst({
          where: { id, businessId },
        });

        if (!existing) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Team not found' });
        }

        // Check code uniqueness if changed
        if (input.code && input.code !== existing.code) {
          const codeExists = await ctx.prisma.fieldTeam.findUnique({
            where: { code: input.code },
          });
          if (codeExists) {
            throw new TRPCError({
              code: 'CONFLICT',
              message: 'Team code already exists',
            });
          }
        }

        const updated = await ctx.prisma.fieldTeam.update({
          where: { id },
          data: updateData,
        });

        return updated;
      }),

    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const existing = await ctx.prisma.fieldTeam.findFirst({
          where: { id: input.id, businessId },
        });

        if (!existing) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Team not found' });
        }

        await ctx.prisma.fieldTeam.delete({
          where: { id: input.id },
        });

        return { success: true };
      }),

    // Add Member to Team
    addMember: publicProcedure
      .input(
        z.object({
          teamId: z.string(),
          workerId: z.string(),
          role: z.enum(['leader', 'member', 'trainee']).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify team exists
        const team = await ctx.prisma.fieldTeam.findFirst({
          where: { id: input.teamId, businessId },
        });

        if (!team) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Team not found' });
        }

        // Verify worker exists
        const worker = await ctx.prisma.fieldWorker.findFirst({
          where: { id: input.workerId, businessId },
        });

        if (!worker) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Worker not found' });
        }

        const member = await ctx.prisma.fieldTeamMember.upsert({
          where: {
            teamId_workerId: {
              teamId: input.teamId,
              workerId: input.workerId,
            },
          },
          update: {
            role: input.role || 'member',
            isActive: true,
            leftAt: null,
          },
          create: {
            teamId: input.teamId,
            workerId: input.workerId,
            role: input.role || 'member',
            isActive: true,
          },
        });

        return member;
      }),

    // Remove Member from Team
    removeMember: publicProcedure
      .input(
        z.object({
          teamId: z.string(),
          workerId: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const member = await ctx.prisma.fieldTeamMember.findFirst({
          where: {
            teamId: input.teamId,
            workerId: input.workerId,
            team: { businessId },
          },
        });

        if (!member) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Member not found' });
        }

        await ctx.prisma.fieldTeamMember.update({
          where: { id: member.id },
          data: {
            isActive: false,
            leftAt: new Date(),
          },
        });

        return { success: true };
      }),
  },

  // ========== Workers ==========
  workers: {
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          branchId: z.string().nullable().optional(),
          isActive: z.boolean().optional(),
          isAvailable: z.boolean().optional(),
          searchTerm: z.string().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const where: any = { businessId };

        if (input.branchId) where.branchId = input.branchId;
        if (input.isActive !== undefined) where.isActive = input.isActive;
        if (input.isAvailable !== undefined) where.isAvailable = input.isAvailable;
        if (input.searchTerm) {
          where.OR = [
            { name: { contains: input.searchTerm, mode: 'insensitive' } },
            { workerCode: { contains: input.searchTerm, mode: 'insensitive' } },
            { phone: { contains: input.searchTerm, mode: 'insensitive' } },
            { email: { contains: input.searchTerm, mode: 'insensitive' } },
          ];
        }

        return ctx.prisma.fieldWorker.findMany({
          where,
          include: {
            business: true,
            branch: true,
            user: {
              select: { id: true, name: true, email: true },
            },
            employee: {
              select: {
                id: true,
                employeeNumber: true,
                fullNameAr: true,
                fullNameEn: true,
              },
            },
            teamMembers: {
              where: { isActive: true },
              include: {
                team: {
                  select: {
                    id: true,
                    name: true,
                    code: true,
                  },
                },
              },
            },
            _count: {
              select: { assignedOperations: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const worker = await ctx.prisma.fieldWorker.findFirst({
          where: { id: input.id, businessId },
          include: {
            business: true,
            branch: true,
            user: {
              select: { id: true, name: true, email: true, phone: true },
            },
            employee: {
              select: {
                id: true,
                employeeNumber: true,
                fullNameAr: true,
                fullNameEn: true,
                phone: true,
                mobile: true,
              },
            },
            teamMembers: {
              where: { isActive: true },
              include: {
                team: {
                  select: {
                    id: true,
                    name: true,
                    code: true,
                    specialization: true,
                  },
                },
              },
            },
            assignedOperations: {
              take: 10,
              orderBy: { createdAt: 'desc' },
              select: {
                id: true,
                operationNumber: true,
                title: true,
                status: true,
                priority: true,
                scheduledDate: true,
              },
            },
            performance: {
              take: 5,
              orderBy: { periodDate: 'desc' },
            },
            incentives: {
              take: 10,
              orderBy: { createdAt: 'desc' },
            },
          },
        });

        if (!worker) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Worker not found' });
        }

        return worker;
      }),

    create: publicProcedure
      .input(
        z.object({
          workerCode: z.string().min(1),
          name: z.string().min(1),
          branchId: z.string().nullable().optional(),
          userId: z.string().nullable().optional(),
          employeeId: z.string().nullable().optional(),
          phone: z.string().nullable().optional(),
          email: z.string().nullable().optional(),
          specializations: z.array(z.string()).nullable().optional(),
          skills: z.array(z.string()).nullable().optional(),
          isActive: z.boolean().optional(),
          isAvailable: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Check if workerCode already exists
        const existing = await ctx.prisma.fieldWorker.findUnique({
          where: { workerCode: input.workerCode },
        });

        if (existing) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Worker code already exists',
          });
        }

        // Check if userId already used
        if (input.userId) {
          const userUsed = await ctx.prisma.fieldWorker.findUnique({
            where: { userId: input.userId },
          });
          if (userUsed) {
            throw new TRPCError({
              code: 'CONFLICT',
              message: 'User already assigned to another worker',
            });
          }
        }

        const worker = await ctx.prisma.fieldWorker.create({
          data: {
            businessId,
            branchId: input.branchId || null,
            userId: input.userId || null,
            employeeId: input.employeeId || null,
            workerCode: input.workerCode,
            name: input.name,
            phone: input.phone || null,
            email: input.email || null,
            specializations: input.specializations ? input.specializations : Prisma.JsonNull,
            skills: input.skills ? input.skills : Prisma.JsonNull,
            isActive: input.isActive ?? true,
            isAvailable: input.isAvailable ?? true,
          },
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
            employee: {
              select: { id: true, employeeNumber: true, fullNameAr: true },
            },
          },
        });

        return worker;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          workerCode: z.string().min(1).optional(),
          name: z.string().min(1).optional(),
          branchId: z.string().nullable().optional(),
          userId: z.string().nullable().optional(),
          employeeId: z.string().nullable().optional(),
          phone: z.string().nullable().optional(),
          email: z.string().nullable().optional(),
          specializations: z.array(z.string()).nullable().optional(),
          skills: z.array(z.string()).nullable().optional(),
          isActive: z.boolean().optional(),
          isAvailable: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const { id, ...inputData } = input;

        const existing = await ctx.prisma.fieldWorker.findFirst({
          where: { id, businessId },
        });

        if (!existing) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Worker not found' });
        }

        // Check workerCode uniqueness if changed
        if (input.workerCode && input.workerCode !== existing.workerCode) {
          const codeExists = await ctx.prisma.fieldWorker.findUnique({
            where: { workerCode: input.workerCode },
          });
          if (codeExists) {
            throw new TRPCError({
              code: 'CONFLICT',
              message: 'Worker code already exists',
            });
          }
        }

        // Check userId uniqueness if changed
        if (input.userId && input.userId !== existing.userId) {
          const userUsed = await ctx.prisma.fieldWorker.findUnique({
            where: { userId: input.userId },
          });
          if (userUsed) {
            throw new TRPCError({
              code: 'CONFLICT',
              message: 'User already assigned to another worker',
            });
          }
        }

        // Build update data, handling null values correctly
        const updateData: any = {};
        if (input.workerCode !== undefined) updateData.workerCode = input.workerCode;
        if (input.name !== undefined) updateData.name = input.name;
        if (input.branchId !== undefined) updateData.branchId = input.branchId;
        if (input.userId !== undefined) updateData.userId = input.userId;
        if (input.employeeId !== undefined) updateData.employeeId = input.employeeId;
        if (input.phone !== undefined) updateData.phone = input.phone;
        if (input.email !== undefined) updateData.email = input.email;
        if (input.specializations !== undefined) {
          updateData.specializations = input.specializations ? input.specializations : Prisma.JsonNull;
        }
        if (input.skills !== undefined) {
          updateData.skills = input.skills ? input.skills : Prisma.JsonNull;
        }
        if (input.isActive !== undefined) updateData.isActive = input.isActive;
        if (input.isAvailable !== undefined) updateData.isAvailable = input.isAvailable;

        const updated = await ctx.prisma.fieldWorker.update({
          where: { id },
          data: updateData,
        });

        return updated;
      }),

    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const existing = await ctx.prisma.fieldWorker.findFirst({
          where: { id: input.id, businessId },
        });

        if (!existing) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Worker not found' });
        }

        await ctx.prisma.fieldWorker.delete({
          where: { id: input.id },
        });

        return { success: true };
      }),

    // Update Location
    updateLocation: publicProcedure
      .input(
        z.object({
          workerId: z.string(),
          latitude: z.coerce.number(),
          longitude: z.coerce.number(),
          accuracy: z.coerce.number().nullable().optional(),
          altitude: z.coerce.number().nullable().optional(),
          speed: z.coerce.number().nullable().optional(),
          activityType: z.string().nullable().optional(),
          operationId: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify worker exists
        const worker = await ctx.prisma.fieldWorker.findFirst({
          where: { id: input.workerId, businessId },
        });

        if (!worker) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Worker not found' });
        }

        // Update worker current location
        await ctx.prisma.fieldWorker.update({
          where: { id: input.workerId },
          data: {
            currentLocationLat: input.latitude,
            currentLocationLng: input.longitude,
            lastLocationUpdate: new Date(),
          },
        });

        // Create location log entry
        const log = await ctx.prisma.fieldWorkerLocationLog.create({
          data: {
            workerId: input.workerId,
            latitude: input.latitude,
            longitude: input.longitude,
            accuracy: input.accuracy || null,
            altitude: input.altitude || null,
            speed: input.speed || null,
            activityType: input.activityType || null,
            operationId: input.operationId || null,
          },
        });

        return log;
      }),

    // Get Performance
    getPerformance: publicProcedure
      .input(
        z.object({
          workerId: z.string(),
          periodType: z.enum(['daily', 'weekly', 'monthly']).optional(),
          startDate: z.coerce.date().optional(),
          endDate: z.coerce.date().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify worker exists
        const worker = await ctx.prisma.fieldWorker.findFirst({
          where: { id: input.workerId, businessId },
        });

        if (!worker) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Worker not found' });
        }

        const where: any = { workerId: input.workerId };
        if (input.periodType) where.periodType = input.periodType;
        if (input.startDate || input.endDate) {
          where.periodDate = {};
          if (input.startDate) where.periodDate.gte = input.startDate;
          if (input.endDate) where.periodDate.lte = input.endDate;
        }

        return ctx.prisma.fieldWorkerPerformance.findMany({
          where,
          orderBy: { periodDate: 'desc' },
        });
      }),

    // Get Incentives
    getIncentives: publicProcedure
      .input(
        z.object({
          workerId: z.string(),
          status: z.string().optional(),
          startDate: z.coerce.date().optional(),
          endDate: z.coerce.date().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify worker exists
        const worker = await ctx.prisma.fieldWorker.findFirst({
          where: { id: input.workerId, businessId },
        });

        if (!worker) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Worker not found' });
        }

        const where: any = { workerId: input.workerId, businessId };
        if (input.status) where.status = input.status;
        if (input.startDate || input.endDate) {
          where.createdAt = {};
          if (input.startDate) where.createdAt.gte = input.startDate;
          if (input.endDate) where.createdAt.lte = input.endDate;
        }

        return ctx.prisma.fieldWorkerIncentive.findMany({
          where,
          include: {
            approver: {
              select: { id: true, name: true, email: true },
            },
            operation: {
              select: {
                id: true,
                operationNumber: true,
                title: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        });
      }),
  },

  // ========== Component Replacements ==========
  componentReplacements: {
    findAll: publicProcedure
      .input(
        z.object({
          operationId: z.string().optional(),
          status: z.string().optional(),
          componentType: z.string().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const where: any = { businessId };

        if (input.operationId) where.operationId = input.operationId;
        if (input.status) where.status = input.status;
        if (input.componentType) {
          where.OR = [
            { oldComponentType: input.componentType },
            { newComponentType: input.componentType },
          ];
        }

        return ctx.prisma.fieldComponentReplacementRequest.findMany({
          where,
          include: {
            operation: {
              select: {
                id: true,
                operationNumber: true,
                title: true,
                status: true,
              },
            },
            technician: {
              select: { id: true, name: true, email: true },
            },
          },
          orderBy: { requestedAt: 'desc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const replacement = await ctx.prisma.fieldComponentReplacementRequest.findFirst({
          where: { id: input.id, businessId },
          include: {
            operation: {
              include: {
                installationDetails: {
                  include: {
                    customer: {
                      select: {
                        id: true,
                        customerNumber: true,
                        name: true,
                        mobile: true,
                      },
                    },
                  },
                },
              },
            },
            technician: {
              select: { id: true, name: true, email: true, phone: true },
            },
          },
        });

        if (!replacement) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Replacement request not found' });
        }

        return replacement;
      }),

    create: publicProcedure
      .input(
        z.object({
          operationId: z.string(),
          oldComponentType: z.string(),
          oldSerialNumber: z.string(),
          oldItemId: z.string().nullable().optional(),
          oldAssetId: z.string().nullable().optional(),
          newComponentType: z.string(),
          newSerialNumber: z.string(),
          newItemId: z.string().nullable().optional(),
          replacementReason: z.string(),
          failureDescription: z.string().nullable().optional(),
          meterReadingAtReplacement: z.coerce.number().nullable().optional(),
          technicianId: z.string().nullable().optional(),
          notes: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify operation exists
        const operation = await ctx.prisma.fieldOperation.findFirst({
          where: { id: input.operationId, businessId },
        });

        if (!operation) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Operation not found' });
        }

        const replacement = await ctx.prisma.fieldComponentReplacementRequest.create({
          data: {
            businessId,
            operationId: input.operationId,
            oldComponentType: input.oldComponentType,
            oldSerialNumber: input.oldSerialNumber,
            oldItemId: input.oldItemId || null,
            oldAssetId: input.oldAssetId || null,
            newComponentType: input.newComponentType,
            newSerialNumber: input.newSerialNumber,
            newItemId: input.newItemId || null,
            replacementReason: input.replacementReason,
            failureDescription: input.failureDescription || null,
            meterReadingAtReplacement: input.meterReadingAtReplacement || null,
            technicianId: input.technicianId || ctx.user?.id || null,
            notes: input.notes || null,
            status: 'pending',
          },
        });

        return replacement;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          status: z.string().optional(),
          notes: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const { id, ...updateData } = input;

        const existing = await ctx.prisma.fieldComponentReplacementRequest.findFirst({
          where: { id, businessId },
        });

        if (!existing) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Replacement request not found' });
        }

        const updateFields: any = {};
        if (input.status) {
          updateFields.status = input.status;
          if (input.status === 'completed') {
            updateFields.completedAt = new Date();
          } else if (input.status === 'returned_to_warehouse') {
            updateFields.returnedAt = new Date();
          }
        }
        if (input.notes !== undefined) updateFields.notes = input.notes;

        const updated = await ctx.prisma.fieldComponentReplacementRequest.update({
          where: { id },
          data: updateFields,
        });

        return updated;
      }),

    // Scan Serial Number (for mobile app)
    scanSerial: publicProcedure
      .input(
        z.object({
          serialNumber: z.string(),
          operationId: z.string(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify operation exists
        const operation = await ctx.prisma.fieldOperation.findFirst({
          where: { id: input.operationId, businessId },
        });

        if (!operation) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Operation not found' });
        }

        // Search for item in inventory by serial number
        // This is a placeholder - you may need to adjust based on your inventory structure
        return {
          serialNumber: input.serialNumber,
          found: false,
          message: 'Serial number lookup not implemented yet',
        };
      }),
  },

  // ========== Plans ==========
  plans: {
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          planType: z.string().optional(),
          status: z.string().optional(),
          startDate: z.coerce.date().optional(),
          endDate: z.coerce.date().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const where: any = { businessId };

        if (input.stationId) where.stationId = input.stationId;
        if (input.branchId) where.branchId = input.branchId;
        if (input.planType) where.planType = input.planType;
        if (input.status) where.status = input.status;
        if (input.startDate || input.endDate) {
          where.OR = [
            { startDate: { gte: input.startDate, lte: input.endDate } },
            { endDate: { gte: input.startDate, lte: input.endDate } },
          ];
        }

        return ctx.prisma.fieldPlan.findMany({
          where,
          include: {
            business: true,
            station: true,
            branch: true,
            creator: {
              select: { id: true, name: true, email: true },
            },
            assignedTeam: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
            _count: {
              select: { planOperations: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const plan = await ctx.prisma.fieldPlan.findFirst({
          where: { id: input.id, businessId },
          include: {
            business: true,
            station: true,
            branch: true,
            creator: {
              select: { id: true, name: true, email: true },
            },
            assignedTeam: {
              select: {
                id: true,
                name: true,
                code: true,
                specialization: true,
              },
            },
            planOperations: {
              include: {
                operation: {
                  select: {
                    id: true,
                    operationNumber: true,
                    title: true,
                    status: true,
                    priority: true,
                    scheduledDate: true,
                    scheduledTime: true,
                  },
                },
              },
              orderBy: { sequenceOrder: 'asc' },
            },
            schedules: {
              orderBy: { scheduleDate: 'asc' },
            },
          },
        });

        if (!plan) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Plan not found' });
        }

        return plan;
      }),

    create: publicProcedure
      .input(
        z.object({
          planType: z.string(),
          title: z.string().min(1),
          description: z.string().nullable().optional(),
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          startDate: z.coerce.date(),
          endDate: z.coerce.date(),
          assignedTeamId: z.string().nullable().optional(),
          status: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Generate plan number
        const year = new Date().getFullYear();
        const count = await ctx.prisma.fieldPlan.count({
          where: {
            createdAt: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
            businessId,
          },
        });
        const planNumber = `PLAN-${year}-${String(count + 1).padStart(6, '0')}`;

        const plan = await ctx.prisma.fieldPlan.create({
          data: {
            businessId,
            stationId: input.stationId || null,
            branchId: input.branchId || null,
            planNumber,
            planType: input.planType,
            title: input.title,
            description: input.description || null,
            startDate: input.startDate,
            endDate: input.endDate,
            assignedTeamId: input.assignedTeamId || null,
            status: input.status || 'draft',
            createdBy: ctx.user?.id || null,
          },
        });

        return plan;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          title: z.string().min(1).optional(),
          description: z.string().nullable().optional(),
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          startDate: z.coerce.date().optional(),
          endDate: z.coerce.date().optional(),
          assignedTeamId: z.string().nullable().optional(),
          status: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const { id, ...updateData } = input;

        const existing = await ctx.prisma.fieldPlan.findFirst({
          where: { id, businessId },
        });

        if (!existing) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Plan not found' });
        }

        const updated = await ctx.prisma.fieldPlan.update({
          where: { id },
          data: updateData,
        });

        return updated;
      }),

    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const existing = await ctx.prisma.fieldPlan.findFirst({
          where: { id: input.id, businessId },
        });

        if (!existing) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Plan not found' });
        }

        await ctx.prisma.fieldPlan.delete({
          where: { id: input.id },
        });

        return { success: true };
      }),

    // Add Operation to Plan
    addOperation: publicProcedure
      .input(
        z.object({
          planId: z.string(),
          operationId: z.string(),
          sequenceOrder: z.coerce.number().int().optional(),
          scheduledDate: z.coerce.date().nullable().optional(),
          scheduledTime: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify plan exists
        const plan = await ctx.prisma.fieldPlan.findFirst({
          where: { id: input.planId, businessId },
        });

        if (!plan) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Plan not found' });
        }

        // Verify operation exists
        const operation = await ctx.prisma.fieldOperation.findFirst({
          where: { id: input.operationId, businessId },
        });

        if (!operation) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Operation not found' });
        }

        const planOperation = await ctx.prisma.fieldPlanOperation.upsert({
          where: {
            planId_operationId: {
              planId: input.planId,
              operationId: input.operationId,
            },
          },
          update: {
            sequenceOrder: input.sequenceOrder || 0,
            scheduledDate: input.scheduledDate || null,
            scheduledTime: input.scheduledTime || null,
            status: 'pending',
          },
          create: {
            planId: input.planId,
            operationId: input.operationId,
            sequenceOrder: input.sequenceOrder || 0,
            scheduledDate: input.scheduledDate || null,
            scheduledTime: input.scheduledTime || null,
            status: 'pending',
          },
        });

        // Update plan statistics
        await ctx.prisma.fieldPlan.update({
          where: { id: input.planId },
          data: {
            totalOperations: {
              increment: 1,
            },
          },
        });

        return planOperation;
      }),

    // Remove Operation from Plan
    removeOperation: publicProcedure
      .input(
        z.object({
          planId: z.string(),
          operationId: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const planOperation = await ctx.prisma.fieldPlanOperation.findFirst({
          where: {
            planId: input.planId,
            operationId: input.operationId,
            plan: { businessId },
          },
        });

        if (!planOperation) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Plan operation not found' });
        }

        await ctx.prisma.fieldPlanOperation.delete({
          where: { id: planOperation.id },
        });

        // Update plan statistics
        await ctx.prisma.fieldPlan.update({
          where: { id: input.planId },
          data: {
            totalOperations: {
              decrement: 1,
            },
          },
        });

        return { success: true };
      }),
  },

  // ========== Material Requests ==========
  materialRequests: {
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          operationId: z.string().nullable().optional(),
          status: z.string().optional(),
          startDate: z.coerce.date().optional(),
          endDate: z.coerce.date().optional(),
          searchTerm: z.string().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const where: any = { businessId };

        if (input.stationId !== undefined) where.stationId = input.stationId;
        if (input.branchId !== undefined) where.branchId = input.branchId;
        if (input.operationId !== undefined) where.operationId = input.operationId;
        if (input.status) where.status = input.status;
        if (input.startDate || input.endDate) {
          where.requestDate = {};
          if (input.startDate) where.requestDate.gte = input.startDate;
          if (input.endDate) where.requestDate.lte = input.endDate;
        }
        if (input.searchTerm) {
          where.OR = [
            { requestNumber: { contains: input.searchTerm, mode: 'insensitive' } },
            { notes: { contains: input.searchTerm, mode: 'insensitive' } },
          ];
        }

        return ctx.prisma.fieldMaterialRequest.findMany({
          where,
          include: {
            business: true,
            station: true,
            branch: true,
            operation: {
              select: {
                id: true,
                operationNumber: true,
                title: true,
                status: true,
              },
            },
            requester: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            approver: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            issuer: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            items: {
              include: {
                request: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const request = await ctx.prisma.fieldMaterialRequest.findFirst({
          where: {
            id: input.id,
            businessId,
          },
          include: {
            business: true,
            station: true,
            branch: true,
            operation: {
              include: {
                installationDetails: true,
              },
            },
            requester: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
            approver: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            issuer: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            items: {
              include: {
                request: true,
              },
            },
          },
        });

        if (!request) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Material request not found',
          });
        }

        return request;
      }),

    create: publicProcedure
      .input(
        z.object({
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          operationId: z.string().nullable().optional(),
          requestDate: z.coerce.date().optional(),
          items: z.array(
            z.object({
              itemId: z.string(),
              requestedQuantity: z.coerce.number(),
              unitId: z.string().nullable().optional(),
              notes: z.string().nullable().optional(),
            })
          ),
          notes: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Generate request number
        const year = new Date().getFullYear();
        const count = await ctx.prisma.fieldMaterialRequest.count({
          where: {
            businessId,
            requestNumber: {
              startsWith: `MR-${year}-`,
            },
          },
        });
        const requestNumber = `MR-${year}-${String(count + 1).padStart(6, '0')}`;

        const request = await ctx.prisma.fieldMaterialRequest.create({
          data: {
            businessId,
            stationId: input.stationId || null,
            branchId: input.branchId || null,
            operationId: input.operationId || null,
            requestNumber,
            requestDate: input.requestDate || new Date(),
            requestedBy: ctx.user?.id || null,
            status: 'pending',
            notes: input.notes || null,
            items: {
              create: input.items.map((item) => ({
                itemId: item.itemId,
                requestedQuantity: item.requestedQuantity,
                issuedQuantity: 0,
                returnedQuantity: 0,
                unitId: item.unitId || null,
                notes: item.notes || null,
              })),
            },
          },
          include: {
            items: true,
          },
        });

        return request;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          operationId: z.string().nullable().optional(),
          requestDate: z.coerce.date().optional(),
          notes: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const { id, ...updateData } = input;

        const existing = await ctx.prisma.fieldMaterialRequest.findFirst({
          where: { id, businessId },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Material request not found',
          });
        }

        if (existing.status !== 'pending') {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Cannot update material request that is not pending',
          });
        }

        const updated = await ctx.prisma.fieldMaterialRequest.update({
          where: { id },
          data: updateData,
        });

        return updated;
      }),

    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const existing = await ctx.prisma.fieldMaterialRequest.findFirst({
          where: { id: input.id, businessId },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Material request not found',
          });
        }

        if (existing.status !== 'pending') {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Cannot delete material request that is not pending',
          });
        }

        await ctx.prisma.fieldMaterialRequest.delete({
          where: { id: input.id },
        });

        return { success: true };
      }),

    approve: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const request = await ctx.prisma.fieldMaterialRequest.findFirst({
          where: { id: input.id, businessId },
          include: { items: true },
        });

        if (!request) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Material request not found',
          });
        }

        if (request.status !== 'pending') {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Material request is not pending',
          });
        }

        const updated = await ctx.prisma.fieldMaterialRequest.update({
          where: { id: input.id },
          data: {
            status: 'approved',
            approvedBy: ctx.user?.id || null,
            approvedAt: new Date(),
          },
        });

        return updated;
      }),

    issue: publicProcedure
      .input(
        z.object({
          id: z.string(),
          items: z.array(
            z.object({
              itemId: z.string(),
              issuedQuantity: z.coerce.number(),
              warehouseId: z.string().optional(),
              locationId: z.string().nullable().optional(),
            })
          ),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const request = await ctx.prisma.fieldMaterialRequest.findFirst({
          where: { id: input.id, businessId },
          include: { items: true },
        });

        if (!request) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Material request not found',
          });
        }

        if (request.status !== 'approved') {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Material request must be approved before issuing',
          });
        }

        // Update items with issued quantities
        for (const inputItem of input.items) {
          const requestItem = request.items.find((item) => item.itemId === inputItem.itemId);
          if (!requestItem) continue;

          const newIssuedQuantity = Number(requestItem.issuedQuantity) + inputItem.issuedQuantity;
          if (newIssuedQuantity > Number(requestItem.requestedQuantity)) {
            throw new TRPCError({
              code: 'BAD_REQUEST',
              message: `Issued quantity exceeds requested quantity for item ${inputItem.itemId}`,
            });
          }

          // Create inventory movement (out) if warehouseId provided
          if (inputItem.warehouseId) {
            const year = new Date().getFullYear();
            const count = await ctx.prisma.inv_inventory_movements.count({
              where: {
                movementDate: {
                  gte: new Date(`${year}-01-01`),
                  lt: new Date(`${year + 1}-01-01`),
                },
              },
            });
            const movementNumber = `MOV-${year}-${String(count + 1).padStart(6, '0')}`;

            // Check inventory availability
            const inventory = await ctx.prisma.inv_inventory.findFirst({
              where: {
                itemId: inputItem.itemId,
                warehouseId: inputItem.warehouseId,
                locationId: inputItem.locationId || null,
              },
            });

            if (!inventory || Number(inventory.quantity) < inputItem.issuedQuantity) {
              throw new TRPCError({
                code: 'BAD_REQUEST',
                message: `Insufficient stock for item ${inputItem.itemId}`,
              });
            }

            // Create movement
            await ctx.prisma.inv_inventory_movements.create({
              data: {
                movementNumber,
                movementDate: new Date(),
                movementType: 'out',
                itemId: inputItem.itemId,
                fromWarehouseId: inputItem.warehouseId,
                fromLocationId: inputItem.locationId || null,
                quantity: inputItem.issuedQuantity,
                referenceType: 'field_material_request',
                referenceId: request.id,
                createdBy: ctx.user?.id || null,
              },
            });

            // Update inventory
            await ctx.prisma.inv_inventory.update({
              where: { id: inventory.id },
              data: {
                quantity: { decrement: inputItem.issuedQuantity },
                lastMovementDate: new Date(),
              },
            });
          }

          // Update request item
          await ctx.prisma.fieldMaterialRequestItem.update({
            where: { id: requestItem.id },
            data: {
              issuedQuantity: newIssuedQuantity,
            },
          });
        }

        // Check if all items are fully issued
        const allItems = await ctx.prisma.fieldMaterialRequestItem.findMany({
          where: { requestId: request.id },
        });

        const allFullyIssued = allItems.every(
          (item) => Number(item.issuedQuantity) >= Number(item.requestedQuantity)
        );
        const someIssued = allItems.some((item) => Number(item.issuedQuantity) > 0);

        let newStatus = request.status;
        if (allFullyIssued) {
          newStatus = 'completed';
        } else if (someIssued) {
          newStatus = 'partially_issued';
        } else {
          newStatus = 'issued';
        }

        const updated = await ctx.prisma.fieldMaterialRequest.update({
          where: { id: input.id },
          data: {
            status: newStatus,
            issuedBy: ctx.user?.id || null,
            issuedAt: new Date(),
          },
          include: { items: true },
        });

        return updated;
      }),

    return: publicProcedure
      .input(
        z.object({
          id: z.string(),
          items: z.array(
            z.object({
              itemId: z.string(),
              returnedQuantity: z.coerce.number(),
              warehouseId: z.string().optional(),
              locationId: z.string().nullable().optional(),
            })
          ),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const request = await ctx.prisma.fieldMaterialRequest.findFirst({
          where: { id: input.id, businessId },
          include: { items: true },
        });

        if (!request) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Material request not found',
          });
        }

        // Update items with returned quantities
        for (const inputItem of input.items) {
          const requestItem = request.items.find((item) => item.itemId === inputItem.itemId);
          if (!requestItem) continue;

          const newReturnedQuantity = Number(requestItem.returnedQuantity) + inputItem.returnedQuantity;
          if (newReturnedQuantity > Number(requestItem.issuedQuantity)) {
            throw new TRPCError({
              code: 'BAD_REQUEST',
              message: `Returned quantity exceeds issued quantity for item ${inputItem.itemId}`,
            });
          }

          // Create inventory movement (in) if warehouseId provided
          if (inputItem.warehouseId) {
            const year = new Date().getFullYear();
            const count = await ctx.prisma.inv_inventory_movements.count({
              where: {
                movementDate: {
                  gte: new Date(`${year}-01-01`),
                  lt: new Date(`${year + 1}-01-01`),
                },
              },
            });
            const movementNumber = `MOV-${year}-${String(count + 1).padStart(6, '0')}`;

            // Create movement
            await ctx.prisma.inv_inventory_movements.create({
              data: {
                movementNumber,
                movementDate: new Date(),
                movementType: 'in',
                itemId: inputItem.itemId,
                toWarehouseId: inputItem.warehouseId,
                toLocationId: inputItem.locationId || undefined,
                quantity: inputItem.returnedQuantity,
                referenceType: 'field_material_request_return',
                referenceId: request.id,
                createdBy: ctx.user?.id || null,
              },
            });

            // Update inventory
            await ctx.prisma.inv_inventory.upsert({
              where: {
                itemId_warehouseId_locationId_batchNumber_serialNumber: {
                  itemId: inputItem.itemId,
                  warehouseId: inputItem.warehouseId,
                  locationId: (inputItem.locationId || null) as any,
                  batchNumber: null as any,
                  serialNumber: null as any,
                },
              },
              create: {
                itemId: inputItem.itemId,
                warehouseId: inputItem.warehouseId,
                locationId: inputItem.locationId,
                quantity: inputItem.returnedQuantity,
                lastMovementDate: new Date(),
              },
              update: {
                quantity: { increment: inputItem.returnedQuantity },
                lastMovementDate: new Date(),
              },
            });
          }

          // Update request item
          await ctx.prisma.fieldMaterialRequestItem.update({
            where: { id: requestItem.id },
            data: {
              returnedQuantity: newReturnedQuantity,
            },
          });
        }

        const updated = await ctx.prisma.fieldMaterialRequest.findUnique({
          where: { id: input.id },
          include: { items: true },
        });

        return updated;
      }),
  },

  // ========== Equipment ==========
  equipment: {
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          equipmentType: z.string().optional(),
          status: z.string().optional(),
          currentHolderId: z.string().nullable().optional(),
          searchTerm: z.string().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const where: any = { businessId };

        if (input.stationId !== undefined) where.stationId = input.stationId;
        if (input.branchId !== undefined) where.branchId = input.branchId;
        if (input.equipmentType) where.equipmentType = input.equipmentType;
        if (input.status) where.status = input.status;
        if (input.currentHolderId !== undefined) where.currentHolderId = input.currentHolderId;
        if (input.searchTerm) {
          where.OR = [
            { equipmentCode: { contains: input.searchTerm, mode: 'insensitive' } },
            { name: { contains: input.searchTerm, mode: 'insensitive' } },
            { brand: { contains: input.searchTerm, mode: 'insensitive' } },
            { model: { contains: input.searchTerm, mode: 'insensitive' } },
            { serialNumber: { contains: input.searchTerm, mode: 'insensitive' } },
          ];
        }

        return ctx.prisma.fieldEquipment.findMany({
          where,
          include: {
            business: true,
            station: true,
            branch: true,
            equipmentMovements: {
              take: 5,
              orderBy: { movementDate: 'desc' },
            },
          },
          orderBy: { createdAt: 'desc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const equipment = await ctx.prisma.fieldEquipment.findFirst({
          where: {
            id: input.id,
            businessId,
          },
          include: {
            business: true,
            station: true,
            branch: true,
            equipmentMovements: {
              orderBy: { movementDate: 'desc' },
              include: {
                equipment: true,
              },
            },
          },
        });

        if (!equipment) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Equipment not found',
          });
        }

        return equipment;
      }),

    create: publicProcedure
      .input(
        z.object({
          equipmentCode: z.string().min(1),
          name: z.string().min(1),
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          equipmentType: z.string(),
          brand: z.string().nullable().optional(),
          model: z.string().nullable().optional(),
          serialNumber: z.string().nullable().optional(),
          status: z.string().optional(),
          description: z.string().nullable().optional(),
          notes: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Check if equipmentCode already exists
        const existing = await ctx.prisma.fieldEquipment.findUnique({
          where: { equipmentCode: input.equipmentCode },
        });

        if (existing) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Equipment code already exists',
          });
        }

        const equipment = await ctx.prisma.fieldEquipment.create({
          data: {
            businessId,
            stationId: input.stationId || null,
            branchId: input.branchId || null,
            equipmentCode: input.equipmentCode,
            name: input.name,
            equipmentType: input.equipmentType,
            brand: input.brand || null,
            model: input.model || null,
            serialNumber: input.serialNumber || null,
            status: input.status || 'available',
            description: input.description || null,
            notes: input.notes || null,
          },
        });

        return equipment;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          name: z.string().min(1).optional(),
          stationId: z.string().nullable().optional(),
          branchId: z.string().nullable().optional(),
          equipmentType: z.string().optional(),
          brand: z.string().nullable().optional(),
          model: z.string().nullable().optional(),
          serialNumber: z.string().nullable().optional(),
          status: z.string().optional(),
          description: z.string().nullable().optional(),
          notes: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
        const { id, ...updateData } = input;

        const existing = await ctx.prisma.fieldEquipment.findFirst({
          where: { id, businessId },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Equipment not found',
          });
        }

        const updated = await ctx.prisma.fieldEquipment.update({
          where: { id },
          data: updateData,
        });

        return updated;
      }),

    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const existing = await ctx.prisma.fieldEquipment.findFirst({
          where: { id: input.id, businessId },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Equipment not found',
          });
        }

        if (existing.status === 'in_use') {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Cannot delete equipment that is in use',
          });
        }

        await ctx.prisma.fieldEquipment.delete({
          where: { id: input.id },
        });

        return { success: true };
      }),

    checkout: publicProcedure
      .input(
        z.object({
          equipmentId: z.string(),
          toHolderId: z.string(),
          toHolderType: z.enum(['worker', 'team']),
          referenceType: z.string().nullable().optional(),
          referenceId: z.string().nullable().optional(),
          expectedReturnDate: z.coerce.date().nullable().optional(),
          notes: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const equipment = await ctx.prisma.fieldEquipment.findFirst({
          where: { id: input.equipmentId, businessId },
        });

        if (!equipment) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Equipment not found',
          });
        }

        if (equipment.status !== 'available') {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Equipment is not available',
          });
        }

        // Update equipment
        const updated = await ctx.prisma.fieldEquipment.update({
          where: { id: input.equipmentId },
          data: {
            status: 'in_use',
            currentHolderId: input.toHolderId,
            holderType: input.toHolderType,
          },
        });

        // Create movement
        const movement = await ctx.prisma.fieldEquipmentMovement.create({
          data: {
            equipmentId: input.equipmentId,
            businessId,
            movementType: 'checkout',
            fromHolderId: null,
            fromHolderType: null,
            toHolderId: input.toHolderId,
            toHolderType: input.toHolderType,
            referenceType: input.referenceType || null,
            referenceId: input.referenceId || null,
            expectedReturnDate: input.expectedReturnDate || null,
            status: 'active',
            notes: input.notes || null,
          },
        });

        return { equipment: updated, movement };
      }),

    return: publicProcedure
      .input(
        z.object({
          equipmentId: z.string(),
          notes: z.string().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const equipment = await ctx.prisma.fieldEquipment.findFirst({
          where: { id: input.equipmentId, businessId },
        });

        if (!equipment) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Equipment not found',
          });
        }

        if (equipment.status !== 'in_use') {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Equipment is not in use',
          });
        }

        // Find active movement
        const activeMovement = await ctx.prisma.fieldEquipmentMovement.findFirst({
          where: {
            equipmentId: input.equipmentId,
            status: 'active',
          },
          orderBy: { movementDate: 'desc' },
        });

        // Update equipment
        const updated = await ctx.prisma.fieldEquipment.update({
          where: { id: input.equipmentId },
          data: {
            status: 'available',
            currentHolderId: null,
            holderType: null,
          },
        });

        // Update movement if exists
        if (activeMovement) {
          await ctx.prisma.fieldEquipmentMovement.update({
            where: { id: activeMovement.id },
            data: {
              status: 'returned',
              actualReturnDate: new Date(),
              notes: input.notes || null,
            },
          });
        }

        return updated;
      }),

    getMovements: publicProcedure
      .input(
        z.object({
          equipmentId: z.string(),
          movementType: z.string().optional(),
          status: z.string().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const where: any = {
          equipmentId: input.equipmentId,
          businessId,
        };

        if (input.movementType) where.movementType = input.movementType;
        if (input.status) where.status = input.status;

        return ctx.prisma.fieldEquipmentMovement.findMany({
          where,
          include: {
            equipment: {
              select: {
                id: true,
                equipmentCode: true,
                name: true,
              },
            },
          },
          orderBy: { movementDate: 'desc' },
        });
      }),
  },

  // ========== Inspections ==========
  inspections: {
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          operationId: z.string().optional(),
          inspectionType: z.string().optional(),
          status: z.string().optional(),
          inspectorId: z.string().optional(),
          searchTerm: z.string().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const where: any = {
          businessId,
        };

        if (input.operationId) where.operationId = input.operationId;
        if (input.inspectionType) where.inspectionType = input.inspectionType;
        if (input.status) where.status = input.status;
        if (input.inspectorId) where.inspectorId = input.inspectorId;
        if (input.searchTerm) {
          where.OR = [
            { inspectionNumber: { contains: input.searchTerm, mode: 'insensitive' } },
            { notes: { contains: input.searchTerm, mode: 'insensitive' } },
          ];
        }

        return ctx.prisma.fieldInspection.findMany({
          where,
          include: {
            operation: {
              select: {
                id: true,
                operationNumber: true,
                title: true,
                operationType: true,
                status: true,
              },
            },
            inspector: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            items: true,
            checklist: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: { inspectionDate: 'desc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const inspection = await ctx.prisma.fieldInspection.findFirst({
          where: {
            id: input.id,
            businessId,
          },
          include: {
            operation: true,
            inspector: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            items: true,
            checklist: true,
          },
        });

        if (!inspection) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Inspection not found',
          });
        }

        return inspection;
      }),

    create: publicProcedure
      .input(
        z.object({
          operationId: z.string(),
          inspectionType: z.enum(['quality', 'safety', 'completion']),
          inspectorId: z.string(),
          inspectionDate: z.coerce.date().optional(),
          checklistId: z.string().optional(),
          items: z
            .array(
              z.object({
                itemName: z.string(),
                checklistItemId: z.string().optional(),
                isPassed: z.boolean().optional(),
                score: z.coerce.number().optional(),
                notes: z.string().optional(),
                photoUrl: z.string().optional(),
              })
            )
            .optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify operation exists
        const operation = await ctx.prisma.fieldOperation.findFirst({
          where: {
            id: input.operationId,
            businessId,
          },
        });

        if (!operation) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Operation not found',
          });
        }

        // Generate inspection number
        const count = await ctx.prisma.fieldInspection.count({
          where: { businessId },
        });
        const inspectionNumber = `INS-${String(count + 1).padStart(6, '0')}`;

        // Create inspection
        const inspection = await ctx.prisma.fieldInspection.create({
          data: {
            businessId,
            operationId: input.operationId,
            inspectionNumber,
            inspectionType: input.inspectionType,
            inspectorId: input.inspectorId,
            inspectionDate: input.inspectionDate || new Date(),
            checklistId: input.checklistId || null,
            notes: input.notes || null,
            status: 'pending',
            items: {
              create: input.items?.map((item) => ({
                itemName: item.itemName,
                checklistItemId: item.checklistItemId || null,
                isPassed: item.isPassed || false,
                score: item.score || null,
                notes: item.notes || null,
                photoUrl: item.photoUrl || null,
              })) || [],
            },
          },
          include: {
            items: true,
          },
        });

        return inspection;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          inspectionType: z.enum(['quality', 'safety', 'completion']).optional(),
          inspectorId: z.string().optional(),
          inspectionDate: z.coerce.date().optional(),
          status: z.enum(['pending', 'passed', 'failed', 'conditional']).optional(),
          overallScore: z.coerce.number().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const existing = await ctx.prisma.fieldInspection.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Inspection not found',
          });
        }

        const updated = await ctx.prisma.fieldInspection.update({
          where: { id: input.id },
          data: {
            inspectionType: input.inspectionType || undefined,
            inspectorId: input.inspectorId || undefined,
            inspectionDate: input.inspectionDate || undefined,
            status: input.status || undefined,
            overallScore: input.overallScore || undefined,
            notes: input.notes !== undefined ? input.notes : undefined,
          },
        });

        return updated;
      }),

    approve: publicProcedure
      .input(
        z.object({
          id: z.string(),
          overallScore: z.coerce.number().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const existing = await ctx.prisma.fieldInspection.findFirst({
          where: {
            id: input.id,
            businessId,
          },
          include: {
            items: true,
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Inspection not found',
          });
        }

        // Calculate overall score if not provided
        let overallScore = input.overallScore;
        if (!overallScore && existing.items.length > 0) {
          const scores = existing.items
            .map((item) => item.score ? Number(item.score) : null)
            .filter((s) => s !== null) as number[];
          if (scores.length > 0) {
            overallScore =
              scores.reduce((sum, score) => sum + score, 0) / scores.length;
          }
        }

        const updated = await ctx.prisma.fieldInspection.update({
          where: { id: input.id },
          data: {
            status: 'passed',
            overallScore: overallScore || undefined,
            notes: input.notes !== undefined ? input.notes : undefined,
          },
        });

        return updated;
      }),

    reject: publicProcedure
      .input(
        z.object({
          id: z.string(),
          notes: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const existing = await ctx.prisma.fieldInspection.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Inspection not found',
          });
        }

        const updated = await ctx.prisma.fieldInspection.update({
          where: { id: input.id },
          data: {
            status: 'failed',
            notes: input.notes,
          },
        });

        return updated;
      }),

    addItem: publicProcedure
      .input(
        z.object({
          inspectionId: z.string(),
          itemName: z.string(),
          checklistItemId: z.string().optional(),
          isPassed: z.boolean().optional(),
          score: z.coerce.number().optional(),
          notes: z.string().optional(),
          photoUrl: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify inspection exists
        const inspection = await ctx.prisma.fieldInspection.findFirst({
          where: {
            id: input.inspectionId,
            businessId,
          },
        });

        if (!inspection) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Inspection not found',
          });
        }

        const item = await ctx.prisma.fieldInspectionItem.create({
          data: {
            inspectionId: input.inspectionId,
            itemName: input.itemName,
            checklistItemId: input.checklistItemId || null,
            isPassed: input.isPassed || false,
            score: input.score || null,
            notes: input.notes || null,
            photoUrl: input.photoUrl || null,
          },
        });

        return item;
      }),

    updateItem: publicProcedure
      .input(
        z.object({
          id: z.string(),
          isPassed: z.boolean().optional(),
          score: z.coerce.number().optional(),
          notes: z.string().optional(),
          photoUrl: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify item exists and belongs to inspection in same business
        const item = await ctx.prisma.fieldInspectionItem.findFirst({
          where: { id: input.id },
          include: {
            inspection: true,
          },
        });

        if (!item || item.inspection.businessId !== businessId) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Inspection item not found',
          });
        }

        const updated = await ctx.prisma.fieldInspectionItem.update({
          where: { id: input.id },
          data: {
            isPassed: input.isPassed !== undefined ? input.isPassed : undefined,
            score: input.score !== undefined ? input.score : undefined,
            notes: input.notes !== undefined ? input.notes : undefined,
            photoUrl: input.photoUrl !== undefined ? input.photoUrl : undefined,
          },
        });

        return updated;
      }),

    deleteItem: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify item exists and belongs to inspection in same business
        const item = await ctx.prisma.fieldInspectionItem.findFirst({
          where: { id: input.id },
          include: {
            inspection: true,
          },
        });

        if (!item || item.inspection.businessId !== businessId) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Inspection item not found',
          });
        }

        await ctx.prisma.fieldInspectionItem.delete({
          where: { id: input.id },
        });

        return { success: true };
      }),
  },

  // ========== Inspection Checklists ==========
  checklists: {
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          operationType: z.string().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const where: any = {
          businessId,
        };

        if (input.operationType) where.operationType = input.operationType;
        if (input.isActive !== undefined) where.isActive = input.isActive;

        return ctx.prisma.fieldInspectionChecklist.findMany({
          where,
          orderBy: { createdAt: 'desc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const checklist = await ctx.prisma.fieldInspectionChecklist.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!checklist) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Checklist not found',
          });
        }

        return checklist;
      }),

    create: publicProcedure
      .input(
        z.object({
          name: z.string(),
          operationType: z.string(),
          items: z.any(), // JSON array
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const checklist = await ctx.prisma.fieldInspectionChecklist.create({
          data: {
            businessId,
            name: input.name,
            operationType: input.operationType,
            items: input.items,
            isActive: input.isActive ?? true,
          },
        });

        return checklist;
      }),

    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          name: z.string().optional(),
          operationType: z.string().optional(),
          items: z.any().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const existing = await ctx.prisma.fieldInspectionChecklist.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Checklist not found',
          });
        }

        const updated = await ctx.prisma.fieldInspectionChecklist.update({
          where: { id: input.id },
          data: {
            name: input.name !== undefined ? input.name : undefined,
            operationType: input.operationType !== undefined ? input.operationType : undefined,
            items: input.items !== undefined ? input.items : undefined,
            isActive: input.isActive !== undefined ? input.isActive : undefined,
          },
        });

        return updated;
      }),

    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const existing = await ctx.prisma.fieldInspectionChecklist.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Checklist not found',
          });
        }

        await ctx.prisma.fieldInspectionChecklist.delete({
          where: { id: input.id },
        });

        return { success: true };
      }),
  },

  // ========== Operation Approvals ==========
  approvals: {
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          operationId: z.string().optional(),
          status: z.string().optional(),
          approverId: z.string().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Get operations for this business first
        const operations = await ctx.prisma.fieldOperation.findMany({
          where: { businessId },
          select: { id: true },
        });
        const operationIds = operations.map((op) => op.id);

        const where: any = {
          operationId: { in: operationIds },
        };

        if (input.operationId) where.operationId = input.operationId;
        if (input.status) where.status = input.status;
        if (input.approverId) where.approverId = input.approverId;

        return ctx.prisma.fieldOperationApproval.findMany({
          where,
          include: {
            operation: {
              select: {
                id: true,
                operationNumber: true,
                title: true,
                operationType: true,
                status: true,
              },
            },
            approver: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        });
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Get operations for this business first
        const operations = await ctx.prisma.fieldOperation.findMany({
          where: { businessId },
          select: { id: true },
        });
        const operationIds = operations.map((op) => op.id);

        const approval = await ctx.prisma.fieldOperationApproval.findFirst({
          where: {
            id: input.id,
            operationId: { in: operationIds },
          },
          include: {
            operation: true,
            approver: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        });

        if (!approval) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Approval not found',
          });
        }

        return approval;
      }),

    create: publicProcedure
      .input(
        z.object({
          operationId: z.string(),
          approvalLevel: z.coerce.number().int(),
          approverId: z.string(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Verify operation exists
        const operation = await ctx.prisma.fieldOperation.findFirst({
          where: {
            id: input.operationId,
            businessId,
          },
        });

        if (!operation) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Operation not found',
          });
        }

        const approval = await ctx.prisma.fieldOperationApproval.create({
          data: {
            operationId: input.operationId,
            approvalLevel: input.approvalLevel,
            approverId: input.approverId,
            status: 'pending',
            notes: input.notes || null,
          },
        });

        return approval;
      }),

    approve: publicProcedure
      .input(
        z.object({
          id: z.string(),
          notes: z.string().optional(),
          signatureUrl: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Get operations for this business first
        const operations = await ctx.prisma.fieldOperation.findMany({
          where: { businessId },
          select: { id: true },
        });
        const operationIds = operations.map((op) => op.id);

        const existing = await ctx.prisma.fieldOperationApproval.findFirst({
          where: {
            id: input.id,
            operationId: { in: operationIds },
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Approval not found',
          });
        }

        const updated = await ctx.prisma.fieldOperationApproval.update({
          where: { id: input.id },
          data: {
            status: 'approved',
            decisionDate: new Date(),
            notes: input.notes !== undefined ? input.notes : undefined,
            signatureUrl: input.signatureUrl !== undefined ? input.signatureUrl : undefined,
          },
        });

        return updated;
      }),

    reject: publicProcedure
      .input(
        z.object({
          id: z.string(),
          notes: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Get operations for this business first
        const operations = await ctx.prisma.fieldOperation.findMany({
          where: { businessId },
          select: { id: true },
        });
        const operationIds = operations.map((op) => op.id);

        const existing = await ctx.prisma.fieldOperationApproval.findFirst({
          where: {
            id: input.id,
            operationId: { in: operationIds },
          },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Approval not found',
          });
        }

        const updated = await ctx.prisma.fieldOperationApproval.update({
          where: { id: input.id },
          data: {
            status: 'rejected',
            decisionDate: new Date(),
            notes: input.notes,
          },
        });

        return updated;
      }),
  },
});


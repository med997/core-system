import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';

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

export const openingBalanceRouter = router({
  // ==================== Opening Balance Entries Management ====================

  // Get all opening balance entries
  findAll: publicProcedure
    .input(
      z.object({
        entryType: z.string().optional(),
        status: z.string().optional(),
        dateFrom: z.date().optional(),
        dateTo: z.date().optional(),
      }).optional()
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const where: any = {
        businessId,
      };

      if (input?.entryType) {
        where.entryType = input.entryType;
      }

      if (input?.status) {
        where.status = input.status;
      }

      if (input?.dateFrom || input?.dateTo) {
        where.entryDate = {};
        if (input.dateFrom) {
          where.entryDate.gte = input.dateFrom;
        }
        if (input.dateTo) {
          where.entryDate.lte = input.dateTo;
        }
      }

      return prisma.coreOpeningBalanceEntry.findMany({
        where,
        include: {
          preparer: {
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
            },
          },
          poster: {
            select: {
              id: true,
              name: true,
            },
          },
          details: {
            include: {
              account: true,
            },
          },
          journalEntry: {
            include: {
              lines: {
                include: {
                  account: true,
                },
              },
            },
          },
        },
        orderBy: { entryDate: 'desc' },
      });
    }),

  // Get one opening balance entry
  findOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const entry = await prisma.coreOpeningBalanceEntry.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          preparer: true,
          approver: true,
          poster: true,
          details: {
            include: {
              account: true,
            },
            orderBy: [
              { debitAmount: 'desc' },
              { creditAmount: 'desc' },
            ],
          },
          journalEntry: {
            include: {
              lines: {
                include: {
                  account: true,
                },
              },
            },
          },
        },
      });

      if (!entry) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Opening balance entry not found',
        });
      }

      return entry;
    }),

  // Create opening balance entry
  create: publicProcedure
    .input(
      z.object({
        entryType: z.enum(['fixed_assets', 'inventory', 'receivables', 'payables', 'cash', 'comprehensive']),
        entryDate: z.date(),
        description: z.string().optional(),
        sourceBatchId: z.string().optional(),
        details: z.array(
          z.object({
            accountId: z.string(),
            debitAmount: z.number().default(0),
            creditAmount: z.number().default(0),
            description: z.string().optional(),
            referenceType: z.string().optional(),
            referenceId: z.string().optional(),
          })
        ),
        preparedBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Validate balance
      const totalDebit = input.details.reduce((sum, d) => sum + (d.debitAmount || 0), 0);
      const totalCredit = input.details.reduce((sum, d) => sum + (d.creditAmount || 0), 0);

      if (Math.abs(totalDebit - totalCredit) > 0.01) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `Opening balance entry is not balanced. Debit: ${totalDebit}, Credit: ${totalCredit}`,
        });
      }

      // Generate entry number
      const year = new Date(input.entryDate).getFullYear();
      const count = await prisma.coreOpeningBalanceEntry.count({
        where: {
          businessId,
          entryDate: {
            gte: new Date(`${year}-01-01`),
            lt: new Date(`${year + 1}-01-01`),
          },
        },
      });
      const entryNumber = `OB-${year}-${String(count + 1).padStart(6, '0')}`;

      return prisma.coreOpeningBalanceEntry.create({
        data: {
          businessId,
          entryNumber,
          entryType: input.entryType,
          entryDate: input.entryDate,
          description: input.description,
          sourceBatchId: input.sourceBatchId,
          totalDebit: totalDebit,
          totalCredit: totalCredit,
          status: 'draft',
          preparedBy: input.preparedBy,
          details: {
            create: input.details.map((detail) => ({
              accountId: detail.accountId,
              debitAmount: detail.debitAmount || 0,
              creditAmount: detail.creditAmount || 0,
              description: detail.description,
              referenceType: detail.referenceType,
              referenceId: detail.referenceId,
            })),
          },
        },
        include: {
          details: {
            include: {
              account: true,
            },
          },
        },
      });
    }),

  // Approve opening balance entry
  approve: publicProcedure
    .input(
      z.object({
        id: z.string(),
        approvedBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const entry = await prisma.coreOpeningBalanceEntry.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!entry) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Opening balance entry not found',
        });
      }

      if (entry.status !== 'draft' && entry.status !== 'pending_approval') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Opening balance entry is not in draft or pending approval status',
        });
      }

      return prisma.coreOpeningBalanceEntry.update({
        where: { id: input.id },
        data: {
          status: 'approved',
          approvedBy: input.approvedBy,
          approvedAt: new Date(),
        },
        include: {
          approver: true,
        },
      });
    }),

  // Post opening balance entry (create journal entry)
  post: publicProcedure
    .input(
      z.object({
        id: z.string(),
        postedBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const entry = await prisma.coreOpeningBalanceEntry.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          details: {
            include: {
              account: true,
            },
          },
        },
      });

      if (!entry) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Opening balance entry not found',
        });
      }

      if (entry.status !== 'approved') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Opening balance entry must be approved before posting',
        });
      }

      if (entry.journalEntryId) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Opening balance entry is already posted',
        });
      }

      return prisma.$transaction(async (tx: any) => {
        // Create journal entry
        const year = new Date(entry.entryDate).getFullYear();
        const count = await tx.coreJournalEntry.count({
          where: {
            businessId: entry.businessId,
            entryDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const entryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

        const journalEntry = await tx.coreJournalEntry.create({
          data: {
            businessId: entry.businessId,
            entryNumber,
            entryDate: entry.entryDate,
            description: entry.description || `قيد افتتاحي: ${entry.entryNumber}`,
            referenceType: 'opening_balance',
            referenceId: entry.id,
            sourceSystem: 'opening_balance',
            totalDebit: entry.totalDebit,
            totalCredit: entry.totalCredit,
            status: 'posted',
            createdBy: input.postedBy,
            postedBy: input.postedBy,
            postedAt: new Date(),
            lines: {
              create: entry.details.map((detail: any) => ({
                accountId: detail.accountId,
                debit: detail.debitAmount,
                credit: detail.creditAmount,
                description: detail.description || `قيد افتتاحي: ${entry.entryNumber}`,
              })),
            },
          },
        });

        // Update opening balance entry
        const updatedEntry = await tx.coreOpeningBalanceEntry.update({
          where: { id: input.id },
          data: {
            status: 'posted',
            postedBy: input.postedBy,
            postedAt: new Date(),
            journalEntryId: journalEntry.id,
          },
        });

        return {
          entry: updatedEntry,
          journalEntry,
        };
      });
    }),

  // Create opening balance entry from import batch (placeholder - would need asset import system)
  createFromImport: publicProcedure
    .input(
      z.object({
        businessId: z.string(),
        batchId: z.string(),
        entryType: z.enum(['fixed_assets', 'inventory', 'receivables', 'payables', 'cash']),
        preparedBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      // This is a placeholder - in a real implementation, you would:
      // 1. Fetch the import batch data
      // 2. Aggregate the data by account
      // 3. Create the opening balance entry with details
      // 4. Link it to the batch

      // For now, return an error indicating this needs to be implemented
      throw new Error('Create from import batch is not yet implemented. Please create the entry manually.');

      // Example structure (commented out):
      /*
      const batch = await prisma.assetImportBatch.findUnique({
        where: { id: input.batchId },
        include: { assets: true }
      });

      // Aggregate by account and create entry
      // ... implementation here
      */
    }),

  // Update opening balance entry (only if draft)
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        entryDate: z.date().optional(),
        description: z.string().optional(),
        details: z.array(
          z.object({
            id: z.string().optional(), // For existing details
            accountId: z.string(),
            debitAmount: z.number().default(0),
            creditAmount: z.number().default(0),
            description: z.string().optional(),
            referenceType: z.string().optional(),
            referenceId: z.string().optional(),
          })
        ).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const entry = await prisma.coreOpeningBalanceEntry.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!entry) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Opening balance entry not found',
        });
      }

      if (entry.status !== 'draft') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Only draft entries can be updated',
        });
      }

      const updateData: any = {};

      if (input.entryDate) {
        updateData.entryDate = input.entryDate;
      }

      if (input.description !== undefined) {
        updateData.description = input.description;
      }

      if (input.details) {
        // Validate balance
        const totalDebit = input.details.reduce((sum, d) => sum + (d.debitAmount || 0), 0);
        const totalCredit = input.details.reduce((sum, d) => sum + (d.creditAmount || 0), 0);

        if (Math.abs(totalDebit - totalCredit) > 0.01) {
          throw new Error(`Opening balance entry is not balanced. Debit: ${totalDebit}, Credit: ${totalCredit}`);
        }

        updateData.totalDebit = totalDebit;
        updateData.totalCredit = totalCredit;

        // Delete existing details and create new ones
        await prisma.coreOpeningBalanceDetail.deleteMany({
          where: { entryId: input.id },
        });

        updateData.details = {
          create: input.details.map((detail) => ({
            accountId: detail.accountId,
            debitAmount: detail.debitAmount || 0,
            creditAmount: detail.creditAmount || 0,
            description: detail.description,
            referenceType: detail.referenceType,
            referenceId: detail.referenceId,
          })),
        };
      }

      return prisma.coreOpeningBalanceEntry.update({
        where: { id: input.id },
        data: updateData,
        include: {
          details: {
            include: {
              account: true,
            },
          },
        },
      });
    }),

  // Delete opening balance entry (only if draft)
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const entry = await prisma.coreOpeningBalanceEntry.findUnique({
        where: { id: input.id },
      });

      if (!entry) {
        throw new Error('Opening balance entry not found');
      }

      if (entry.status !== 'draft') {
        throw new Error('Only draft entries can be deleted');
      }

      return prisma.coreOpeningBalanceEntry.delete({
        where: { id: input.id },
      });
    }),
});


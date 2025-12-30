import { z } from 'zod';
import { router, publicProcedure } from '../trpc';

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

const accountSchema = z.object({
  code: z.string(),
  name: z.string(),
  type: z.string().optional(),
  nature: z.string().optional(),
  level: z.number().optional(),
  isParent: z.boolean().optional(),
  isClearingAccount: z.boolean().optional(),
  linkedPermanentAccountId: z.string().optional(),
  parentId: z.string().optional(),
  businessId: z.string().optional(), // Will be auto-filled from user context
});

export const accountingRouter = router({
  createAccount: publicProcedure
    .input(accountSchema)
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      
      // Get businessId from user context if not provided
      const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
      
      return prisma.coreAccount.create({
        data: {
          code: input.code,
          name: input.name,
          type: input.type,
          nature: input.nature,
          level: input.level,
          isParent: input.isParent,
          isClearingAccount: input.isClearingAccount,
          linkedPermanentAccountId: input.linkedPermanentAccountId,
          parent: input.parentId ? { connect: { id: input.parentId } } : undefined,
          business: { connect: { id: businessId } },
        } as any,
      });
    }),

  findAllAccounts: publicProcedure
    .input(z.object({ businessId: z.string().optional() }).optional())
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      
      // Get businessId from user context if not provided
      const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);
      
      return prisma.coreAccount.findMany({
        where: { businessId }, // Always filter by businessId
        orderBy: { code: 'asc' },
      });
    }),

  getAccountTree: publicProcedure
    .input(z.object({ businessId: z.string().optional() }).optional())
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      
      // Get businessId from user context if not provided
      const businessId = input?.businessId || await getBusinessId(prisma, ctx.user?.id);
      
      return prisma.coreAccount.findMany({
        where: { 
          parentId: null,
          businessId, // Always filter by businessId
        },
        include: {
          children: {
            include: { children: true },
          },
        },
        orderBy: { code: 'asc' },
      });
    }),

  findOneAccount: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      return ctx.prisma.coreAccount.findUnique({
        where: { id: input.id },
      });
    }),

  updateAccount: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: accountSchema.partial(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const updateData: any = { ...input.data };
      delete updateData.businessId;
      delete updateData.parentId;

      if (input.data.parentId) {
        updateData.parent = { connect: { id: input.data.parentId } };
      }

      return ctx.prisma.coreAccount.update({
        where: { id: input.id },
        data: updateData,
      });
    }),

  deleteAccount: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      // Check if account has children
      const children = await ctx.prisma.coreAccount.count({
        where: { parentId: input.id },
      });

      if (children > 0) {
        throw new Error('Cannot delete account with children');
      }

      // Check if account is used in journal entries
      const used = await ctx.prisma.coreJournalLine.count({
        where: { accountId: input.id },
      });

      if (used > 0) {
        throw new Error('Cannot delete account that is used in journal entries');
      }

      return ctx.prisma.coreAccount.delete({
        where: { id: input.id },
      });
    }),

  // Create clearing account from permanent account
  createClearingAccount: publicProcedure
    .input(
      z.object({
        parentId: z.string(), // Permanent account ID
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      // Get parent account
      const parentAccount = await prisma.coreAccount.findUnique({
        where: { id: input.parentId },
      });

      if (!parentAccount) {
        throw new Error('Parent account not found');
      }

      if (parentAccount.isClearingAccount) {
        throw new Error('Cannot create clearing account from another clearing account');
      }

      // Get business ID
      let businessId = input.businessId || parentAccount.businessId;
      if (!businessId) {
        const business = await prisma.coreBusiness.findFirst({
          orderBy: { createdAt: 'asc' },
        });
        if (business) {
          businessId = business.id;
        } else {
          throw new Error('Business not found');
        }
      }

      // Generate clearing account code
      const clearingCode = `${parentAccount.code}-CLR`;

      // Check if clearing account already exists
      const existing = await prisma.coreAccount.findFirst({
        where: {
          code: clearingCode,
          businessId,
        },
      });

      if (existing) {
        throw new Error('Clearing account already exists for this permanent account');
      }

      // Create clearing account
      const clearingAccount = await prisma.coreAccount.create({
        data: {
          businessId,
          code: clearingCode,
          name: `${parentAccount.name} (Clearing)`,
          type: parentAccount.type,
          nature: parentAccount.nature,
          parentId: parentAccount.parentId,
          level: parentAccount.level,
          isClearingAccount: true,
          linkedPermanentAccountId: parentAccount.id,
          isActive: true,
        },
        include: {
          linkedPermanentAccount: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
        },
      });

      return clearingAccount;
    }),

  // Clearing Accounts Management
  clearingAccounts: {
    // Get all clearing accounts
    findAll: publicProcedure
      .input(z.object({ businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        
        // Get businessId from user context if not provided
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        return prisma.coreAccount.findMany({
          where: { 
            isClearingAccount: true,
            businessId, // Always filter by businessId
          },
          include: {
            linkedPermanentAccount: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
          orderBy: { code: 'asc' },
        });
      }),

    // Get clearing account by permanent account
    findByPermanent: publicProcedure
      .input(z.object({ permanentAccountId: z.string() }))
      .query(async ({ input, ctx }) => {
        return ctx.prisma.coreAccount.findFirst({
          where: {
            linkedPermanentAccountId: input.permanentAccountId,
            isClearingAccount: true,
          },
          include: {
            linkedPermanentAccount: true,
          },
        });
      }),

    // Get pending transactions for a clearing account
    getPendingTransactions: publicProcedure
      .input(
        z.object({
          clearingAccountId: z.string(),
          dateFrom: z.date().optional(),
          dateTo: z.date().optional(),
        })
      )
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const where: any = {
          reconciliationStatus: 'pending',
          OR: [
            { debitClearingAccountId: input.clearingAccountId },
            { creditClearingAccountId: input.clearingAccountId },
          ],
        };

        if (input.dateFrom || input.dateTo) {
          where.transactionDate = {};
          if (input.dateFrom) {
            where.transactionDate.gte = input.dateFrom;
          }
          if (input.dateTo) {
            where.transactionDate.lte = input.dateTo;
          }
        }

        return prisma.dailyTransaction.findMany({
          where,
          include: {
            debitClearingAccount: true,
            creditClearingAccount: true,
          },
          orderBy: { transactionDate: 'desc' },
        });
      }),

    // Get clearing account balance summary
    getBalanceSummary: publicProcedure
      .input(z.object({ clearingAccountId: z.string() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;

        const [debitTotal, creditTotal, pendingCount] = await Promise.all([
          prisma.dailyTransaction.aggregate({
            where: {
              debitClearingAccountId: input.clearingAccountId,
              reconciliationStatus: 'pending',
            },
            _sum: { amount: true },
          }),
          prisma.dailyTransaction.aggregate({
            where: {
              creditClearingAccountId: input.clearingAccountId,
              reconciliationStatus: 'pending',
            },
            _sum: { amount: true },
          }),
          prisma.dailyTransaction.count({
            where: {
              OR: [
                { debitClearingAccountId: input.clearingAccountId },
                { creditClearingAccountId: input.clearingAccountId },
              ],
              reconciliationStatus: 'pending',
            },
          }),
        ]);

        return {
          clearingAccountId: input.clearingAccountId,
          pendingDebitTotal: Number(debitTotal._sum.amount || 0),
          pendingCreditTotal: Number(creditTotal._sum.amount || 0),
          netBalance: Number(debitTotal._sum.amount || 0) - Number(creditTotal._sum.amount || 0),
          pendingCount,
        };
      }),
  },

  // Cost Centers Management
  costCenters: {
    // Get all cost centers
    findAll: publicProcedure
      .input(z.object({ businessId: z.string().optional(), branchId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        
        // Get businessId from user context if not provided
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        const where: any = { businessId };
        if (input.branchId) {
          where.branchId = input.branchId;
        }
        
        return prisma.coreCostCenter.findMany({
          where, // Always filter by businessId and optionally branchId
          include: {
            parent: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
            children: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
          orderBy: { code: 'asc' },
        });
      }),

    // Get cost center tree
    getTree: publicProcedure
      .input(z.object({ businessId: z.string().optional() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        
        // Get businessId from user context if not provided
        const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);
        
        return prisma.coreCostCenter.findMany({
          where: { 
            parentId: null,
            businessId, // Always filter by businessId
          },
          include: {
            children: {
              include: { children: true },
            },
          },
          orderBy: { code: 'asc' },
        });
      }),

    // Create cost center
    create: publicProcedure
      .input(
        z.object({
          businessId: z.string(),
          branchId: z.string().optional(),
          stationId: z.string().optional(),
          code: z.string(),
          name: z.string(),
          type: z.string(),
          parentId: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Get branchId from station if not provided
        let branchId = input.branchId;
        if (!branchId && input.stationId) {
          const station = await ctx.prisma.coreStation.findUnique({
            where: { id: input.stationId },
            select: { branchId: true }
          });
          branchId = station?.branchId || undefined;
        }
        
        return ctx.prisma.coreCostCenter.create({
          data: {
            businessId: input.businessId,
            branchId: branchId || undefined,
            stationId: input.stationId,
            code: input.code,
            name: input.name,
            type: input.type,
            parentId: input.parentId,
          },
        });
      }),

    // Update cost center
    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          data: z.object({
            code: z.string().optional(),
            name: z.string().optional(),
            type: z.string().optional(),
            parentId: z.string().optional().nullable(),
            isActive: z.boolean().optional(),
          }),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const updateData: any = { ...input.data };
        if (input.data.parentId === null) {
          updateData.parentId = null;
        } else if (input.data.parentId) {
          updateData.parent = { connect: { id: input.data.parentId } };
          delete updateData.parentId;
        }

        return ctx.prisma.coreCostCenter.update({
          where: { id: input.id },
          data: updateData,
        });
      }),

    // Delete cost center
    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        // Check if has children
        const children = await ctx.prisma.coreCostCenter.count({
          where: { parentId: input.id },
        });

        if (children > 0) {
          throw new Error('Cannot delete cost center with children');
        }

        // Check if used in journal entries
        const used = await ctx.prisma.coreJournalLine.count({
          where: { costCenterId: input.id },
        });

        if (used > 0) {
          throw new Error('Cannot delete cost center that is used in journal entries');
        }

        return ctx.prisma.coreCostCenter.delete({
          where: { id: input.id },
        });
      }),

    // Get cost center by ID
    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        return ctx.prisma.coreCostCenter.findUnique({
          where: { id: input.id },
          include: {
            parent: true,
            children: true,
          },
        });
      }),
  },
});


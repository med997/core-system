import { z } from 'zod';
import { router, publicProcedure } from '../trpc';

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

export const reconciliationReportsRouter = router({
  // Get reconciliation summary report
  getSummary: publicProcedure
    .input(
      z.object({
        dateFrom: z.date().optional(),
        dateTo: z.date().optional(),
        clearingAccountId: z.string().optional(),
      }).optional()
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const where: any = {
        businessId, // Filter by businessId
      };
      if (input?.clearingAccountId) {
        // Verify clearing account belongs to business
        const account = await prisma.coreAccount.findFirst({
          where: {
            id: input.clearingAccountId,
            businessId,
          },
        });

        if (!account) {
          throw new Error('Clearing account not found or does not belong to your business');
        }

        where.OR = [
          { debitClearingAccountId: input.clearingAccountId },
          { creditClearingAccountId: input.clearingAccountId },
        ];
      }

      if (input?.dateFrom || input?.dateTo) {
        where.transactionDate = {};
        if (input.dateFrom) {
          where.transactionDate.gte = input.dateFrom;
        }
        if (input.dateTo) {
          where.transactionDate.lte = input.dateTo;
        }
      }

      const [pending, matched, reconciled] = await Promise.all([
        prisma.dailyTransaction.count({
          where: { ...where, reconciliationStatus: 'pending' },
        }),
        prisma.dailyTransaction.count({
          where: { ...where, reconciliationStatus: 'matched' },
        }),
        prisma.dailyTransaction.count({
          where: { ...where, reconciliationStatus: 'reconciled' },
        }),
      ]);

      const [pendingAmount, matchedAmount, reconciledAmount] = await Promise.all([
        prisma.dailyTransaction.aggregate({
          where: { ...where, reconciliationStatus: 'pending' },
          _sum: { amount: true },
        }),
        prisma.dailyTransaction.aggregate({
          where: { ...where, reconciliationStatus: 'matched' },
          _sum: { amount: true },
        }),
        prisma.dailyTransaction.aggregate({
          where: { ...where, reconciliationStatus: 'reconciled' },
          _sum: { amount: true },
        }),
      ]);

      return {
        summary: {
          pending: {
            count: pending,
            amount: Number(pendingAmount._sum.amount || 0),
          },
          matched: {
            count: matched,
            amount: Number(matchedAmount._sum.amount || 0),
          },
          reconciled: {
            count: reconciled,
            amount: Number(reconciledAmount._sum.amount || 0),
          },
          total: {
            count: pending + matched + reconciled,
            amount:
              Number(pendingAmount._sum.amount || 0) +
              Number(matchedAmount._sum.amount || 0) +
              Number(reconciledAmount._sum.amount || 0),
          },
        },
        reconciliationRate:
          reconciled + matched > 0
            ? ((reconciled + matched) / (pending + matched + reconciled)) * 100
            : 0,
      };
    }),

  // Get reconciliation by account type (revenue/expense)
  getByAccountType: publicProcedure
    .input(
      z.object({
        accountType: z.enum(['revenue', 'expense']),
        dateFrom: z.date().optional(),
        dateTo: z.date().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Get clearing accounts linked to revenue/expense permanent accounts
      const clearingAccounts = await prisma.coreAccount.findMany({
        where: {
          businessId,
          isClearingAccount: true,
          linkedPermanentAccount: {
            type: input.accountType,
          },
        },
        include: {
          linkedPermanentAccount: true,
        },
      });

      const clearingAccountIds = clearingAccounts.map((acc: any) => acc.id);

      const where: any = {
        businessId, // Filter by businessId
        OR: [
          { debitClearingAccountId: { in: clearingAccountIds } },
          { creditClearingAccountId: { in: clearingAccountIds } },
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

      const transactions = await prisma.dailyTransaction.findMany({
        where,
        include: {
          debitClearingAccount: {
            include: {
              linkedPermanentAccount: true,
            },
          },
          creditClearingAccount: {
            include: {
              linkedPermanentAccount: true,
            },
          },
        },
        orderBy: { transactionDate: 'desc' },
      });

      // Group by status
      const grouped = {
        pending: transactions.filter((t: any) => t.reconciliationStatus === 'pending'),
        matched: transactions.filter((t: any) => t.reconciliationStatus === 'matched'),
        reconciled: transactions.filter((t: any) => t.reconciliationStatus === 'reconciled'),
      };

      return {
        accountType: input.accountType,
        clearingAccounts,
        transactions: grouped,
        summary: {
          pending: {
            count: grouped.pending.length,
            amount: grouped.pending.reduce((sum: number, t: any) => sum + Number(t.amount), 0),
          },
          matched: {
            count: grouped.matched.length,
            amount: grouped.matched.reduce((sum: number, t: any) => sum + Number(t.amount), 0),
          },
          reconciled: {
            count: grouped.reconciled.length,
            amount: grouped.reconciled.reduce((sum: number, t: any) => sum + Number(t.amount), 0),
          },
        },
      };
    }),

  // Get reconciliation groups report
  getGroupsReport: publicProcedure
    .input(
      z.object({
        dateFrom: z.date().optional(),
        dateTo: z.date().optional(),
        status: z.enum(['matched', 'reconciled']).optional(),
      }).optional()
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const where: any = {
        transactions: {
          some: {
            businessId, // Filter groups that have transactions from this business
          },
        },
      };
      
      if (input?.status) {
        where.status = input.status;
      }

      if (input?.dateFrom || input?.dateTo) {
        where.createdAt = {};
        if (input.dateFrom) {
          where.createdAt.gte = input.dateFrom;
        }
        if (input.dateTo) {
          where.createdAt.lte = input.dateTo;
        }
      }

      const groups = await prisma.flexibleReconciliationGroup.findMany({
        where,
        include: {
          transactions: {
            include: {
              debitClearingAccount: {
                include: {
                  linkedPermanentAccount: true,
                },
              },
              creditClearingAccount: {
                include: {
                  linkedPermanentAccount: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const summary = {
        totalGroups: groups.length,
        totalAmount: groups.reduce((sum: number, g: any) => sum + Number(g.totalDebit), 0),
        matchedGroups: groups.filter((g: any) => g.status === 'matched').length,
        reconciledGroups: groups.filter((g: any) => g.status === 'reconciled').length,
      };

      return {
        groups,
        summary,
      };
    }),

  // Get aging report for pending transactions
  getAgingReport: publicProcedure
    .input(
      z.object({
        clearingAccountId: z.string().optional(),
        asOfDate: z.date().default(new Date()),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const where: any = {
        reconciliationStatus: 'pending',
        transactionDate: { lte: input.asOfDate },
      };

      if (input.clearingAccountId) {
        where.OR = [
          { debitClearingAccountId: input.clearingAccountId },
          { creditClearingAccountId: input.clearingAccountId },
        ];
      }

      const transactions = await prisma.dailyTransaction.findMany({
        where,
        include: {
          debitClearingAccount: true,
          creditClearingAccount: true,
        },
      });

      const now = input.asOfDate.getTime();
      const agingBuckets = {
        '0-30': [] as any[],
        '31-60': [] as any[],
        '61-90': [] as any[],
        '91+': [] as any[],
      };

      transactions.forEach((transaction: any) => {
        const daysDiff = Math.floor((now - transaction.transactionDate.getTime()) / (1000 * 60 * 60 * 24));
        const amount = Number(transaction.amount);

        if (daysDiff <= 30) {
          agingBuckets['0-30'].push(transaction);
        } else if (daysDiff <= 60) {
          agingBuckets['31-60'].push(transaction);
        } else if (daysDiff <= 90) {
          agingBuckets['61-90'].push(transaction);
        } else {
          agingBuckets['91+'].push(transaction);
        }
      });

      return {
        asOfDate: input.asOfDate,
        agingBuckets: {
          '0-30': {
            count: agingBuckets['0-30'].length,
            amount: agingBuckets['0-30'].reduce((sum, t) => sum + Number(t.amount), 0),
            transactions: agingBuckets['0-30'],
          },
          '31-60': {
            count: agingBuckets['31-60'].length,
            amount: agingBuckets['31-60'].reduce((sum, t) => sum + Number(t.amount), 0),
            transactions: agingBuckets['31-60'],
          },
          '61-90': {
            count: agingBuckets['61-90'].length,
            amount: agingBuckets['61-90'].reduce((sum, t) => sum + Number(t.amount), 0),
            transactions: agingBuckets['61-90'],
          },
          '91+': {
            count: agingBuckets['91+'].length,
            amount: agingBuckets['91+'].reduce((sum, t) => sum + Number(t.amount), 0),
            transactions: agingBuckets['91+'],
          },
        },
        total: {
          count: transactions.length,
          amount: transactions.reduce((sum: number, t: any) => sum + Number(t.amount), 0),
        },
      };
    }),
});


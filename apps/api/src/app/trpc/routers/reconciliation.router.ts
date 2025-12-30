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

export const reconciliationRouter = router({
  addToBasket: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        transactionId: z.string(),
        side: z.enum(['debit', 'credit']),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const transaction = await ctx.prisma.dailyTransaction.findFirst({
        where: {
          id: input.transactionId,
          OR: [
            { debitClearingAccount: { businessId } },
            { creditClearingAccount: { businessId } },
          ],
        },
      });
      
      if (!transaction) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Transaction not found',
        });
      }
      if (transaction.reconciliationStatus !== 'pending') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Transaction already reconciled or matched',
        });
      }

      const clearingAccountId =
        input.side === 'debit'
          ? transaction.debitClearingAccountId
          : transaction.creditClearingAccountId;

      return ctx.prisma.reconciliationBasket.upsert({
        where: {
          userId_transactionId: {
            userId: input.userId,
            transactionId: input.transactionId,
          },
        },
        create: {
          userId: input.userId,
          transactionId: input.transactionId,
          side: input.side,
          amount: transaction.amount,
          clearingAccountId,
        },
        update: {
          side: input.side,
          clearingAccountId,
        },
      });
    }),

  getBasket: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ input, ctx }) => {
      const items = await ctx.prisma.reconciliationBasket.findMany({
        where: { userId: input.userId },
        include: { transaction: true, clearingAccount: true },
      });

      const totalDebit = items
        .filter((i) => i.side === 'debit')
        .reduce((sum, item) => sum + Number(item.amount), 0);
      const totalCredit = items
        .filter((i) => i.side === 'credit')
        .reduce((sum, item) => sum + Number(item.amount), 0);

      return {
        items,
        totalDebit,
        totalCredit,
        difference: totalDebit - totalCredit,
        isBalanced:
          Math.abs(totalDebit - totalCredit) < 0.01 && items.length > 0,
      };
    }),

  clearBasket: publicProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      return ctx.prisma.reconciliationBasket.deleteMany({
        where: { userId: input.userId },
      });
    }),

  removeFromBasket: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        transactionId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return ctx.prisma.reconciliationBasket.delete({
        where: {
          userId_transactionId: {
            userId: input.userId,
            transactionId: input.transactionId,
          },
        },
      });
    }),

  getPendingTransactions: publicProcedure.query(async ({ ctx }) => {
    const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
    
    return ctx.prisma.dailyTransaction.findMany({
      where: {
        OR: [
          { debitClearingAccount: { businessId } },
          { creditClearingAccount: { businessId } },
        ],
        reconciliationStatus: 'pending',
      },
      orderBy: { transactionDate: 'desc' },
    });
  }),

  executeMatch: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const basket = await ctx.prisma.reconciliationBasket.findMany({
        where: { userId: input.userId },
        include: { transaction: true },
      });

      const totalDebit = basket
        .filter((i) => i.side === 'debit')
        .reduce((sum, item) => sum + Number(item.amount), 0);
      const totalCredit = basket
        .filter((i) => i.side === 'credit')
        .reduce((sum, item) => sum + Number(item.amount), 0);

      const difference = totalDebit - totalCredit;
      const isBalanced =
        Math.abs(difference) < 0.01 && basket.length > 0;

      if (!isBalanced) {
        throw new Error(
          `Basket is not balanced. Difference: ${difference}`
        );
      }

      return ctx.prisma.$transaction(async (tx) => {
        const group = await tx.flexibleReconciliationGroup.create({
          data: {
            totalDebit,
            totalCredit,
            status: 'matched',
            createdBy: input.userId,
            notes: input.notes,
          },
        });

        const transactionIds = basket.map((i) => i.transactionId);
        await tx.dailyTransaction.updateMany({
          where: { id: { in: transactionIds } },
          data: {
            reconciliationStatus: 'matched',
            reconciliationId: group.id,
          },
        });

        await tx.reconciliationBasket.deleteMany({
          where: { userId: input.userId },
        });

        return group;
      });
    }),

  // Create reconciliation session
  createSession: publicProcedure
    .input(
      z.object({
        sessionName: z.string(),
        sessionDate: z.date().default(new Date()),
        leftClearingAccountId: z.string(),
        rightClearingAccountId: z.string(),
        periodStart: z.date(),
        periodEnd: z.date(),
        createdBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Verify clearing accounts belong to business
      const [leftAccount, rightAccount] = await Promise.all([
        prisma.coreAccount.findFirst({
          where: {
            id: input.leftClearingAccountId,
            businessId,
          },
        }),
        prisma.coreAccount.findFirst({
          where: {
            id: input.rightClearingAccountId,
            businessId,
          },
        }),
      ]);

      if (!leftAccount || !rightAccount) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'One or both clearing accounts not found or do not belong to your business',
        });
      }

      // Count transactions for each side
      const leftTransactions = await prisma.dailyTransaction.count({
        where: {
          businessId,
          debitClearingAccountId: input.leftClearingAccountId,
          reconciliationStatus: 'pending',
          transactionDate: {
            gte: input.periodStart,
            lte: input.periodEnd,
          },
        },
      });

      const rightTransactions = await prisma.dailyTransaction.count({
        where: {
          businessId,
          creditClearingAccountId: input.rightClearingAccountId,
          reconciliationStatus: 'pending',
          transactionDate: {
            gte: input.periodStart,
            lte: input.periodEnd,
          },
        },
      });

      // Calculate totals
      const leftTotal = await prisma.dailyTransaction.aggregate({
        where: {
          businessId,
          debitClearingAccountId: input.leftClearingAccountId,
          reconciliationStatus: 'pending',
          transactionDate: {
            gte: input.periodStart,
            lte: input.periodEnd,
          },
        },
        _sum: { amount: true },
      });

      const rightTotal = await prisma.dailyTransaction.aggregate({
        where: {
          businessId,
          creditClearingAccountId: input.rightClearingAccountId,
          reconciliationStatus: 'pending',
          transactionDate: {
            gte: input.periodStart,
            lte: input.periodEnd,
          },
        },
        _sum: { amount: true },
      });

      // Note: We don't have reconciliation_sessions table yet, so we'll use a simple approach
      // In a full implementation, you'd create a session record here
      return {
        id: 'session-' + Date.now(),
        sessionName: input.sessionName,
        sessionDate: input.sessionDate,
        leftClearingAccountId: input.leftClearingAccountId,
        rightClearingAccountId: input.rightClearingAccountId,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        totalLeftTransactions: leftTransactions,
        totalRightTransactions: rightTransactions,
        totalLeftAmount: Number(leftTotal._sum.amount || 0),
        totalRightAmount: Number(rightTotal._sum.amount || 0),
        status: 'in_progress',
        createdBy: input.createdBy,
        createdAt: new Date(),
      };
    }),

  // Auto match transactions
  autoMatch: publicProcedure
    .input(
      z.object({
        leftClearingAccountId: z.string(),
        rightClearingAccountId: z.string(),
        dateFrom: z.date(),
        dateTo: z.date(),
        matchBy: z.enum(['amount', 'amount_and_date', 'amount_and_reference']).default('amount'),
        tolerance: z.number().default(0.01),
        userId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Verify clearing accounts belong to business
      const [leftAccount, rightAccount] = await Promise.all([
        prisma.coreAccount.findFirst({
          where: {
            id: input.leftClearingAccountId,
            businessId,
          },
        }),
        prisma.coreAccount.findFirst({
          where: {
            id: input.rightClearingAccountId,
            businessId,
          },
        }),
      ]);

      if (!leftAccount || !rightAccount) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'One or both clearing accounts not found or do not belong to your business',
        });
      }

      // Get pending transactions from both sides
      const leftTransactions = await prisma.dailyTransaction.findMany({
        where: {
          businessId,
          debitClearingAccountId: input.leftClearingAccountId,
          reconciliationStatus: 'pending',
          transactionDate: {
            gte: input.dateFrom,
            lte: input.dateTo,
          },
        },
        orderBy: { transactionDate: 'asc' },
      });

      const rightTransactions = await prisma.dailyTransaction.findMany({
        where: {
          businessId,
          creditClearingAccountId: input.rightClearingAccountId,
          reconciliationStatus: 'pending',
          transactionDate: {
            gte: input.dateFrom,
            lte: input.dateTo,
          },
        },
        orderBy: { transactionDate: 'asc' },
      });

      const matches: Array<{ leftId: string; rightId: string; amount: number }> = [];
      const matchedLeftIds = new Set<string>();
      const matchedRightIds = new Set<string>();

      // Match transactions
      for (const left of leftTransactions) {
        if (matchedLeftIds.has(left.id)) continue;

        for (const right of rightTransactions) {
          if (matchedRightIds.has(right.id)) continue;

          let isMatch = false;

          if (input.matchBy === 'amount') {
            isMatch = Math.abs(Number(left.amount) - Number(right.amount)) <= input.tolerance;
          } else if (input.matchBy === 'amount_and_date') {
            const amountMatch = Math.abs(Number(left.amount) - Number(right.amount)) <= input.tolerance;
            const dateMatch = Math.abs(left.transactionDate.getTime() - right.transactionDate.getTime()) <= 3 * 24 * 60 * 60 * 1000; // 3 days tolerance
            isMatch = amountMatch && dateMatch;
          } else if (input.matchBy === 'amount_and_reference') {
            const amountMatch = Math.abs(Number(left.amount) - Number(right.amount)) <= input.tolerance;
            const refMatch = left.referenceNumber && right.referenceNumber && left.referenceNumber === right.referenceNumber;
            isMatch = amountMatch && refMatch;
          }

          if (isMatch) {
            matches.push({
              leftId: left.id,
              rightId: right.id,
              amount: Number(left.amount),
            });
            matchedLeftIds.add(left.id);
            matchedRightIds.add(right.id);
            break;
          }
        }
      }

      // Create reconciliation groups for matched transactions
      const createdGroups = [];
      for (const match of matches) {
        const group = await prisma.flexibleReconciliationGroup.create({
          data: {
            totalDebit: match.amount,
            totalCredit: match.amount,
            status: 'matched',
            createdBy: input.userId,
            notes: 'Auto-matched',
          },
        });

        await prisma.dailyTransaction.updateMany({
          where: { id: { in: [match.leftId, match.rightId] } },
          data: {
            reconciliationStatus: 'matched',
            reconciliationId: group.id,
          },
        });

        createdGroups.push(group);
      }

      return {
        matchesFound: matches.length,
        groupsCreated: createdGroups.length,
        groups: createdGroups,
      };
    }),

  // Get reconciliation groups
  getGroups: publicProcedure
    .input(
      z.object({
        sessionId: z.string().optional(),
        status: z.string().optional(),
        dateFrom: z.date().optional(),
        dateTo: z.date().optional(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const where: any = {};
      if (input.sessionId) {
        where.sessionId = input.sessionId;
      }
      if (input.status) {
        where.status = input.status;
      }

      const [groups, total] = await Promise.all([
        prisma.flexibleReconciliationGroup.findMany({
          where,
          include: {
            transactions: {
              include: {
                debitClearingAccount: true,
                creditClearingAccount: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: input.limit,
          skip: input.offset,
        }),
        prisma.flexibleReconciliationGroup.count({ where }),
      ]);

      return {
        groups,
        total,
      };
    }),

  // Post reconciled transactions (create journal entries)
  postReconciled: publicProcedure
    .input(
      z.object({
        groupId: z.string(),
        postedBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Verify group belongs to business through transactions
      const group = await prisma.flexibleReconciliationGroup.findFirst({
        where: {
          id: input.groupId,
          transactions: {
            some: {
              businessId, // At least one transaction must belong to business
            },
          },
        },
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
      });

      if (!group) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Reconciliation group not found',
        });
      }

      // Verify all transactions belong to business
      const allTransactionsBelongToBusiness = group.transactions.every(
        (t: any) => t.businessId === businessId
      );

      if (!allTransactionsBelongToBusiness) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Reconciliation group contains transactions from different business',
        });
      }

      if (group.status !== 'matched') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Only matched groups can be posted',
        });
      }

      // Create journal entry for each transaction pair
      const journalEntries = [];
      for (const transaction of group.transactions) {
        const debitAccount = transaction.debitClearingAccount.linkedPermanentAccount || transaction.debitClearingAccount;
        const creditAccount = transaction.creditClearingAccount.linkedPermanentAccount || transaction.creditClearingAccount;

        if (!debitAccount || !creditAccount) {
          continue; // Skip if no permanent account linked
        }

        // Generate entry number
        const year = new Date().getFullYear();
        const count = await prisma.coreJournalEntry.count({
          where: {
            businessId,
            entryDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const entryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

        const journalEntry = await prisma.coreJournalEntry.create({
          data: {
            businessId: debitAccount.businessId,
            entryNumber,
            entryDate: transaction.transactionDate,
            description: `Reconciliation: ${transaction.description || 'Matched transaction'}`,
            referenceType: 'reconciliation',
            referenceId: group.id,
            sourceSystem: 'reconciliation',
            totalDebit: transaction.amount,
            totalCredit: transaction.amount,
            status: 'posted',
            createdBy: input.postedBy,
            postedBy: input.postedBy,
            postedAt: new Date(),
            lines: {
              create: [
                {
                  accountId: debitAccount.id,
                  debit: transaction.amount,
                  credit: 0,
                  description: transaction.description,
                },
                {
                  accountId: creditAccount.id,
                  debit: 0,
                  credit: transaction.amount,
                  description: transaction.description,
                },
              ],
            },
          },
        });

        journalEntries.push(journalEntry);
      }

      // Update group status
      await prisma.flexibleReconciliationGroup.update({
        where: { id: input.groupId },
        data: {
          status: 'reconciled',
          reconciledBy: input.postedBy,
          reconciledAt: new Date(),
        },
      });

      // Update transaction status (only for this business)
      await prisma.dailyTransaction.updateMany({
        where: {
          reconciliationId: input.groupId,
          businessId, // Only update transactions from this business
        },
        data: {
          reconciliationStatus: 'reconciled',
        },
      });

      return {
        groupId: input.groupId,
        journalEntriesCreated: journalEntries.length,
        journalEntries,
      };
    }),

  // Get pending transactions by clearing account
  getPendingByAccount: publicProcedure
    .input(
      z.object({
        clearingAccountId: z.string(),
        dateFrom: z.date().optional(),
        dateTo: z.date().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Verify clearing account belongs to business
      const account = await prisma.coreAccount.findFirst({
        where: {
          id: input.clearingAccountId,
          businessId,
        },
      });

      if (!account) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Clearing account not found or does not belong to your business',
        });
      }

      const where: any = {
        businessId,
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

  // Specialized Revenue Reconciliation
  reconcileRevenue: publicProcedure
    .input(
      z.object({
        revenueClearingAccountId: z.string(),
        dateFrom: z.date(),
        dateTo: z.date(),
        userId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Get revenue clearing account and its linked permanent account
      const revenueAccount = await prisma.coreAccount.findFirst({
        where: {
          id: input.revenueClearingAccountId,
          businessId,
        },
        include: {
          linkedPermanentAccount: true,
        },
      });

      if (!revenueAccount || !revenueAccount.isClearingAccount) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Invalid revenue clearing account or does not belong to your business',
        });
      }

      // Get pending revenue transactions
      const revenueTransactions = await prisma.dailyTransaction.findMany({
        where: {
          businessId,
          creditClearingAccountId: input.revenueClearingAccountId,
          reconciliationStatus: 'pending',
          transactionDate: {
            gte: input.dateFrom,
            lte: input.dateTo,
          },
        },
        orderBy: { transactionDate: 'asc' },
      });

      // Create reconciliation groups for revenue
      const groups = [];
      for (const transaction of revenueTransactions) {
        const group = await prisma.flexibleReconciliationGroup.create({
          data: {
            totalDebit: 0,
            totalCredit: transaction.amount,
            status: 'matched',
            createdBy: input.userId,
            notes: `Revenue reconciliation: ${transaction.description || ''}`,
          },
        });

        await prisma.dailyTransaction.update({
          where: { id: transaction.id },
          data: {
            reconciliationStatus: 'matched',
            reconciliationId: group.id,
          },
        });

        groups.push(group);
      }

      return {
        type: 'revenue',
        transactionsProcessed: revenueTransactions.length,
        groupsCreated: groups.length,
        groups,
      };
    }),

  // Specialized Expense Reconciliation
  reconcileExpense: publicProcedure
    .input(
      z.object({
        expenseClearingAccountId: z.string(),
        dateFrom: z.date(),
        dateTo: z.date(),
        userId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Get expense clearing account
      const expenseAccount = await prisma.coreAccount.findFirst({
        where: {
          id: input.expenseClearingAccountId,
          businessId,
        },
        include: {
          linkedPermanentAccount: true,
        },
      });

      if (!expenseAccount || !expenseAccount.isClearingAccount) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Invalid expense clearing account or does not belong to your business',
        });
      }

      // Get pending expense transactions
      const expenseTransactions = await prisma.dailyTransaction.findMany({
        where: {
          businessId,
          debitClearingAccountId: input.expenseClearingAccountId,
          reconciliationStatus: 'pending',
          transactionDate: {
            gte: input.dateFrom,
            lte: input.dateTo,
          },
        },
        orderBy: { transactionDate: 'asc' },
      });

      // Create reconciliation groups for expenses
      const groups = [];
      for (const transaction of expenseTransactions) {
        const group = await prisma.flexibleReconciliationGroup.create({
          data: {
            totalDebit: transaction.amount,
            totalCredit: 0,
            status: 'matched',
            createdBy: input.userId,
            notes: `Expense reconciliation: ${transaction.description || ''}`,
          },
        });

        await prisma.dailyTransaction.update({
          where: { id: transaction.id },
          data: {
            reconciliationStatus: 'matched',
            reconciliationId: group.id,
          },
        });

        groups.push(group);
      }

      return {
        type: 'expense',
        transactionsProcessed: expenseTransactions.length,
        groupsCreated: groups.length,
        groups,
      };
    }),
});


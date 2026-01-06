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

export const financialReportsRouter = router({
  // Trial Balance - ميزان المراجعة
  trialBalance: publicProcedure
    .input(
      z.object({
        dateFrom: z.date().optional(),
        dateTo: z.date(),
        includeZeroBalances: z.boolean().default(false),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Get all accounts with their balances
      const accounts = await prisma.coreAccount.findMany({
        where: {
          businessId,
          isActive: true,
        },
        include: {
          journalLines: {
            where: {
              journalEntry: {
                status: 'posted',
                entryDate: {
                  lte: input.dateTo,
                  ...(input.dateFrom ? { gte: input.dateFrom } : {}),
                },
              },
            },
          },
        },
      });

      // Calculate balances for each account
      const trialBalance = accounts
        .map((account: any) => {
          let debitTotal = 0;
          let creditTotal = 0;

          account.journalLines.forEach((line: any) => {
            debitTotal += Number(line.debit);
            creditTotal += Number(line.credit);
          });

          // Calculate balance based on account nature
          let balance = 0;
          if (account.nature === 'debit') {
            balance = debitTotal - creditTotal;
          } else {
            balance = creditTotal - debitTotal;
          }

          return {
            accountId: account.id,
            accountCode: account.code,
            accountName: account.name,
            accountType: account.type,
            nature: account.nature,
            debitTotal,
            creditTotal,
            balance,
          };
        })
        .filter((item: any) => {
          if (input.includeZeroBalances) {
            return true;
          }
          return Math.abs(item.balance) > 0.01 || item.debitTotal > 0 || item.creditTotal > 0;
        })
        .sort((a: any, b: any) => a.accountCode.localeCompare(b.accountCode));

      // Calculate totals
      const totals = trialBalance.reduce(
        (acc: any, item: any) => {
          acc.totalDebit += item.debitTotal;
          acc.totalCredit += item.creditTotal;
          return acc;
        },
        { totalDebit: 0, totalCredit: 0 }
      );

      return {
        dateFrom: input.dateFrom,
        dateTo: input.dateTo,
        accounts: trialBalance,
        totals,
        isBalanced: Math.abs(totals.totalDebit - totals.totalCredit) < 0.01,
      };
    }),

  // Journal Book - دفتر اليومية
  journalBook: publicProcedure
    .input(
      z.object({
        dateFrom: z.date(),
        dateTo: z.date(),
        status: z.enum(['draft', 'posted', 'void']).optional(),
        limit: z.number().default(100),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      try {
        const where: any = {
          businessId,
          entryDate: {
            gte: input.dateFrom,
            lte: input.dateTo,
          },
        };

        if (input.status) {
          where.status = input.status;
        }

        const [entries, total] = await Promise.all([
          prisma.coreJournalEntry.findMany({
            where,
            include: {
              lines: {
                include: {
                  account: {
                    select: {
                      id: true,
                      code: true,
                      name: true,
                    },
                  },
                  costCenter: {
                    select: {
                      id: true,
                      code: true,
                      name: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              entryDate: 'asc',
            },
            take: input.limit,
            skip: input.offset,
          }),
          prisma.coreJournalEntry.count({ where }),
        ]);

        // Format entries to ensure all fields are properly serialized
        const formattedEntries = entries.map((entry: any) => ({
          ...entry,
          entryDate: entry.entryDate,
          lines: entry.lines.map((line: any) => ({
            ...line,
            debit: Number(line.debit),
            credit: Number(line.credit),
            account: line.account || null,
            costCenter: line.costCenter || null,
          })),
        }));

        return {
          entries: formattedEntries,
          total,
          dateFrom: input.dateFrom,
          dateTo: input.dateTo,
        };
      } catch (error: any) {
        console.error('Error in journalBook:', error);
        console.error('Error stack:', error.stack);
        throw new Error(`Failed to load journal book: ${error.message || 'Unknown error'}`);
      }
    }),

  // General Ledger - دفتر الأستاذ
  generalLedger: publicProcedure
    .input(
      z.object({
        accountId: z.string(),
        dateFrom: z.date().optional(),
        dateTo: z.date(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Get account and verify it belongs to business
      const account = await prisma.coreAccount.findFirst({
        where: {
          id: input.accountId,
          businessId,
        },
      });

      if (!account) {
        throw new Error('Account not found');
      }

      // Get opening balance (before dateFrom if specified)
      let openingBalance = 0;
      if (input.dateFrom) {
        const openingLines = await prisma.coreJournalLine.findMany({
          where: {
            accountId: input.accountId,
            journalEntry: {
              status: 'posted',
              entryDate: {
                lt: input.dateFrom,
              },
            },
          },
        });

        openingLines.forEach((line: any) => {
          if (account.nature === 'debit') {
            openingBalance += Number(line.debit) - Number(line.credit);
          } else {
            openingBalance += Number(line.credit) - Number(line.debit);
          }
        });
      }

      // Get transactions in the period
      const where: any = {
        accountId: input.accountId,
        journalEntry: {
          status: 'posted',
          entryDate: {
            lte: input.dateTo,
            ...(input.dateFrom ? { gte: input.dateFrom } : {}),
          },
        },
      };

      const lines = await prisma.coreJournalLine.findMany({
        where,
        include: {
          journalEntry: {
            select: {
              id: true,
              entryNumber: true,
              entryDate: true,
              description: true,
              referenceType: true,
              referenceId: true,
            },
          },
        },
        orderBy: {
          journalEntry: {
            entryDate: 'asc',
          },
        },
      });

      // Calculate running balance
      let runningBalance = openingBalance;
      const transactions = lines.map((line: any) => {
        let debit = 0;
        let credit = 0;

        if (account.nature === 'debit') {
          debit = Number(line.debit);
          credit = Number(line.credit);
          runningBalance += debit - credit;
        } else {
          debit = Number(line.debit);
          credit = Number(line.credit);
          runningBalance += credit - debit;
        }

        return {
          id: line.id,
          entryNumber: line.journalEntry.entryNumber,
          entryDate: line.journalEntry.entryDate,
          description: line.description || line.journalEntry.description,
          referenceType: line.journalEntry.referenceType,
          referenceId: line.journalEntry.referenceId,
          debit,
          credit,
          balance: runningBalance,
        };
      });

      return {
        account: {
          id: account.id,
          code: account.code,
          name: account.name,
          type: account.type,
          nature: account.nature,
        },
        dateFrom: input.dateFrom,
        dateTo: input.dateTo,
        openingBalance,
        closingBalance: runningBalance,
        transactions,
      };
    }),

  // Account Statement - كشف حساب
  accountStatement: publicProcedure
    .input(
      z.object({
        accountId: z.string(),
        dateFrom: z.date(),
        dateTo: z.date(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Get account and verify it belongs to business
      const account = await prisma.coreAccount.findFirst({
        where: {
          id: input.accountId,
          businessId,
        },
      });

      if (!account) {
        throw new Error('Account not found');
      }

      // Get opening balance
      const openingLines = await prisma.coreJournalLine.findMany({
        where: {
          accountId: input.accountId,
          journalEntry: {
            status: 'posted',
            entryDate: {
              lt: input.dateFrom,
            },
          },
        },
      });

      let openingBalance = 0;
      openingLines.forEach((line: any) => {
        if (account.nature === 'debit') {
          openingBalance += Number(line.debit) - Number(line.credit);
        } else {
          openingBalance += Number(line.credit) - Number(line.debit);
        }
      });

      // Get transactions in period
      const lines = await prisma.coreJournalLine.findMany({
        where: {
          accountId: input.accountId,
          journalEntry: {
            status: 'posted',
            entryDate: {
              gte: input.dateFrom,
              lte: input.dateTo,
            },
          },
        },
        include: {
          journalEntry: {
            select: {
              id: true,
              entryNumber: true,
              entryDate: true,
              description: true,
              referenceType: true,
              referenceId: true,
            },
          },
        },
        orderBy: {
          journalEntry: {
            entryDate: 'asc',
          },
        },
      });

      let runningBalance = openingBalance;
      const transactions = lines.map((line: any) => {
        const debit = Number(line.debit);
        const credit = Number(line.credit);

        if (account.nature === 'debit') {
          runningBalance += debit - credit;
        } else {
          runningBalance += credit - debit;
        }

        return {
          id: line.id,
          entryNumber: line.journalEntry.entryNumber,
          entryDate: line.journalEntry.entryDate,
          description: line.description || line.journalEntry.description,
          referenceType: line.journalEntry.referenceType,
          referenceId: line.journalEntry.referenceId,
          debit,
          credit,
          balance: runningBalance,
        };
      });

      // Calculate totals
      const totals = transactions.reduce(
        (acc: any, t: any) => {
          acc.totalDebit += t.debit;
          acc.totalCredit += t.credit;
          return acc;
        },
        { totalDebit: 0, totalCredit: 0 }
      );

      return {
        account: {
          id: account.id,
          code: account.code,
          name: account.name,
          type: account.type,
          nature: account.nature,
        },
        dateFrom: input.dateFrom,
        dateTo: input.dateTo,
        openingBalance,
        closingBalance: runningBalance,
        transactions,
        totals,
      };
    }),

  // Income Statement - قائمة الدخل
  incomeStatement: publicProcedure
    .input(
      z.object({
        dateFrom: z.date(),
        dateTo: z.date(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Get revenue accounts
      const revenueAccounts = await prisma.coreAccount.findMany({
        where: {
          businessId,
          type: 'revenue',
          isActive: true,
        },
        include: {
          journalLines: {
            where: {
              journalEntry: {
                status: 'posted',
                entryDate: {
                  gte: input.dateFrom,
                  lte: input.dateTo,
                },
              },
            },
          },
        },
      });

      // Get expense accounts
      const expenseAccounts = await prisma.coreAccount.findMany({
        where: {
          businessId,
          type: 'expense',
          isActive: true,
        },
        include: {
          journalLines: {
            where: {
              journalEntry: {
                status: 'posted',
                entryDate: {
                  gte: input.dateFrom,
                  lte: input.dateTo,
                },
              },
            },
          },
        },
      });

      // Calculate revenues
      let totalRevenue = 0;
      const revenues = revenueAccounts.map((account: any) => {
        let amount = 0;
        account.journalLines.forEach((line: any) => {
          amount += Number(line.credit) - Number(line.debit);
        });
        totalRevenue += amount;
        return {
          accountCode: account.code,
          accountName: account.name,
          amount,
        };
      });

      // Calculate expenses
      let totalExpenses = 0;
      const expenses = expenseAccounts.map((account: any) => {
        let amount = 0;
        account.journalLines.forEach((line: any) => {
          amount += Number(line.debit) - Number(line.credit);
        });
        totalExpenses += amount;
        return {
          accountCode: account.code,
          accountName: account.name,
          amount,
        };
      });

      const netIncome = totalRevenue - totalExpenses;

      return {
        dateFrom: input.dateFrom,
        dateTo: input.dateTo,
        revenues: revenues.filter((r: any) => Math.abs(r.amount) > 0.01),
        expenses: expenses.filter((e: any) => Math.abs(e.amount) > 0.01),
        totalRevenue,
        totalExpenses,
        netIncome,
      };
    }),

  // Balance Sheet - الميزانية العمومية
  balanceSheet: publicProcedure
    .input(
      z.object({
        asOfDate: z.date(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Get all accounts with balances up to asOfDate
      const accounts = await prisma.coreAccount.findMany({
        where: {
          businessId,
          isActive: true,
        },
        include: {
          journalLines: {
            where: {
              journalEntry: {
                status: 'posted',
                entryDate: {
                  lte: input.asOfDate,
                },
              },
            },
          },
        },
      });

      // Calculate balances
      const assets: any[] = [];
      const liabilities: any[] = [];
      const equity: any[] = [];

      accounts.forEach((account: any) => {
        let balance = 0;
        account.journalLines.forEach((line: any) => {
          if (account.nature === 'debit') {
            balance += Number(line.debit) - Number(line.credit);
          } else {
            balance += Number(line.credit) - Number(line.debit);
          }
        });

        if (Math.abs(balance) < 0.01) {
          return; // Skip zero balances
        }

        const accountData = {
          accountCode: account.code,
          accountName: account.name,
          balance,
        };

        if (account.type === 'asset') {
          assets.push(accountData);
        } else if (account.type === 'liability') {
          liabilities.push(accountData);
        } else if (account.type === 'equity') {
          equity.push(accountData);
        }
      });

      // Calculate totals
      const totalAssets = assets.reduce((sum, a) => sum + a.balance, 0);
      const totalLiabilities = liabilities.reduce((sum, l) => sum + l.balance, 0);
      const totalEquity = equity.reduce((sum, e) => sum + e.balance, 0);
      const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;

      return {
        asOfDate: input.asOfDate,
        assets: assets.sort((a, b) => a.accountCode.localeCompare(b.accountCode)),
        liabilities: liabilities.sort((a, b) => a.accountCode.localeCompare(b.accountCode)),
        equity: equity.sort((a, b) => a.accountCode.localeCompare(b.accountCode)),
        totalAssets,
        totalLiabilities,
        totalEquity,
        totalLiabilitiesAndEquity,
        isBalanced: Math.abs(totalAssets - totalLiabilitiesAndEquity) < 0.01,
      };
    }),

  // Cash Flow Statement - قائمة التدفقات النقدية
  cashFlowStatement: publicProcedure
    .input(
      z.object({
        dateFrom: z.date(),
        dateTo: z.date(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Get all cash and cash equivalent accounts
      const cashAccounts = await prisma.coreAccount.findMany({
        where: {
          businessId,
          type: 'asset',
          code: { startsWith: '11' }, // Cash accounts typically start with 11
          isActive: true,
        },
        include: {
          journalLines: {
            where: {
              journalEntry: {
                status: 'posted',
                entryDate: {
                  gte: input.dateFrom,
                  lte: input.dateTo,
                },
              },
            },
          },
        },
      });

      // Calculate opening and closing balances
      const openingBalances: any[] = [];
      const closingBalances: any[] = [];

      for (const account of cashAccounts) {
        // Opening balance (before dateFrom)
        const openingLines = await prisma.coreJournalLine.findMany({
          where: {
            accountId: account.id,
            journalEntry: {
              status: 'posted',
              entryDate: {
                lt: input.dateFrom,
              },
            },
          },
        });

        let openingBalance = 0;
        openingLines.forEach((line: any) => {
          if (account.nature === 'debit') {
            openingBalance += Number(line.debit) - Number(line.credit);
          } else {
            openingBalance += Number(line.credit) - Number(line.debit);
          }
        });

        // Closing balance (up to dateTo)
        let closingBalance = openingBalance;
        account.journalLines.forEach((line: any) => {
          if (account.nature === 'debit') {
            closingBalance += Number(line.debit) - Number(line.credit);
          } else {
            closingBalance += Number(line.credit) - Number(line.debit);
          }
        });

        openingBalances.push({ account, balance: openingBalance });
        closingBalances.push({ account, balance: closingBalance });
      }

      const totalOpeningCash = openingBalances.reduce((sum, item) => sum + item.balance, 0);
      const totalClosingCash = closingBalances.reduce((sum, item) => sum + item.balance, 0);
      const netCashChange = totalClosingCash - totalOpeningCash;

      // Get operating activities (simplified - revenue and expenses)
      const operatingActivities = await prisma.coreJournalLine.findMany({
        where: {
          journalEntry: {
            businessId,
            status: 'posted',
            entryDate: {
              gte: input.dateFrom,
              lte: input.dateTo,
            },
          },
          account: {
            type: { in: ['revenue', 'expense'] },
          },
        },
        include: {
          account: true,
          journalEntry: true,
        },
      });

      let operatingCashInflow = 0;
      let operatingCashOutflow = 0;

      operatingActivities.forEach((line: any) => {
        if (line.account.type === 'revenue') {
          operatingCashInflow += Number(line.credit) - Number(line.debit);
        } else if (line.account.type === 'expense') {
          operatingCashOutflow += Number(line.debit) - Number(line.credit);
        }
      });

      const netOperatingCash = operatingCashInflow - operatingCashOutflow;

      // Investing activities (simplified - asset purchases)
      const investingActivities = await prisma.coreJournalLine.findMany({
        where: {
          journalEntry: {
            businessId,
            status: 'posted',
            entryDate: {
              gte: input.dateFrom,
              lte: input.dateTo,
            },
          },
          account: {
            type: 'asset',
            code: { startsWith: '14' }, // Fixed assets
          },
        },
      });

      const investingCashOutflow = investingActivities.reduce(
        (sum: number, line: any) => sum + Number(line.debit) - Number(line.credit),
        0
      );

      // Financing activities (simplified - equity and loans)
      const financingActivities = await prisma.coreJournalLine.findMany({
        where: {
          journalEntry: {
            businessId,
            status: 'posted',
            entryDate: {
              gte: input.dateFrom,
              lte: input.dateTo,
            },
          },
          account: {
            type: { in: ['equity', 'liability'] },
          },
        },
      });

      let financingCashInflow = 0;
      let financingCashOutflow = 0;

      financingActivities.forEach((line: any) => {
        const amount = Number(line.debit) - Number(line.credit);
        if (amount > 0) {
          financingCashInflow += amount;
        } else {
          financingCashOutflow += Math.abs(amount);
        }
      });

      const netFinancingCash = financingCashInflow - financingCashOutflow;
      const netCashFlow = netOperatingCash - investingCashOutflow + netFinancingCash;

      return {
        dateFrom: input.dateFrom,
        dateTo: input.dateTo,
        openingCash: totalOpeningCash,
        closingCash: totalClosingCash,
        netCashChange,
        operating: {
          cashInflow: operatingCashInflow,
          cashOutflow: operatingCashOutflow,
          netCash: netOperatingCash,
        },
        investing: {
          cashInflow: 0,
          cashOutflow: investingCashOutflow,
          netCash: -investingCashOutflow,
        },
        financing: {
          cashInflow: financingCashInflow,
          cashOutflow: financingCashOutflow,
          netCash: netFinancingCash,
        },
        netCashFlow,
        reconciliation: {
          netCashFlow,
          openingCash: totalOpeningCash,
          calculatedClosingCash: totalOpeningCash + netCashFlow,
          actualClosingCash: totalClosingCash,
          difference: Math.abs(totalOpeningCash + netCashFlow - totalClosingCash),
        },
      };
    }),
});


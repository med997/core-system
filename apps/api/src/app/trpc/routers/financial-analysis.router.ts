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

export const financialAnalysisRouter = router({
  // Calculate Financial KPIs
  calculateKPIs: publicProcedure
    .input(
      z.object({
        asOfDate: z.date(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Get financial data for calculations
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

      // Calculate account balances
      const accountBalances = accounts.map((account: any) => {
        let balance = 0;
        account.journalLines.forEach((line: any) => {
          if (account.nature === 'debit') {
            balance += Number(line.debit) - Number(line.credit);
          } else {
            balance += Number(line.credit) - Number(line.debit);
          }
        });
        return {
          account,
          balance,
        };
      });

      // Calculate revenue, COGS, expenses
      let revenue = 0;
      let cogs = 0;
      let expenses = 0;

      accountBalances.forEach((item: any) => {
        const balance = item.balance;
        if (item.account.type === 'revenue') {
          revenue += balance;
        } else if (item.account.code.startsWith('5')) {
          cogs += balance;
        } else if (item.account.type === 'expense') {
          expenses += balance;
        }
      });

      const netProfit = revenue - cogs - expenses;

      // Calculate assets and liabilities
      let totalAssets = 0;
      let currentAssets = 0;
      let currentLiabilities = 0;
      let inventory = 0;
      let receivables = 0;

      accountBalances.forEach((item: any) => {
        const balance = item.balance;
        if (item.account.type === 'asset') {
          totalAssets += balance;
          // Assume current assets are accounts starting with 1 (simplified)
          if (item.account.code.startsWith('1')) {
            currentAssets += balance;
          }
          // Inventory (simplified - would need actual inventory data)
          if (item.account.code.startsWith('12')) {
            inventory += balance;
          }
        } else if (item.account.type === 'liability') {
          // Assume current liabilities are accounts starting with 2 (simplified)
          if (item.account.code.startsWith('2')) {
            currentLiabilities += balance;
          }
        }
        // Receivables (simplified)
        if (item.account.code.startsWith('13')) {
          receivables += balance;
        }
      });

      // Calculate KPIs
      const grossMargin = revenue > 0 ? ((revenue - cogs) / revenue) * 100 : 0;
      const netMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
      const roa = totalAssets > 0 ? (netProfit / totalAssets) * 100 : 0;
      const currentRatio = currentLiabilities > 0 ? currentAssets / currentLiabilities : 0;
      const quickRatio = currentLiabilities > 0 ? (currentAssets - inventory) / currentLiabilities : 0;

      // Get collection data (simplified - would need actual invoice/payment data)
      const billed = revenue; // Simplified
      const collected = revenue * 0.9; // Simplified - would need actual data
      const collectionRate = billed > 0 ? (collected / billed) * 100 : 0;
      const dso = revenue > 0 ? (receivables / (revenue / 365)) : 0;
      const overdueRate = receivables > 0 ? (receivables * 0.1 / receivables) * 100 : 0; // Simplified

      return {
        date: input.asOfDate,
        profitability: {
          grossMargin: {
            value: Number(grossMargin.toFixed(2)),
            target: 40,
            status: grossMargin >= 40 ? 'good' : grossMargin >= 30 ? 'warning' : 'critical',
          },
          netMargin: {
            value: Number(netMargin.toFixed(2)),
            target: 15,
            status: netMargin >= 15 ? 'good' : netMargin >= 10 ? 'warning' : 'critical',
          },
          roa: {
            value: Number(roa.toFixed(2)),
            target: 10,
            status: roa >= 10 ? 'good' : roa >= 7 ? 'warning' : 'critical',
          },
        },
        liquidity: {
          currentRatio: {
            value: Number(currentRatio.toFixed(2)),
            target: 2,
            status: currentRatio >= 2 ? 'good' : currentRatio >= 1.5 ? 'warning' : 'critical',
          },
          quickRatio: {
            value: Number(quickRatio.toFixed(2)),
            target: 1,
            status: quickRatio >= 1 ? 'good' : quickRatio >= 0.8 ? 'warning' : 'critical',
          },
        },
        collection: {
          collectionRate: {
            value: Number(collectionRate.toFixed(2)),
            target: 95,
            status: collectionRate >= 95 ? 'good' : collectionRate >= 85 ? 'warning' : 'critical',
          },
          dso: {
            value: Number(dso.toFixed(0)),
            target: 30,
            status: dso <= 30 ? 'good' : dso <= 45 ? 'warning' : 'critical',
          },
          overdueRate: {
            value: Number(overdueRate.toFixed(2)),
            target: 5,
            status: overdueRate <= 5 ? 'good' : overdueRate <= 10 ? 'warning' : 'critical',
          },
        },
        raw: {
          revenue,
          cogs,
          expenses,
          netProfit,
          totalAssets,
          currentAssets,
          currentLiabilities,
          inventory,
          receivables,
          billed,
          collected,
        },
      };
    }),

  // Monthly Comparison Report
  monthlyComparison: publicProcedure
    .input(
      z.object({
        year: z.number(),
        months: z.number().default(12),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const startDate = new Date(input.year, 0, 1);
      const endDate = new Date(input.year, 11, 31);

      // Get all journal entries for the year
      const entries = await prisma.coreJournalEntry.findMany({
        where: {
          businessId,
          status: 'posted',
          entryDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          lines: {
            include: {
              account: true,
            },
          },
        },
      });

      // Group by month
      const monthlyData: any[] = [];
      for (let month = 0; month < input.months; month++) {
        const monthStart = new Date(input.year, month, 1);
        const monthEnd = new Date(input.year, month + 1, 0);

        const monthEntries = entries.filter((e: any) => {
          const entryDate = new Date(e.entryDate);
          return entryDate >= monthStart && entryDate <= monthEnd;
        });

        let revenue = 0;
        let expenses = 0;
        let cogs = 0;

        monthEntries.forEach((entry: any) => {
          entry.lines.forEach((line: any) => {
            const amount = Number(line.debit) - Number(line.credit);
            if (line.account.type === 'revenue') {
              revenue += -amount; // Revenue is credit
            } else if (line.account.type === 'expense') {
              expenses += amount; // Expenses are debit
            } else if (line.account.code.startsWith('5')) {
              cogs += amount;
            }
          });
        });

        const netProfit = revenue - cogs - expenses;

        monthlyData.push({
          month: month + 1,
          monthName: monthStart.toLocaleString('ar', { month: 'long' }),
          revenue,
          cogs,
          expenses,
          netProfit,
          grossProfit: revenue - cogs,
        });
      }

      // Calculate totals and trends
      const totalRevenue = monthlyData.reduce((sum, m) => sum + m.revenue, 0);
      const totalExpenses = monthlyData.reduce((sum, m) => sum + m.expenses, 0);
      const totalCogs = monthlyData.reduce((sum, m) => sum + m.cogs, 0);
      const totalNetProfit = totalRevenue - totalCogs - totalExpenses;

      // Calculate trends (month over month)
      const trends = monthlyData.map((month, index) => {
        if (index === 0) {
          return { ...month, revenueChange: 0, profitChange: 0 };
        }
        const prevMonth = monthlyData[index - 1];
        const revenueChange = prevMonth.revenue > 0 ? ((month.revenue - prevMonth.revenue) / prevMonth.revenue) * 100 : 0;
        const profitChange = prevMonth.netProfit !== 0 ? ((month.netProfit - prevMonth.netProfit) / Math.abs(prevMonth.netProfit)) * 100 : 0;
        return {
          ...month,
          revenueChange: Number(revenueChange.toFixed(1)),
          profitChange: Number(profitChange.toFixed(1)),
        };
      });

      return {
        year: input.year,
        months: trends,
        totals: {
          revenue: totalRevenue,
          cogs: totalCogs,
          expenses: totalExpenses,
          netProfit: totalNetProfit,
          grossProfit: totalRevenue - totalCogs,
        },
        averages: {
          revenue: totalRevenue / input.months,
          expenses: totalExpenses / input.months,
          netProfit: totalNetProfit / input.months,
        },
      };
    }),

  // Year over Year Comparison
  yearOverYearComparison: publicProcedure
    .input(
      z.object({
        currentYear: z.number(),
        previousYear: z.number().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const previousYear = input.previousYear || input.currentYear - 1;

      // Calculate KPIs for both years
      const calculateKPIsForDate = async (date: Date) => {
        const prisma = ctx.prisma as any;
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
                  entryDate: { lte: date },
                },
              },
            },
          },
        });

        const accountBalances = accounts.map((account: any) => {
          let balance = 0;
          account.journalLines.forEach((line: any) => {
            if (account.nature === 'debit') {
              balance += Number(line.debit) - Number(line.credit);
            } else {
              balance += Number(line.credit) - Number(line.debit);
            }
          });
          return { account, balance };
        });

        let revenue = 0;
        let cogs = 0;
        let expenses = 0;
        let totalAssets = 0;
        let currentAssets = 0;
        let currentLiabilities = 0;
        let inventory = 0;
        let receivables = 0;

        accountBalances.forEach((item: any) => {
          const balance = item.balance;
          if (item.account.type === 'revenue') revenue += balance;
          else if (item.account.code.startsWith('5')) cogs += balance;
          else if (item.account.type === 'expense') expenses += balance;
          else if (item.account.type === 'asset') {
            totalAssets += balance;
            if (item.account.code.startsWith('1')) currentAssets += balance;
            if (item.account.code.startsWith('12')) inventory += balance;
          } else if (item.account.type === 'liability' && item.account.code.startsWith('2')) {
            currentLiabilities += balance;
          }
          if (item.account.code.startsWith('13')) receivables += balance;
        });

        const netProfit = revenue - cogs - expenses;
        const grossMargin = revenue > 0 ? ((revenue - cogs) / revenue) * 100 : 0;
        const netMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
        const roa = totalAssets > 0 ? (netProfit / totalAssets) * 100 : 0;
        const currentRatio = currentLiabilities > 0 ? currentAssets / currentLiabilities : 0;
        const quickRatio = currentLiabilities > 0 ? (currentAssets - inventory) / currentLiabilities : 0;
        const billed = revenue;
        const collected = revenue * 0.9;
        const collectionRate = billed > 0 ? (collected / billed) * 100 : 0;
        const dso = revenue > 0 ? (receivables / (revenue / 365)) : 0;

        return {
          profitability: {
            grossMargin: { value: Number(grossMargin.toFixed(2)) },
            netMargin: { value: Number(netMargin.toFixed(2)) },
            roa: { value: Number(roa.toFixed(2)) },
          },
          liquidity: {
            currentRatio: { value: Number(currentRatio.toFixed(2)) },
            quickRatio: { value: Number(quickRatio.toFixed(2)) },
          },
          collection: {
            collectionRate: { value: Number(collectionRate.toFixed(2)) },
            dso: { value: Number(dso.toFixed(0)) },
          },
          raw: { revenue, cogs, expenses, netProfit, totalAssets, currentAssets, currentLiabilities },
        };
      };

      const [currentYearData, previousYearData] = await Promise.all([
        calculateKPIsForDate(new Date(input.currentYear, 11, 31)),
        calculateKPIsForDate(new Date(previousYear, 11, 31)),
      ]);

      const calculateChange = (current: number, previous: number) => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return ((current - previous) / previous) * 100;
      };

      return {
        currentYear: input.currentYear,
        previousYear,
        profitability: {
          grossMargin: {
            current: currentYearData.profitability.grossMargin.value,
            previous: previousYearData.profitability.grossMargin.value,
            change: calculateChange(
              currentYearData.profitability.grossMargin.value,
              previousYearData.profitability.grossMargin.value
            ),
          },
          netMargin: {
            current: currentYearData.profitability.netMargin.value,
            previous: previousYearData.profitability.netMargin.value,
            change: calculateChange(
              currentYearData.profitability.netMargin.value,
              previousYearData.profitability.netMargin.value
            ),
          },
          roa: {
            current: currentYearData.profitability.roa.value,
            previous: previousYearData.profitability.roa.value,
            change: calculateChange(
              currentYearData.profitability.roa.value,
              previousYearData.profitability.roa.value
            ),
          },
        },
        liquidity: {
          currentRatio: {
            current: currentYearData.liquidity.currentRatio.value,
            previous: previousYearData.liquidity.currentRatio.value,
            change: calculateChange(
              currentYearData.liquidity.currentRatio.value,
              previousYearData.liquidity.currentRatio.value
            ),
          },
          quickRatio: {
            current: currentYearData.liquidity.quickRatio.value,
            previous: previousYearData.liquidity.quickRatio.value,
            change: calculateChange(
              currentYearData.liquidity.quickRatio.value,
              previousYearData.liquidity.quickRatio.value
            ),
          },
        },
        collection: {
          collectionRate: {
            current: currentYearData.collection.collectionRate.value,
            previous: previousYearData.collection.collectionRate.value,
            change: calculateChange(
              currentYearData.collection.collectionRate.value,
              previousYearData.collection.collectionRate.value
            ),
          },
          dso: {
            current: currentYearData.collection.dso.value,
            previous: previousYearData.collection.dso.value,
            change: calculateChange(
              currentYearData.collection.dso.value,
              previousYearData.collection.dso.value
            ),
          },
        },
        raw: {
          current: currentYearData.raw,
          previous: previousYearData.raw,
        },
      };
    }),

  // Get KPI History
  getKPIHistory: publicProcedure
    .input(
      z.object({
        kpiCode: z.string().optional(),
        periodType: z.enum(['daily', 'weekly', 'monthly', 'quarterly', 'yearly']).default('monthly'),
        dateFrom: z.date(),
        dateTo: z.date(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Calculate KPIs for each period
      const periods: any[] = [];
      const currentDate = new Date(input.dateFrom);

      while (currentDate <= input.dateTo) {
        const periodEnd = new Date(currentDate);
        if (input.periodType === 'monthly') {
          periodEnd.setMonth(periodEnd.getMonth() + 1);
          periodEnd.setDate(0); // Last day of month
        } else if (input.periodType === 'weekly') {
          periodEnd.setDate(periodEnd.getDate() + 7);
        } else if (input.periodType === 'quarterly') {
          periodEnd.setMonth(periodEnd.getMonth() + 3);
          periodEnd.setDate(0);
        } else if (input.periodType === 'yearly') {
          periodEnd.setFullYear(periodEnd.getFullYear() + 1);
          periodEnd.setDate(0);
        } else {
          periodEnd.setDate(periodEnd.getDate() + 1);
        }

        if (periodEnd > input.dateTo) {
          periodEnd.setTime(input.dateTo.getTime());
        }

        // Calculate KPIs for this period (simplified - reuse logic from calculateKPIs)
        const prisma = ctx.prisma as any;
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
                  entryDate: { lte: periodEnd },
                },
              },
            },
          },
        });

        const accountBalances = accounts.map((account: any) => {
          let balance = 0;
          account.journalLines.forEach((line: any) => {
            if (account.nature === 'debit') {
              balance += Number(line.debit) - Number(line.credit);
            } else {
              balance += Number(line.credit) - Number(line.debit);
            }
          });
          return { account, balance };
        });

        let revenue = 0;
        let cogs = 0;
        let expenses = 0;
        let totalAssets = 0;
        let currentAssets = 0;
        let currentLiabilities = 0;

        accountBalances.forEach((item: any) => {
          const balance = item.balance;
          if (item.account.type === 'revenue') revenue += balance;
          else if (item.account.code.startsWith('5')) cogs += balance;
          else if (item.account.type === 'expense') expenses += balance;
          else if (item.account.type === 'asset') {
            totalAssets += balance;
            if (item.account.code.startsWith('1')) currentAssets += balance;
          } else if (item.account.type === 'liability' && item.account.code.startsWith('2')) {
            currentLiabilities += balance;
          }
        });

        const netProfit = revenue - cogs - expenses;
        const grossMargin = revenue > 0 ? ((revenue - cogs) / revenue) * 100 : 0;
        const netMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;

        const kpis = {
          profitability: {
            grossMargin: { value: Number(grossMargin.toFixed(2)) },
            netMargin: { value: Number(netMargin.toFixed(2)) },
          },
          raw: { revenue, expenses, netProfit },
        };

        periods.push({
          periodStart: new Date(currentDate),
          periodEnd: new Date(periodEnd),
          kpis,
        });

        currentDate.setTime(periodEnd.getTime());
        currentDate.setDate(currentDate.getDate() + 1);
      }

      return {
        periodType: input.periodType,
        periods,
      };
    }),
});


import { z } from 'zod';
import { router, publicProcedure } from '../trpc';

export const paymentOrdersRouter = router({
  // ==================== Payment Orders Management ====================

  // Get all payment orders
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string(),
        stationId: z.string().optional(),
        status: z.string().optional(),
        sourceSystem: z.string().optional(),
        sourceType: z.string().optional(),
        beneficiaryType: z.string().optional(),
        dateFrom: z.date().optional(),
        dateTo: z.date().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      try {
        const where: any = {
          businessId: input.businessId,
        };

        if (input.stationId) {
          where.stationId = input.stationId;
        }

        if (input.status) {
          where.status = input.status;
        }

        if (input.sourceSystem) {
          where.sourceSystem = input.sourceSystem;
        }

        if (input.sourceType) {
          where.sourceType = input.sourceType;
        }

        if (input.beneficiaryType) {
          where.beneficiaryType = input.beneficiaryType;
        }

        if (input.dateFrom || input.dateTo) {
          where.createdAt = {};
          if (input.dateFrom) {
            where.createdAt.gte = input.dateFrom;
          }
          if (input.dateTo) {
            where.createdAt.lte = input.dateTo;
          }
        }

        const paymentOrders = await prisma.corePaymentOrder.findMany({
          where,
          include: {
            station: true,
            creator: true,
            approver: true,
            payer: true,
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
          orderBy: { createdAt: 'desc' },
        });

        return paymentOrders;
      } catch (error: any) {
        console.error('Error in paymentOrders.findAll:', error);
        console.error('Error stack:', error.stack);
        console.error('Input received:', input);
        console.error('Error details:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
        const errorMessage = error.message || 'Unknown error';
        const errorCode = error.code || 'UNKNOWN_ERROR';
        throw new Error(`Failed to load payment orders: ${errorMessage} (Code: ${errorCode})`);
      }
    }),

  // Get one payment order
  findOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      return prisma.corePaymentOrder.findUnique({
        where: { id: input.id },
        include: {
          station: true,
          creator: true,
          approver: true,
          payer: true,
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
    }),

  // Create payment order
  create: publicProcedure
    .input(
      z.object({
        businessId: z.string(),
        stationId: z.string().optional(),
        sourceSystem: z.enum(['field_operations', 'inventory', 'hr', 'customers', 'manual']),
        sourceType: z.enum(['work_package', 'supplier_invoice', 'salary', 'incentive', 'deposit_refund', 'other']),
        sourceId: z.string().optional(),
        sourceReference: z.string().optional(),
        beneficiaryType: z.enum(['employee', 'team', 'contractor', 'supplier', 'customer']),
        beneficiaryId: z.string().optional(),
        beneficiaryName: z.string(),
        beneficiaryAccount: z.string().optional(),
        amount: z.number(),
        currency: z.string().default('YER'),
        description: z.string().optional(),
        notes: z.string().optional(),
        createdBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      // Generate payment order number
      const year = new Date().getFullYear();
      const count = await prisma.corePaymentOrder.count({
        where: {
          businessId: input.businessId,
          createdAt: {
            gte: new Date(`${year}-01-01`),
            lt: new Date(`${year + 1}-01-01`),
          },
        },
      });
      const paymentOrderNumber = `PO-${year}-${String(count + 1).padStart(6, '0')}`;

      return prisma.corePaymentOrder.create({
        data: {
          businessId: input.businessId,
          stationId: input.stationId,
          paymentOrderNumber,
          sourceSystem: input.sourceSystem,
          sourceType: input.sourceType,
          sourceId: input.sourceId,
          sourceReference: input.sourceReference,
          beneficiaryType: input.beneficiaryType,
          beneficiaryId: input.beneficiaryId,
          beneficiaryName: input.beneficiaryName,
          beneficiaryAccount: input.beneficiaryAccount,
          amount: input.amount,
          currency: input.currency,
          description: input.description,
          notes: input.notes,
          status: 'pending',
          createdBy: input.createdBy,
        },
        include: {
          creator: true,
        },
      });
    }),

  // Approve payment order
  approve: publicProcedure
    .input(
      z.object({
        id: z.string(),
        approvedBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const order = await prisma.corePaymentOrder.findUnique({
        where: { id: input.id },
      });

      if (!order) {
        throw new Error('Payment order not found');
      }

      if (order.status !== 'pending') {
        throw new Error('Payment order is not pending approval');
      }

      return prisma.corePaymentOrder.update({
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

  // Pay payment order
  pay: publicProcedure
    .input(
      z.object({
        id: z.string(),
        paidBy: z.string(),
        paymentMethod: z.enum(['cash', 'bank_transfer', 'check']).default('cash'),
        paymentReference: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const order = await prisma.corePaymentOrder.findUnique({
        where: { id: input.id },
      });

      if (!order) {
        throw new Error('Payment order not found');
      }

      if (order.status !== 'approved') {
        throw new Error('Payment order must be approved before payment');
      }

      // Get expense account based on source type
      let expenseAccount;
      const expenseAccountCodeMap: Record<string, string> = {
        work_package: '6100', // Field operations expenses
        supplier_invoice: '6200', // Purchases
        salary: '6300', // Salaries
        incentive: '6400', // Incentives
        deposit_refund: '6500', // Refunds
        other: '6900', // Other expenses
      };
      const expenseAccountCode = expenseAccountCodeMap[order.sourceType] || '6900';

      expenseAccount = await prisma.coreAccount.findFirst({
        where: {
          businessId: order.businessId,
          code: { startsWith: expenseAccountCode },
        },
      });

      // Get payment account based on payment method
      let paymentAccount;
      if (input.paymentMethod === 'cash') {
        paymentAccount = await prisma.coreAccount.findFirst({
          where: {
            businessId: order.businessId,
            code: { startsWith: '1110' }, // Cash account
          },
        });
      } else if (input.paymentMethod === 'bank_transfer') {
        paymentAccount = await prisma.coreAccount.findFirst({
          where: {
            businessId: order.businessId,
            code: { startsWith: '1120' }, // Bank account
          },
        });
      } else {
        // Check
        paymentAccount = await prisma.coreAccount.findFirst({
          where: {
            businessId: order.businessId,
            code: { startsWith: '1120' }, // Bank account
          },
        });
      }

      if (!expenseAccount || !paymentAccount) {
        throw new Error('Required accounts not found');
      }

      return prisma.$transaction(async (tx: any) => {
        // Create journal entry
        const year = new Date().getFullYear();
        const count = await tx.coreJournalEntry.count({
          where: {
            businessId: order.businessId,
            entryDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const entryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

        const journalEntry = await tx.coreJournalEntry.create({
          data: {
            businessId: order.businessId,
            stationId: order.stationId,
            entryNumber,
            entryDate: new Date(),
            description: `صرف أمر دفع: ${order.paymentOrderNumber} - ${order.description || order.beneficiaryName}`,
            referenceType: 'payment_order',
            referenceId: order.id,
            sourceSystem: order.sourceSystem,
            totalDebit: order.amount,
            totalCredit: order.amount,
            status: 'posted',
            createdBy: input.paidBy,
            postedBy: input.paidBy,
            postedAt: new Date(),
            lines: {
              create: [
                {
                  accountId: expenseAccount.id,
                  debit: order.amount,
                  credit: 0,
                  description: `مصروف: ${order.description || order.beneficiaryName}`,
                },
                {
                  accountId: paymentAccount.id,
                  debit: 0,
                  credit: order.amount,
                  description: `صرف أمر دفع: ${order.paymentOrderNumber}`,
                },
              ],
            },
          },
        });

        // Update payment order
        const updatedOrder = await tx.corePaymentOrder.update({
          where: { id: input.id },
          data: {
            status: 'paid',
            paidBy: input.paidBy,
            paidAt: new Date(),
            paymentMethod: input.paymentMethod,
            paymentReference: input.paymentReference,
            journalEntryId: journalEntry.id,
          },
        });

        return updatedOrder;
      });
    }),

  // Cancel payment order
  cancel: publicProcedure
    .input(
      z.object({
        id: z.string(),
        cancelledBy: z.string(),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const order = await prisma.corePaymentOrder.findUnique({
        where: { id: input.id },
      });

      if (!order) {
        throw new Error('Payment order not found');
      }

      if (order.status === 'paid') {
        throw new Error('Cannot cancel a paid payment order');
      }

      return prisma.corePaymentOrder.update({
        where: { id: input.id },
        data: {
          status: 'cancelled',
          notes: input.reason
            ? `${order.notes || ''}\n[إلغاء] ${input.reason}`.trim()
            : order.notes,
        },
      });
    }),

  // Get pending payment orders
  getPending: publicProcedure
    .input(
      z.object({
        businessId: z.string(),
        stationId: z.string().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const where: any = {
        businessId: input.businessId,
        status: 'pending',
      };

      if (input.stationId) {
        where.stationId = input.stationId;
      }

      return prisma.corePaymentOrder.findMany({
        where,
        include: {
          station: true,
          creator: true,
        },
        orderBy: { createdAt: 'asc' },
      });
    }),

  // Get payment orders summary
  getSummary: publicProcedure
    .input(
      z.object({
        businessId: z.string(),
        stationId: z.string().optional(),
        dateFrom: z.date().optional(),
        dateTo: z.date().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const where: any = {
        businessId: input.businessId,
      };

      if (input.stationId) {
        where.stationId = input.stationId;
      }

      if (input.dateFrom || input.dateTo) {
        where.createdAt = {};
        if (input.dateFrom) {
          where.createdAt.gte = input.dateFrom;
        }
        if (input.dateTo) {
          where.createdAt.lte = input.dateTo;
        }
      }

      const [total, pending, approved, paid, cancelled] = await Promise.all([
        prisma.corePaymentOrder.count({ where }),
        prisma.corePaymentOrder.count({ where: { ...where, status: 'pending' } }),
        prisma.corePaymentOrder.count({ where: { ...where, status: 'approved' } }),
        prisma.corePaymentOrder.count({ where: { ...where, status: 'paid' } }),
        prisma.corePaymentOrder.count({ where: { ...where, status: 'cancelled' } }),
      ]);

      const [totalAmount, pendingAmount, approvedAmount, paidAmount] = await Promise.all([
        prisma.corePaymentOrder.aggregate({
          where,
          _sum: { amount: true },
        }),
        prisma.corePaymentOrder.aggregate({
          where: { ...where, status: 'pending' },
          _sum: { amount: true },
        }),
        prisma.corePaymentOrder.aggregate({
          where: { ...where, status: 'approved' },
          _sum: { amount: true },
        }),
        prisma.corePaymentOrder.aggregate({
          where: { ...where, status: 'paid' },
          _sum: { amount: true },
        }),
      ]);

      return {
        counts: {
          total,
          pending,
          approved,
          paid,
          cancelled,
        },
        amounts: {
          total: totalAmount._sum.amount || 0,
          pending: pendingAmount._sum.amount || 0,
          approved: approvedAmount._sum.amount || 0,
          paid: paidAmount._sum.amount || 0,
        },
      };
    }),
});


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

export const financialCustodyRouter = router({
  // ==================== Custodies Management ====================

  // Get all custodies
  findAll: publicProcedure
    .input(
      z.object({
        branchId: z.string().optional(),
        status: z.string().optional(),
        custodyType: z.string().optional(),
        employeeId: z.string().optional(),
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

      if (input?.branchId) {
        where.branchId = input.branchId;
      }

      if (input?.status) {
        where.status = input.status;
      }

      if (input?.custodyType) {
        where.custodyType = input.custodyType;
      }

      if (input?.employeeId) {
        where.employeeId = input.employeeId;
      }

      if (input?.dateFrom || input?.dateTo) {
        where.requestDate = {};
        if (input.dateFrom) {
          where.requestDate.gte = input.dateFrom;
        }
        if (input.dateTo) {
          where.requestDate.lte = input.dateTo;
        }
      }

      return prisma.coreFinancialCustody.findMany({
        where,
        include: {
          creator: {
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
          issuer: {
            select: {
              id: true,
              name: true,
            },
          },
          settler: {
            select: {
              id: true,
              name: true,
            },
          },
          settlementDocuments: true,
        },
        orderBy: { requestDate: 'desc' },
      });
    }),

  // Get one custody
  findOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const custody = await prisma.coreFinancialCustody.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          creator: true,
          approver: true,
          issuer: true,
          settler: true,
          settlementDocuments: {
            include: {
              verifier: true,
            },
          },
          issueJournalEntry: {
            include: {
              lines: {
                include: {
                  account: true,
                },
              },
            },
          },
          settlementJournalEntry: {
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

      if (!custody) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Financial custody not found',
        });
      }

      return custody;
    }),

  // Create custody request
  create: publicProcedure
    .input(
      z.object({
        branchId: z.string().optional(),
        custodyType: z.enum(['travel', 'petty_cash', 'purchase', 'project', 'salary_advance']),
        employeeId: z.string().optional(),
        employeeName: z.string(),
        departmentId: z.string().optional(),
        referenceType: z.string().optional(),
        referenceId: z.string().optional(),
        requestedAmount: z.number(),
        currency: z.string().default('YER'),
        requestDate: z.date(),
        expectedSettlementDate: z.date().optional(),
        purpose: z.string(),
        notes: z.string().optional(),
        createdBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Generate custody number
      const year = new Date(input.requestDate).getFullYear();
      const count = await prisma.coreFinancialCustody.count({
        where: {
          businessId,
          requestDate: {
            gte: new Date(`${year}-01-01`),
            lt: new Date(`${year + 1}-01-01`),
          },
        },
      });
      const custodyNumber = `CST-${year}-${String(count + 1).padStart(6, '0')}`;

      return prisma.coreFinancialCustody.create({
        data: {
          businessId,
          branchId: input.branchId || undefined,
          custodyNumber,
          custodyType: input.custodyType,
          employeeId: input.employeeId,
          employeeName: input.employeeName,
          departmentId: input.departmentId,
          referenceType: input.referenceType,
          referenceId: input.referenceId,
          requestedAmount: input.requestedAmount,
          approvedAmount: input.requestedAmount, // Auto-approve for now, can be changed
          currency: input.currency,
          requestDate: input.requestDate,
          expectedSettlementDate: input.expectedSettlementDate,
          purpose: input.purpose,
          notes: input.notes,
          status: 'pending',
          createdBy: input.createdBy,
        },
        include: {
          creator: true,
        },
      });
    }),

  // Approve custody
  approve: publicProcedure
    .input(
      z.object({
        id: z.string(),
        approvedAmount: z.number().optional(),
        approvedBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const custody = await prisma.coreFinancialCustody.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!custody) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Financial custody not found',
        });
      }

      if (custody.status !== 'pending') {
        throw new Error('Custody is not pending approval');
      }

      return prisma.coreFinancialCustody.update({
        where: { id: input.id },
        data: {
          status: 'approved',
          approvedAmount: input.approvedAmount || custody.requestedAmount,
          approvedBy: input.approvedBy,
          approvedAt: new Date(),
        },
        include: {
          approver: true,
        },
      });
    }),

  // Reject custody
  reject: publicProcedure
    .input(
      z.object({
        id: z.string(),
        rejectionReason: z.string(),
        rejectedBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const custody = await prisma.coreFinancialCustody.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!custody) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Financial custody not found',
        });
      }

      if (custody.status !== 'pending') {
        throw new Error('Custody is not pending approval');
      }

      return prisma.coreFinancialCustody.update({
        where: { id: input.id },
        data: {
          status: 'rejected',
          rejectionReason: input.rejectionReason,
          approvedBy: input.rejectedBy,
          approvedAt: new Date(),
        },
      });
    }),

  // Issue custody (disburse)
  issue: publicProcedure
    .input(
      z.object({
        id: z.string(),
        issuedBy: z.string(),
        paymentMethod: z.enum(['cash', 'bank_transfer', 'check']).default('cash'),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const custody = await prisma.coreFinancialCustody.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!custody) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Financial custody not found',
        });
      }

      if (custody.status !== 'approved') {
        throw new Error('Custody must be approved before issuing');
      }

      // Get custody account (employee advances account)
      const custodyAccount = await prisma.coreAccount.findFirst({
        where: {
          businessId: custody.businessId,
          code: { startsWith: '1150' }, // Employee advances account
        },
      });

      // Get cash or bank account based on payment method
      let paymentAccount;
      if (input.paymentMethod === 'cash') {
        paymentAccount = await prisma.coreAccount.findFirst({
          where: {
            businessId: custody.businessId,
            code: { startsWith: '1110' }, // Cash account
          },
        });
      } else {
        paymentAccount = await prisma.coreAccount.findFirst({
          where: {
            businessId: custody.businessId,
            code: { startsWith: '1120' }, // Bank account
          },
        });
      }

      if (!custodyAccount || !paymentAccount) {
        throw new Error('Required accounts not found');
      }

      return prisma.$transaction(async (tx: any) => {
        // Create journal entry
        const year = new Date().getFullYear();
        const count = await tx.coreJournalEntry.count({
          where: {
            businessId: custody.businessId,
            entryDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const entryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

        const journalEntry = await tx.coreJournalEntry.create({
          data: {
            businessId: custody.businessId,
            entryNumber,
            entryDate: new Date(),
            description: `صرف عهدة: ${custody.custodyNumber}`,
            referenceType: 'financial_custody',
            referenceId: custody.id,
            sourceSystem: 'financial_custody',
            totalDebit: custody.approvedAmount || custody.requestedAmount,
            totalCredit: custody.approvedAmount || custody.requestedAmount,
            status: 'posted',
            createdBy: input.issuedBy,
            postedBy: input.issuedBy,
            postedAt: new Date(),
            lines: {
              create: [
                {
                  accountId: custodyAccount.id,
                  debit: custody.approvedAmount || custody.requestedAmount,
                  credit: 0,
                  description: `عهدة: ${custody.custodyNumber} - ${custody.purpose}`,
                },
                {
                  accountId: paymentAccount.id,
                  debit: 0,
                  credit: custody.approvedAmount || custody.requestedAmount,
                  description: `صرف عهدة: ${custody.custodyNumber}`,
                },
              ],
            },
          },
        });

        // Update custody
        const updatedCustody = await tx.coreFinancialCustody.update({
          where: { id: input.id },
          data: {
            status: 'issued',
            issuedBy: input.issuedBy,
            issuedAt: new Date(),
            issueDate: new Date(),
            paymentMethod: input.paymentMethod,
            issueJournalEntryId: journalEntry.id,
          },
        });

        return updatedCustody;
      });
    }),

  // Settle custody
  settle: publicProcedure
    .input(
      z.object({
        id: z.string(),
        spentAmount: z.number(),
        returnedAmount: z.number(),
        deductedAmount: z.number().default(0),
        documents: z.array(
          z.object({
            documentType: z.enum(['invoice', 'receipt', 'ticket', 'hotel_bill', 'fuel_receipt', 'other']),
            documentNumber: z.string().optional(),
            documentDate: z.date(),
            vendorName: z.string().optional(),
            description: z.string().optional(),
            amount: z.number(),
            vatAmount: z.number().default(0),
            totalAmount: z.number(),
            attachmentUrl: z.string().optional(),
            attachmentName: z.string().optional(),
          })
        ),
        settledBy: z.string(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const custody = await prisma.coreFinancialCustody.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          issueJournalEntry: {
            include: {
              lines: true,
            },
          },
        },
      });

      if (!custody) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Financial custody not found',
        });
      }

      if (custody.status !== 'issued') {
        throw new Error('Custody must be issued before settlement');
      }

      const approvedAmount = Number(custody.approvedAmount || custody.requestedAmount);
      const totalSettlement = Number(input.spentAmount) + Number(input.returnedAmount) + Number(input.deductedAmount);

      if (Math.abs(totalSettlement - approvedAmount) > 0.01) {
        throw new Error(`Settlement total (${totalSettlement}) must equal approved amount (${approvedAmount})`);
      }

      // Get accounts
      const custodyAccount = await prisma.coreAccount.findFirst({
        where: {
          businessId: custody.businessId,
          code: { startsWith: '1150' },
        },
      });

      const expenseAccount = await prisma.coreAccount.findFirst({
        where: {
          businessId: custody.businessId,
          type: 'expense',
          code: { startsWith: '6' },
        },
      });

      const cashAccount = await prisma.coreAccount.findFirst({
        where: {
          businessId: custody.businessId,
          code: { startsWith: '1110' },
        },
      });

      if (!custodyAccount || !expenseAccount || !cashAccount) {
        throw new Error('Required accounts not found');
      }

      return prisma.$transaction(async (tx: any) => {
        // Create settlement documents
        const documents = await Promise.all(
          input.documents.map((doc) =>
            tx.coreCustodySettlementDocument.create({
              data: {
                custodyId: custody.id,
                documentType: doc.documentType,
                documentNumber: doc.documentNumber,
                documentDate: doc.documentDate,
                vendorName: doc.vendorName,
                description: doc.description,
                amount: doc.amount,
                vatAmount: doc.vatAmount,
                totalAmount: doc.totalAmount,
                attachmentUrl: doc.attachmentUrl,
                attachmentName: doc.attachmentName,
              },
            })
          )
        );

        // Create journal entry for settlement
        const year = new Date().getFullYear();
        const count = await tx.coreJournalEntry.count({
          where: {
            businessId: custody.businessId,
            entryDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const entryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

        const journalLines: any[] = [];

        // Debit: Expense account (spent amount)
        if (input.spentAmount > 0) {
          journalLines.push({
            accountId: expenseAccount.id,
            debit: input.spentAmount,
            credit: 0,
            description: `تصفية عهدة: ${custody.custodyNumber} - مصروف`,
          });
        }

        // Credit: Cash account (returned amount)
        if (input.returnedAmount > 0) {
          journalLines.push({
            accountId: cashAccount.id,
            debit: 0,
            credit: input.returnedAmount,
            description: `تصفية عهدة: ${custody.custodyNumber} - مسترجع`,
          });
        }

        // Credit: Custody account (to clear it)
        journalLines.push({
          accountId: custodyAccount.id,
          debit: 0,
          credit: approvedAmount,
          description: `تصفية عهدة: ${custody.custodyNumber}`,
        });

        // If deducted (salary advance), add deduction entry
        if (input.deductedAmount > 0) {
          // This would typically go to a salary deduction account
          journalLines.push({
            accountId: expenseAccount.id, // Simplified - should be salary deduction account
            debit: input.deductedAmount,
            credit: 0,
            description: `خصم من الراتب: ${custody.custodyNumber}`,
          });
        }

        const journalEntry = await tx.coreJournalEntry.create({
          data: {
            businessId: custody.businessId,
            entryNumber,
            entryDate: new Date(),
            description: `تصفية عهدة: ${custody.custodyNumber}`,
            referenceType: 'financial_custody',
            referenceId: custody.id,
            sourceSystem: 'financial_custody',
            totalDebit: approvedAmount,
            totalCredit: approvedAmount,
            status: 'posted',
            createdBy: input.settledBy,
            postedBy: input.settledBy,
            postedAt: new Date(),
            lines: {
              create: journalLines,
            },
          },
        });

        // Update custody
        const updatedCustody = await tx.coreFinancialCustody.update({
          where: { id: input.id },
          data: {
            status: 'settled',
            spentAmount: input.spentAmount,
            returnedAmount: input.returnedAmount,
            deductedAmount: input.deductedAmount,
            actualSettlementDate: new Date(),
            settledBy: input.settledBy,
            settledAt: new Date(),
            settlementJournalEntryId: journalEntry.id,
            notes: input.notes,
          },
        });

        return {
          custody: updatedCustody,
          documents,
          journalEntry,
        };
      });
    }),

  // Get open custodies
  getOpen: publicProcedure
    .input(
      z.object({
        overdue: z.boolean().optional(),
      }).optional()
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const where: any = {
        businessId,
        status: { in: ['issued', 'pending_settlement'] },
      };

      if (input?.overdue) {
        where.expectedSettlementDate = {
          lt: new Date(),
        };
      }

      return prisma.coreFinancialCustody.findMany({
        where,
        include: {
          creator: true,
          issuer: true,
        },
        orderBy: { expectedSettlementDate: 'asc' },
      });
    }),

  // Add settlement document
  addSettlementDocument: publicProcedure
    .input(
      z.object({
        custodyId: z.string(),
        documentType: z.enum(['invoice', 'receipt', 'ticket', 'hotel_bill', 'fuel_receipt', 'other']),
        documentNumber: z.string().optional(),
        documentDate: z.date(),
        vendorName: z.string().optional(),
        description: z.string().optional(),
        amount: z.number(),
        vatAmount: z.number().default(0),
        totalAmount: z.number(),
        attachmentUrl: z.string().optional(),
        attachmentName: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      return prisma.coreCustodySettlementDocument.create({
        data: {
          custodyId: input.custodyId,
          documentType: input.documentType,
          documentNumber: input.documentNumber,
          documentDate: input.documentDate,
          vendorName: input.vendorName,
          description: input.description,
          amount: input.amount,
          vatAmount: input.vatAmount,
          totalAmount: input.totalAmount,
          attachmentUrl: input.attachmentUrl,
          attachmentName: input.attachmentName,
        },
      });
    }),

  // Verify document
  verifyDocument: publicProcedure
    .input(
      z.object({
        id: z.string(),
        verifiedBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      return prisma.coreCustodySettlementDocument.update({
        where: { id: input.id },
        data: {
          isVerified: true,
          verifiedBy: input.verifiedBy,
          verifiedAt: new Date(),
        },
      });
    }),
});


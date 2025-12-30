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

export const collectionCashRouter = router({
  // ==================== Collectors Management ====================

  // Get all collectors
  collectors: {
    findAll: publicProcedure
      .input(
        z.object({
          branchId: z.string().optional(),
          isActive: z.boolean().optional(),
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

        if (input?.isActive !== undefined) {
          where.isActive = input.isActive;
        }

        return prisma.coreCollector.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            _count: {
              select: {
                submissions: true,
              },
            },
          },
          orderBy: { code: 'asc' },
        });
      }),

    // Get one collector
    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        const collector = await prisma.coreCollector.findFirst({
          where: { id: input.id, businessId },
          include: {
            user: true,
            business: true,
            submissions: {
              include: {
                receiver: true,
                details: true,
              },
              orderBy: { submissionDate: 'desc' },
              take: 10,
            },
          },
        });

        if (!collector) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Collector not found',
          });
        }

        return collector;
      }),

    // Create collector
    create: publicProcedure
      .input(
        z.object({
          branchId: z.string().optional(),
          userId: z.string().optional(),
          code: z.string(),
          name: z.string(),
          phone: z.string().optional(),
          assignedArea: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        // Check if code already exists for this business
        const existing = await prisma.coreCollector.findFirst({
          where: { code: input.code, businessId },
        });

        if (existing) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Collector code already exists',
          });
        }

        return prisma.coreCollector.create({
          data: {
            businessId,
            branchId: input.branchId || undefined,
            userId: input.userId,
            code: input.code,
            name: input.name,
            phone: input.phone,
            assignedArea: input.assignedArea,
            isActive: true,
          },
          include: {
            user: true,
          },
        });
      }),

    // Update collector
    update: publicProcedure
      .input(
        z.object({
          id: z.string(),
          data: z.object({
            userId: z.string().optional(),
            name: z.string().optional(),
            phone: z.string().optional(),
            assignedArea: z.string().optional(),
            isActive: z.boolean().optional(),
          }),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        // Verify collector belongs to business
        const existing = await prisma.coreCollector.findFirst({
          where: { id: input.id, businessId },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Collector not found',
          });
        }

        return prisma.coreCollector.update({
          where: { id: input.id },
          data: input.data,
          include: {
            user: true,
          },
        });
      }),

    // Delete collector
    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        // Verify collector belongs to business
        const existing = await prisma.coreCollector.findFirst({
          where: { id: input.id, businessId },
        });

        if (!existing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Collector not found',
          });
        }

        // Check if collector has submissions
        const submissionsCount = await prisma.coreCollectorSubmission.count({
          where: { collectorId: input.id },
        });

        if (submissionsCount > 0) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Cannot delete collector with existing submissions',
          });
        }

        return prisma.coreCollector.delete({
          where: { id: input.id },
        });
      }),
  },

  // ==================== Collector Submissions ====================

  submissions: {
    // Get all submissions
    findAll: publicProcedure
      .input(
        z.object({
          branchId: z.string().optional(),
          collectorId: z.string().optional(),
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

        if (input?.branchId) {
          where.branchId = input.branchId;
        }

        if (input?.collectorId) {
          where.collectorId = input.collectorId;
        }

        if (input?.status) {
          where.status = input.status;
        }

        if (input?.dateFrom || input?.dateTo) {
          where.submissionDate = {};
          if (input.dateFrom) {
            where.submissionDate.gte = input.dateFrom;
          }
          if (input.dateTo) {
            where.submissionDate.lte = input.dateTo;
          }
        }

        return prisma.coreCollectorSubmission.findMany({
          where,
          include: {
            collector: true,
            receiver: true,
            details: true,
          },
          orderBy: { submissionDate: 'desc' },
        });
      }),

    // Get one submission
    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        const submission = await prisma.coreCollectorSubmission.findFirst({
          where: {
            id: input.id,
            businessId,
          },
          include: {
            collector: {
              include: {
                user: true,
              },
            },
            receiver: true,
            details: true,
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

        if (!submission) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Collector submission not found',
          });
        }

        return submission;
      }),

    // Create submission
    create: publicProcedure
      .input(
        z.object({
          branchId: z.string().optional(),
          stationId: z.string().optional(),
          collectorId: z.string(),
          submissionDate: z.date(),
          totalAmount: z.number(),
          revenueType: z.enum(['billing', 'prepaid', 'subsidy']).optional(),
          details: z.array(
            z.object({
              invoiceId: z.string().optional(),
              customerId: z.string().optional(),
              amount: z.number(),
              description: z.string().optional(),
            })
          ),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        // Verify collector belongs to business
        const collector = await prisma.coreCollector.findFirst({
          where: {
            id: input.collectorId,
            businessId,
          },
          select: { branchId: true }
        });

        if (!collector) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Collector not found or does not belong to your business',
          });
        }

        // Get branchId from collector if not provided
        let branchId = input.branchId || collector.branchId || undefined;

        // Generate submission number
        const year = new Date(input.submissionDate).getFullYear();
        const count = await prisma.coreCollectorSubmission.count({
          where: {
            businessId,
            submissionDate: {
              gte: new Date(`${year}-01-01`),
              lt: new Date(`${year + 1}-01-01`),
            },
          },
        });
        const submissionNumber = `SUB-${year}-${String(count + 1).padStart(6, '0')}`;

        // Get clearing accounts
        const collectionClearingAccount = await prisma.coreAccount.findFirst({
          where: {
            businessId,
            isClearingAccount: true,
            name: { contains: 'صندوق التحصيل' },
          },
        });

        const revenueClearingAccount = await prisma.coreAccount.findFirst({
          where: {
            businessId,
            isClearingAccount: true,
            name: { contains: 'إيرادات الفوترة' },
          },
        });

        if (!collectionClearingAccount || !revenueClearingAccount) {
          throw new Error('Clearing accounts not found. Please create them first.');
        }

        return prisma.$transaction(async (tx: any) => {
          // Create submission
          const submission = await tx.coreCollectorSubmission.create({
            data: {
              businessId,
              branchId: branchId || undefined,
              stationId: input.stationId || undefined,
              collectorId: input.collectorId,
              submissionDate: input.submissionDate,
              submissionNumber,
              totalAmount: input.totalAmount,
              invoicesCount: input.details.length,
              revenueType: input.revenueType,
              notes: input.notes,
              status: 'pending',
            },
          });

          // Create submission details
          await tx.coreCollectorSubmissionDetail.createMany({
            data: input.details.map((detail) => ({
              submissionId: submission.id,
              invoiceId: detail.invoiceId,
              customerId: detail.customerId,
              amount: detail.amount,
              description: detail.description,
            })),
          });

          // Create daily transaction
          await tx.dailyTransaction.create({
            data: {
              transactionDate: input.submissionDate,
              transactionType: 'COLLECTION_BILLING',
              amount: input.totalAmount,
              description: `تسليم متحصل: ${submissionNumber}`,
              debitClearingAccountId: collectionClearingAccount.id,
              creditClearingAccountId: revenueClearingAccount.id,
              referenceType: 'collector_submission',
              referenceId: submission.id,
              reconciliationStatus: 'pending',
            },
          });

          return submission;
        });
      }),

    // Receive submission
    receive: publicProcedure
      .input(
        z.object({
          id: z.string(),
          receivedBy: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        const submission = await prisma.coreCollectorSubmission.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!submission) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Collector submission not found',
          });
        }

        if (submission.status !== 'pending') {
          throw new Error('Submission already received or deposited');
        }

        // Get clearing accounts
        const collectionClearingAccount = await prisma.coreAccount.findFirst({
          where: {
            businessId: submission.businessId,
            isClearingAccount: true,
            name: { contains: 'صندوق التحصيل' },
          },
        });

        const revenueClearingAccount = await prisma.coreAccount.findFirst({
          where: {
            businessId: submission.businessId,
            isClearingAccount: true,
            name: { contains: 'إيرادات الفوترة' },
          },
        });

        if (!collectionClearingAccount || !revenueClearingAccount) {
          throw new Error('Clearing accounts not found');
        }

        return prisma.$transaction(async (tx: any) => {
          // Update submission
          const updatedSubmission = await tx.coreCollectorSubmission.update({
            where: { id: input.id },
            data: {
              receivedBy: input.receivedBy,
              receivedAt: new Date(),
              status: 'received',
            },
          });

          // Create journal entry
          const year = new Date().getFullYear();
          const count = await tx.coreJournalEntry.count({
            where: {
              businessId: submission.businessId,
              entryDate: {
                gte: new Date(`${year}-01-01`),
                lt: new Date(`${year + 1}-01-01`),
              },
            },
          });
          const entryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

          const journalEntry = await tx.coreJournalEntry.create({
            data: {
              businessId: submission.businessId,
              entryNumber,
              entryDate: submission.submissionDate,
              description: `استلام من متحصل: ${submission.submissionNumber}`,
              referenceType: 'collector_submission',
              referenceId: submission.id,
              sourceSystem: 'collection',
              totalDebit: submission.totalAmount,
              totalCredit: submission.totalAmount,
              status: 'posted',
              createdBy: input.receivedBy,
              postedBy: input.receivedBy,
              postedAt: new Date(),
              lines: {
                create: [
                  {
                    accountId: collectionClearingAccount.id,
                    debit: submission.totalAmount,
                    credit: 0,
                    description: `استلام من متحصل: ${submission.submissionNumber}`,
                  },
                  {
                    accountId: revenueClearingAccount.id,
                    debit: 0,
                    credit: submission.totalAmount,
                    description: `استلام من متحصل: ${submission.submissionNumber}`,
                  },
                ],
              },
            },
          });

          // Update submission with journal entry
          await tx.coreCollectorSubmission.update({
            where: { id: input.id },
            data: {
              journalEntryId: journalEntry.id,
            },
          });

          return updatedSubmission;
        });
      }),
  },

  // ==================== Cash Deposits ====================

  deposits: {
    // Get all deposits
    findAll: publicProcedure
      .input(
        z.object({
          confirmed: z.boolean().optional(),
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

        if (input?.confirmed !== undefined) {
          where.confirmed = input.confirmed;
        }

        if (input?.dateFrom || input?.dateTo) {
          where.depositDate = {};
          if (input.dateFrom) {
            where.depositDate.gte = input.dateFrom;
          }
          if (input.dateTo) {
            where.depositDate.lte = input.dateTo;
          }
        }

        return prisma.coreCashDeposit.findMany({
          where,
          include: {
            bankAccount: true,
            depositor: true,
            confirmer: true,
          },
          orderBy: { depositDate: 'desc' },
        });
      }),

    // Get one deposit
    findOne: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        const deposit = await prisma.coreCashDeposit.findFirst({
          where: {
            id: input.id,
            businessId,
          },
          include: {
            bankAccount: {
              include: {
                linkedPermanentAccount: true,
              },
            },
            depositor: true,
            confirmer: true,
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

        if (!deposit) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Cash deposit not found',
          });
        }

        return deposit;
      }),

    // Create deposit
    create: publicProcedure
      .input(
        z.object({
          depositDate: z.date(),
          bankAccountId: z.string(),
          amount: z.number(),
          depositSlipNumber: z.string().optional(),
          depositedBy: z.string(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        // Get bank clearing account and verify it belongs to business
        const bankAccount = await prisma.coreAccount.findFirst({
          where: {
            id: input.bankAccountId,
            businessId,
          },
          include: {
            linkedPermanentAccount: true,
          },
        });

        if (!bankAccount || !bankAccount.isClearingAccount) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Invalid bank clearing account or does not belong to your business',
          });
        }

        // Get collection clearing account
        const collectionClearingAccount = await prisma.coreAccount.findFirst({
          where: {
            businessId,
            isClearingAccount: true,
            name: { contains: 'صندوق التحصيل' },
          },
        });

        if (!collectionClearingAccount) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Collection clearing account not found',
          });
        }

        return prisma.$transaction(async (tx: any) => {
          // Create deposit
          const deposit = await tx.coreCashDeposit.create({
            data: {
              businessId,
              depositDate: input.depositDate,
              bankAccountId: input.bankAccountId,
              amount: input.amount,
              depositSlipNumber: input.depositSlipNumber,
              depositedBy: input.depositedBy,
              notes: input.notes,
              confirmed: false,
            },
          });

          // Create daily transaction
          await tx.dailyTransaction.create({
            data: {
              transactionDate: input.depositDate,
              transactionType: 'DEPOSIT_BANK',
              amount: input.amount,
              description: `توريد للبنك: ${input.depositSlipNumber || deposit.id}`,
              debitClearingAccountId: bankAccount.id,
              creditClearingAccountId: collectionClearingAccount.id,
              referenceType: 'cash_deposit',
              referenceId: deposit.id,
              reconciliationStatus: 'pending',
            },
          });

          // Create journal entry
          const year = new Date().getFullYear();
          const count = await tx.coreJournalEntry.count({
            where: {
              businessId,
              entryDate: {
                gte: new Date(`${year}-01-01`),
                lt: new Date(`${year + 1}-01-01`),
              },
            },
          });
          const entryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

          const journalEntry = await tx.coreJournalEntry.create({
            data: {
              businessId,
              entryNumber,
              entryDate: input.depositDate,
              description: `توريد للبنك: ${input.depositSlipNumber || deposit.id}`,
              referenceType: 'cash_deposit',
              referenceId: deposit.id,
              sourceSystem: 'collection',
              totalDebit: input.amount,
              totalCredit: input.amount,
              status: 'posted',
              createdBy: input.depositedBy,
              postedBy: input.depositedBy,
              postedAt: new Date(),
              lines: {
                create: [
                  {
                    accountId: bankAccount.id,
                    debit: input.amount,
                    credit: 0,
                    description: `توريد للبنك: ${input.depositSlipNumber || deposit.id}`,
                  },
                  {
                    accountId: collectionClearingAccount.id,
                    debit: 0,
                    credit: input.amount,
                    description: `توريد للبنك: ${input.depositSlipNumber || deposit.id}`,
                  },
                ],
              },
            },
          });

          // Update deposit with journal entry
          await tx.coreCashDeposit.update({
            where: { id: deposit.id },
            data: {
              journalEntryId: journalEntry.id,
            },
          });

          return deposit;
        });
      }),

    // Confirm deposit
    confirm: publicProcedure
      .input(
        z.object({
          id: z.string(),
          confirmedBy: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const prisma = ctx.prisma as any;
        const businessId = await getBusinessId(prisma, ctx.user?.id);

        const deposit = await prisma.coreCashDeposit.findFirst({
          where: {
            id: input.id,
            businessId,
          },
          include: {
            bankAccount: {
              include: {
                linkedPermanentAccount: true,
              },
            },
          },
        });

        if (!deposit) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Cash deposit not found',
          });
        }

        if (deposit.confirmed) {
          throw new Error('Deposit already confirmed');
        }

        if (!deposit.bankAccount.linkedPermanentAccount) {
          throw new Error('Bank account has no linked permanent account');
        }

        return prisma.$transaction(async (tx: any) => {
          // Update deposit
          const updatedDeposit = await tx.coreCashDeposit.update({
            where: { id: input.id },
            data: {
              confirmed: true,
              confirmedBy: input.confirmedBy,
              confirmedAt: new Date(),
            },
          });

          // Create journal entry to move from clearing to permanent
          const year = new Date().getFullYear();
          const count = await tx.coreJournalEntry.count({
            where: {
              businessId: deposit.businessId,
              entryDate: {
                gte: new Date(`${year}-01-01`),
                lt: new Date(`${year + 1}-01-01`),
              },
            },
          });
          const entryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

          await tx.coreJournalEntry.create({
            data: {
              businessId: deposit.businessId,
              entryNumber,
              entryDate: deposit.depositDate,
              description: `تأكيد إيداع بنك: ${deposit.depositSlipNumber || deposit.id}`,
              referenceType: 'cash_deposit',
              referenceId: deposit.id,
              sourceSystem: 'collection',
              totalDebit: deposit.amount,
              totalCredit: deposit.amount,
              status: 'posted',
              createdBy: input.confirmedBy,
              postedBy: input.confirmedBy,
              postedAt: new Date(),
              lines: {
                create: [
                  {
                    accountId: deposit.bankAccount.linkedPermanentAccount.id,
                    debit: deposit.amount,
                    credit: 0,
                    description: `تأكيد إيداع بنك: ${deposit.depositSlipNumber || deposit.id}`,
                  },
                  {
                    accountId: deposit.bankAccountId,
                    debit: 0,
                    credit: deposit.amount,
                    description: `تأكيد إيداع بنك: ${deposit.depositSlipNumber || deposit.id}`,
                  },
                ],
              },
            },
          });

          return updatedDeposit;
        });
      }),
  },
});


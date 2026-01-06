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

const journalLineSchema = z.object({
  accountId: z.string(),
  debit: z.number().default(0),
  credit: z.number().default(0),
  description: z.string().optional(),
  costCenterId: z.string().optional(),
});

const journalEntrySchema = z.object({
  businessId: z.string().optional(), // Will be auto-filled from user context
  stationId: z.string().optional(),
  entryDate: z.date(),
  description: z.string().optional(),
  referenceType: z.string().optional(),
  referenceId: z.string().optional(),
  sourceSystem: z.string().optional(),
  lines: z.array(journalLineSchema).min(2),
  createdBy: z.string(),
});

export const journalEntriesRouter = router({
  // Create a new journal entry
  create: publicProcedure
    .input(journalEntrySchema)
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      // Get businessId from user context if not provided
      const businessId = input.businessId || await getBusinessId(prisma, ctx.user?.id);

      // Calculate totals
      const totalDebit = input.lines.reduce((sum, line) => sum + line.debit, 0);
      const totalCredit = input.lines.reduce((sum, line) => sum + line.credit, 0);

      // Validate balance
      if (Math.abs(totalDebit - totalCredit) > 0.01) {
        throw new Error('Journal entry is not balanced. Total debit must equal total credit.');
      }

      // Generate entry number
      const year = new Date(input.entryDate).getFullYear();
      const count = await prisma.coreJournalEntry.count({
        where: {
          entryDate: {
            gte: new Date(`${year}-01-01`),
            lt: new Date(`${year + 1}-01-01`),
          },
          businessId,
        },
      });
      const entryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

      // Create journal entry
      const entry = await prisma.coreJournalEntry.create({
        data: {
          businessId,
          stationId: input.stationId,
          entryNumber,
          entryDate: input.entryDate,
          description: input.description,
          referenceType: input.referenceType,
          referenceId: input.referenceId,
          sourceSystem: input.sourceSystem || 'manual',
          totalDebit,
          totalCredit,
          status: 'draft',
          createdBy: input.createdBy,
          lines: {
            create: input.lines.map((line) => ({
              accountId: line.accountId,
              debit: line.debit,
              credit: line.credit,
              description: line.description,
              costCenterId: line.costCenterId,
            })),
          },
        },
        include: {
          lines: {
            include: {
              account: true,
              costCenter: true,
            },
          },
          business: true,
          station: true,
        },
      });

      return entry;
    }),

  // Get all journal entries with filters
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        stationId: z.string().optional(),
        status: z.enum(['draft', 'posted', 'void']).optional(),
        dateFrom: z.date().optional(),
        dateTo: z.date().optional(),
        sourceSystem: z.string().optional(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const where: any = {};

      if (input.businessId) {
        where.businessId = input.businessId;
      }

      if (input.stationId) {
        where.stationId = input.stationId;
      }

      if (input.status) {
        where.status = input.status;
      }

      if (input.dateFrom || input.dateTo) {
        where.entryDate = {};
        if (input.dateFrom) {
          where.entryDate.gte = input.dateFrom;
        }
        if (input.dateTo) {
          where.entryDate.lte = input.dateTo;
        }
      }

      if (input.sourceSystem) {
        where.sourceSystem = input.sourceSystem;
      }

      const [entries, total] = await Promise.all([
        prisma.coreJournalEntry.findMany({
          where,
          include: {
            lines: {
              include: {
                account: true,
                costCenter: true,
              },
            },
            business: {
              select: {
                id: true,
                name: true,
              },
            },
            station: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            entryDate: 'desc',
          },
          take: input.limit,
          skip: input.offset,
        }),
        prisma.coreJournalEntry.count({ where }),
      ]);

      return {
        entries,
        total,
        limit: input.limit,
        offset: input.offset,
      };
    }),

  // Get a single journal entry by ID
  findOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const entry = await prisma.coreJournalEntry.findUnique({
        where: { id: input.id },
        include: {
          lines: {
            include: {
              account: true,
              costCenter: true,
            },
          },
          business: {
            select: {
              id: true,
              name: true,
            },
          },
          station: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (!entry) {
        throw new Error('Journal entry not found');
      }

      return entry;
    }),

  // Update a journal entry (only if draft)
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: journalEntrySchema.partial(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      // Check if entry exists and is draft
      const existing = await prisma.coreJournalEntry.findUnique({
        where: { id: input.id },
      });

      if (!existing) {
        throw new Error('Journal entry not found');
      }

      if (existing.status !== 'draft') {
        throw new Error('Only draft journal entries can be updated');
      }

      // If lines are being updated, recalculate totals
      let totalDebit = existing.totalDebit;
      let totalCredit = existing.totalCredit;

      if (input.data.lines) {
        totalDebit = input.data.lines.reduce((sum, line) => sum + line.debit, 0);
        totalCredit = input.data.lines.reduce((sum, line) => sum + line.credit, 0);

        if (Math.abs(totalDebit - totalCredit) > 0.01) {
          throw new Error('Journal entry is not balanced. Total debit must equal total credit.');
        }
      }

      // Prepare update data
      const updateData: any = {
        ...input.data,
        totalDebit,
        totalCredit,
      };

      // Remove lines from updateData as it will be handled separately
      const linesToUpdate = updateData.lines;
      delete updateData.lines;

      // If lines are being updated, delete old lines and create new ones
      if (linesToUpdate) {
        await prisma.coreJournalLine.deleteMany({
          where: { journalEntryId: input.id },
        });

        await prisma.coreJournalLine.createMany({
          data: linesToUpdate.map((line: any) => ({
            journalEntryId: input.id,
            accountId: line.accountId,
            debit: line.debit,
            credit: line.credit,
            description: line.description,
            costCenterId: line.costCenterId,
          })),
        });
      }

      const entry = await prisma.coreJournalEntry.update({
        where: { id: input.id },
        data: updateData,
        include: {
          lines: {
            include: {
              account: true,
              costCenter: true,
            },
          },
        },
      });

      return entry;
    }),

  // Delete a journal entry (only if draft)
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      // Check if entry exists and is draft
      const existing = await prisma.coreJournalEntry.findUnique({
        where: { id: input.id },
      });

      if (!existing) {
        throw new Error('Journal entry not found');
      }

      if (existing.status !== 'draft') {
        throw new Error('Only draft journal entries can be deleted');
      }

      // Delete entry (lines will be deleted automatically due to cascade)
      await prisma.coreJournalEntry.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),

  // Post a journal entry (change status from draft to posted)
  post: publicProcedure
    .input(
      z.object({
        id: z.string(),
        postedBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      // Check if entry exists and is draft
      const existing = await prisma.coreJournalEntry.findUnique({
        where: { id: input.id },
        include: {
          lines: true,
        },
      });

      if (!existing) {
        throw new Error('Journal entry not found');
      }

      if (existing.status !== 'draft') {
        throw new Error('Only draft journal entries can be posted');
      }

      // Validate balance
      if (Math.abs(Number(existing.totalDebit) - Number(existing.totalCredit)) > 0.01) {
        throw new Error('Journal entry is not balanced. Cannot post.');
      }

      // Update account balances
      for (const line of existing.lines) {
        const account = await prisma.coreAccount.findUnique({
          where: { id: line.accountId },
        });

        if (!account) {
          throw new Error(`Account ${line.accountId} not found`);
        }

        // Update account balance based on account nature
        const debitAmount = Number(line.debit);
        const creditAmount = Number(line.credit);

        if (account.nature === 'debit') {
          // For debit nature accounts: debit increases, credit decreases
          const balanceChange = debitAmount - creditAmount;
          await prisma.coreAccount.update({
            where: { id: account.id },
            data: {
              currentBalance: {
                increment: balanceChange,
              },
            },
          });
        } else {
          // For credit nature accounts: credit increases, debit decreases
          const balanceChange = creditAmount - debitAmount;
          await prisma.coreAccount.update({
            where: { id: account.id },
            data: {
              currentBalance: {
                increment: balanceChange,
              },
            },
          });
        }
      }

      // Update entry status
      const entry = await prisma.coreJournalEntry.update({
        where: { id: input.id },
        data: {
          status: 'posted',
          postedBy: input.postedBy,
          postedAt: new Date(),
        },
        include: {
          lines: {
            include: {
              account: true,
              costCenter: true,
            },
          },
        },
      });

      return entry;
    }),

  // Reverse a posted journal entry (create a reversing entry)
  reverse: publicProcedure
    .input(
      z.object({
        id: z.string(),
        reverseDate: z.date(),
        description: z.string().optional(),
        createdBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      // Get the original entry
      const original = await prisma.coreJournalEntry.findUnique({
        where: { id: input.id },
        include: {
          lines: {
            include: {
              account: true,
            },
          },
        },
      });

      if (!original) {
        throw new Error('Journal entry not found');
      }

      if (original.status !== 'posted') {
        throw new Error('Only posted journal entries can be reversed');
      }

      // Generate reverse entry number
      const year = new Date(input.reverseDate).getFullYear();
      const count = await prisma.coreJournalEntry.count({
        where: {
          entryDate: {
            gte: new Date(`${year}-01-01`),
            lt: new Date(`${year + 1}-01-01`),
          },
          businessId: original.businessId,
        },
      });
      const reverseEntryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

      // Create reversing entry (swap debits and credits)
      const reverseLines = original.lines.map((line: any) => ({
        accountId: line.accountId,
        debit: line.credit, // Swap
        credit: line.debit, // Swap
        description: line.description ? `Reversal: ${line.description}` : 'Reversal entry',
        costCenterId: line.costCenterId,
      }));

      const reverseEntry = await prisma.coreJournalEntry.create({
        data: {
          businessId: original.businessId,
          stationId: original.stationId,
          entryNumber: reverseEntryNumber,
          entryDate: input.reverseDate,
          description: input.description || `Reversal of ${original.entryNumber}`,
          referenceType: 'reversal',
          referenceId: original.id,
          sourceSystem: original.sourceSystem || 'manual',
          totalDebit: original.totalCredit, // Swapped
          totalCredit: original.totalDebit, // Swapped
          status: 'posted', // Reverse entries are posted immediately
          createdBy: input.createdBy,
          postedBy: input.createdBy,
          postedAt: new Date(),
          lines: {
            create: reverseLines,
          },
        },
        include: {
          lines: {
            include: {
              account: true,
              costCenter: true,
            },
          },
        },
      });

      // Update account balances (reverse the effect)
      for (const line of reverseLines) {
        const account = await prisma.coreAccount.findUnique({
          where: { id: line.accountId },
        });

        if (!account) {
          continue;
        }

        const debitAmount = line.debit;
        const creditAmount = line.credit;

        if (account.nature === 'debit') {
          const balanceChange = debitAmount - creditAmount;
          await prisma.coreAccount.update({
            where: { id: account.id },
            data: {
              currentBalance: {
                increment: balanceChange,
              },
            },
          });
        } else {
          const balanceChange = creditAmount - debitAmount;
          await prisma.coreAccount.update({
            where: { id: account.id },
            data: {
              currentBalance: {
                increment: balanceChange,
              },
            },
          });
        }
      }

      // Mark original entry as void
      await prisma.coreJournalEntry.update({
        where: { id: input.id },
        data: {
          status: 'void',
        },
      });

      return reverseEntry;
    }),

  // Get summary statistics
  summary: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        dateFrom: z.date().optional(),
        dateTo: z.date().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const where: any = {};

      if (input.businessId) {
        where.businessId = input.businessId;
      }

      if (input.dateFrom || input.dateTo) {
        where.entryDate = {};
        if (input.dateFrom) {
          where.entryDate.gte = input.dateFrom;
        }
        if (input.dateTo) {
          where.entryDate.lte = input.dateTo;
        }
      }

      const [totalEntries, draftEntries, postedEntries, voidEntries, totalDebit, totalCredit] =
        await Promise.all([
          prisma.coreJournalEntry.count({ where }),
          prisma.coreJournalEntry.count({ where: { ...where, status: 'draft' } }),
          prisma.coreJournalEntry.count({ where: { ...where, status: 'posted' } }),
          prisma.coreJournalEntry.count({ where: { ...where, status: 'void' } }),
          prisma.coreJournalEntry.aggregate({
            where: { ...where, status: 'posted' },
            _sum: { totalDebit: true },
          }),
          prisma.coreJournalEntry.aggregate({
            where: { ...where, status: 'posted' },
            _sum: { totalCredit: true },
          }),
        ]);

      return {
        totalEntries,
        draftEntries,
        postedEntries,
        voidEntries,
        totalDebit: totalDebit._sum.totalDebit || 0,
        totalCredit: totalCredit._sum.totalCredit || 0,
      };
    }),
});


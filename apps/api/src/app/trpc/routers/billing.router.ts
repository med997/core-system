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

// Helper function to create accounting journal entries
async function createJournalEntry(
  prisma: any,
  data: {
    businessId: string;
    branchId?: string;
    stationId?: string;
    entryDate: Date;
    description: string;
    referenceType: string;
    referenceId: string;
    sourceSystem: string;
    lines: Array<{
      accountId: string;
      debit: number;
      credit: number;
      description?: string;
      costCenterId?: string;
    }>;
    createdBy: string;
  }
) {
  const year = new Date().getFullYear();
  const count = await prisma.coreJournalEntry.count({
    where: {
      entryDate: {
        gte: new Date(`${year}-01-01`),
        lt: new Date(`${year + 1}-01-01`),
      },
      businessId: data.businessId,
    },
  });
  const entryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

  const totalDebit = data.lines.reduce((sum, line) => sum + line.debit, 0);
  const totalCredit = data.lines.reduce((sum, line) => sum + line.credit, 0);

  if (Math.abs(totalDebit - totalCredit) > 0.01) {
    throw new Error('Journal entry is not balanced');
  }

  const entry = await prisma.coreJournalEntry.create({
    data: {
      businessId: data.businessId,
      branchId: data.branchId,
      stationId: data.stationId,
      entryNumber,
      entryDate: data.entryDate,
      description: data.description,
      referenceType: data.referenceType,
      referenceId: data.referenceId,
      sourceSystem: data.sourceSystem,
      totalDebit,
      totalCredit,
      status: 'posted',
      createdBy: data.createdBy,
      postedBy: data.createdBy,
      postedAt: new Date(),
    },
  });

  for (const line of data.lines) {
    await prisma.coreJournalLine.create({
      data: {
        journalEntryId: entry.id,
        accountId: line.accountId,
        debit: line.debit,
        credit: line.credit,
        description: line.description,
        costCenterId: line.costCenterId,
      },
    });
  }

  return entry;
}

async function findAccount(
  prisma: any,
  businessId: string,
  accountCodeOrSystemName: string
) {
  const accountBySystem = await prisma.coreAccount.findFirst({
    where: {
      businessId,
      systemAccount: accountCodeOrSystemName,
      isActive: true,
    },
  });
  if (accountBySystem) return accountBySystem;

  const accountByCode = await prisma.coreAccount.findFirst({
    where: {
      businessId,
      code: accountCodeOrSystemName,
      isActive: true,
    },
  });
  if (accountByCode) return accountByCode;

  throw new Error(`Account not found: ${accountCodeOrSystemName}`);
}

// ==================== Customer Router ====================

const customersRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        status: z.string().optional(),
        customerType: z.string().optional(),
        search: z.string().optional(),
        page: z.number().optional().default(1),
        limit: z.number().optional().default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const where: any = {
        businessId,
        ...(input.branchId !== undefined && { branchId: input.branchId }),
        ...(input.status && { status: input.status }),
        ...(input.customerType && { customerType: input.customerType }),
        ...(input.search && {
          OR: [
            { name: { contains: input.search, mode: 'insensitive' } },
            { customerNumber: { contains: input.search, mode: 'insensitive' } },
            { mobile: { contains: input.search, mode: 'insensitive' } },
            { idNumber: { contains: input.search, mode: 'insensitive' } },
          ],
        }),
      };

      const [items, total] = await Promise.all([
        ctx.prisma.coreCustomer.findMany({
          where,
          include: {
            meter: true,
            tariff: true,
            branch: true,
            subsidyProgram: true,
          },
          skip: (input.page - 1) * input.limit,
          take: input.limit,
          orderBy: { createdAt: 'desc' },
        }),
        ctx.prisma.coreCustomer.count({ where }),
      ]);

      return { items, total, page: input.page, limit: input.limit };
    }),

  findOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const item = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          meter: true,
          tariff: true,
          branch: true,
          subsidyProgram: true,
          contacts: true,
          addresses: true,
          components: true,
          componentHistory: {
            orderBy: { actionDate: 'desc' },
            take: 10,
          },
          invoices: {
            orderBy: { invoiceDate: 'desc' },
            take: 10,
          },
          payments: {
            orderBy: { paymentDate: 'desc' },
            take: 10,
          },
        },
      });

      if (!item) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      return item;
    }),

  create: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        customerNumber: z.string(),
        name: z.string(),
        nameEn: z.string().nullable().optional(),
        customerType: z.string(),
        idType: z.string().nullable().optional(),
        idNumber: z.string().nullable().optional(),
        idCardImage: z.string().nullable().optional(),
        taxNumber: z.string().nullable().optional(),
        phone: z.string().nullable().optional(),
        mobile: z.string(),
        email: z.string().nullable().optional(),
        address: z.string().nullable().optional(),
        city: z.string().nullable().optional(),
        district: z.string().nullable().optional(),
        building: z.string().nullable().optional(),
        floor: z.string().nullable().optional(),
        latitude: z.coerce.number().nullable().optional(),
        longitude: z.coerce.number().nullable().optional(),
        meterId: z.string().nullable().optional(),
        tariffId: z.string().nullable().optional(),
        connectionDate: z.coerce.date().nullable().optional(),
        paymentTerms: z.string().optional().default('prepaid'),
        billingCycle: z.string().optional().default('monthly'),
        accountId: z.string().nullable().optional(),
        status: z.string().optional().default('active'),
        creditLimit: z.coerce.number().optional().default(0),
        suspensionReason: z.string().nullable().optional(),
        disconnectionDate: z.coerce.date().nullable().optional(),
        isSubsidized: z.boolean().optional().default(false),
        subsidyProgramId: z.string().nullable().optional(),
        subsidyReferenceNumber: z.string().nullable().optional(),
        subsidyStartDate: z.coerce.date().nullable().optional(),
        subsidyEndDate: z.coerce.date().nullable().optional(),
        contactPerson: z.string().nullable().optional(),
        contactPhone: z.string().nullable().optional(),
        notes: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const item = await ctx.prisma.coreCustomer.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          customerNumber: input.customerNumber,
          name: input.name,
          nameEn: input.nameEn || null,
          customerType: input.customerType,
          idType: input.idType || null,
          idNumber: input.idNumber || null,
          idCardImage: input.idCardImage || null,
          taxNumber: input.taxNumber || null,
          phone: input.phone || null,
          mobile: input.mobile,
          email: input.email || null,
          address: input.address || null,
          city: input.city || null,
          district: input.district || null,
          building: input.building || null,
          floor: input.floor || null,
          latitude: input.latitude || null,
          longitude: input.longitude || null,
          meterId: input.meterId || null,
          tariffId: input.tariffId || null,
          connectionDate: input.connectionDate || null,
          paymentTerms: input.paymentTerms || 'prepaid',
          billingCycle: input.billingCycle || 'monthly',
          accountId: input.accountId || null,
          status: input.status || 'active',
          creditLimit: input.creditLimit || 0,
          suspensionReason: input.suspensionReason || null,
          disconnectionDate: input.disconnectionDate || null,
          isSubsidized: input.isSubsidized || false,
          subsidyProgramId: input.subsidyProgramId || null,
          subsidyReferenceNumber: input.subsidyReferenceNumber || null,
          subsidyStartDate: input.subsidyStartDate || null,
          subsidyEndDate: input.subsidyEndDate || null,
          contactPerson: input.contactPerson || null,
          contactPhone: input.contactPhone || null,
          notes: input.notes || null,
        },
        include: {
          meter: true,
          tariff: true,
          branch: true,
        },
      });

      return item;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        branchId: z.string().nullable().optional(),
        name: z.string().optional(),
        nameEn: z.string().nullable().optional(),
        customerType: z.string().optional(),
        idType: z.string().nullable().optional(),
        idNumber: z.string().nullable().optional(),
        idCardImage: z.string().nullable().optional(),
        taxNumber: z.string().nullable().optional(),
        phone: z.string().nullable().optional(),
        mobile: z.string().optional(),
        email: z.string().nullable().optional(),
        address: z.string().nullable().optional(),
        city: z.string().nullable().optional(),
        district: z.string().nullable().optional(),
        building: z.string().nullable().optional(),
        floor: z.string().nullable().optional(),
        latitude: z.coerce.number().nullable().optional(),
        longitude: z.coerce.number().nullable().optional(),
        meterId: z.string().nullable().optional(),
        tariffId: z.string().nullable().optional(),
        connectionDate: z.coerce.date().nullable().optional(),
        paymentTerms: z.string().optional(),
        billingCycle: z.string().optional(),
        accountId: z.string().nullable().optional(),
        status: z.string().optional(),
        creditLimit: z.coerce.number().optional(),
        suspensionReason: z.string().nullable().optional(),
        disconnectionDate: z.coerce.date().nullable().optional(),
        isSubsidized: z.boolean().optional(),
        subsidyProgramId: z.string().nullable().optional(),
        subsidyReferenceNumber: z.string().nullable().optional(),
        subsidyStartDate: z.coerce.date().nullable().optional(),
        subsidyEndDate: z.coerce.date().nullable().optional(),
        contactPerson: z.string().nullable().optional(),
        contactPhone: z.string().nullable().optional(),
        notes: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const existing = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      const updateData: any = {};
      if (input.branchId !== undefined) updateData.branchId = input.branchId;
      if (input.name !== undefined) updateData.name = input.name;
      if (input.nameEn !== undefined) updateData.nameEn = input.nameEn;
      if (input.customerType !== undefined) updateData.customerType = input.customerType;
      if (input.idType !== undefined) updateData.idType = input.idType;
      if (input.idNumber !== undefined) updateData.idNumber = input.idNumber;
      if (input.idCardImage !== undefined) updateData.idCardImage = input.idCardImage;
      if (input.taxNumber !== undefined) updateData.taxNumber = input.taxNumber;
      if (input.phone !== undefined) updateData.phone = input.phone;
      if (input.mobile !== undefined) updateData.mobile = input.mobile;
      if (input.email !== undefined) updateData.email = input.email;
      if (input.address !== undefined) updateData.address = input.address;
      if (input.city !== undefined) updateData.city = input.city;
      if (input.district !== undefined) updateData.district = input.district;
      if (input.building !== undefined) updateData.building = input.building;
      if (input.floor !== undefined) updateData.floor = input.floor;
      if (input.latitude !== undefined) updateData.latitude = input.latitude;
      if (input.longitude !== undefined) updateData.longitude = input.longitude;
      if (input.meterId !== undefined) updateData.meterId = input.meterId;
      if (input.tariffId !== undefined) updateData.tariffId = input.tariffId;
      if (input.connectionDate !== undefined) updateData.connectionDate = input.connectionDate;
      if (input.paymentTerms !== undefined) updateData.paymentTerms = input.paymentTerms;
      if (input.billingCycle !== undefined) updateData.billingCycle = input.billingCycle;
      if (input.accountId !== undefined) updateData.accountId = input.accountId;
      if (input.status !== undefined) updateData.status = input.status;
      if (input.creditLimit !== undefined) updateData.creditLimit = input.creditLimit;
      if (input.suspensionReason !== undefined) updateData.suspensionReason = input.suspensionReason;
      if (input.disconnectionDate !== undefined) updateData.disconnectionDate = input.disconnectionDate;
      if (input.isSubsidized !== undefined) updateData.isSubsidized = input.isSubsidized;
      if (input.subsidyProgramId !== undefined) updateData.subsidyProgramId = input.subsidyProgramId;
      if (input.subsidyReferenceNumber !== undefined) updateData.subsidyReferenceNumber = input.subsidyReferenceNumber;
      if (input.subsidyStartDate !== undefined) updateData.subsidyStartDate = input.subsidyStartDate;
      if (input.subsidyEndDate !== undefined) updateData.subsidyEndDate = input.subsidyEndDate;
      if (input.contactPerson !== undefined) updateData.contactPerson = input.contactPerson;
      if (input.contactPhone !== undefined) updateData.contactPhone = input.contactPhone;
      if (input.notes !== undefined) updateData.notes = input.notes;

      const updated = await ctx.prisma.coreCustomer.update({
        where: { id: input.id },
        data: updateData,
        include: {
          meter: true,
          tariff: true,
          branch: true,
        },
      });

      return updated;
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const existing = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      await ctx.prisma.coreCustomer.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),

  search: publicProcedure
    .input(
      z.object({
        query: z.string(),
        businessId: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const items = await ctx.prisma.coreCustomer.findMany({
        where: {
          businessId,
          OR: [
            { name: { contains: input.query, mode: 'insensitive' } },
            { customerNumber: { contains: input.query, mode: 'insensitive' } },
            { mobile: { contains: input.query, mode: 'insensitive' } },
            { idNumber: { contains: input.query, mode: 'insensitive' } },
            { meter: { serialNumber: { contains: input.query, mode: 'insensitive' } } },
          ],
        },
        include: {
          meter: true,
          tariff: true,
        },
        take: 20,
      });

      return items;
    }),

  getStatement: publicProcedure
    .input(
      z.object({
        customerId: z.string(),
        fromDate: z.coerce.date().optional(),
        toDate: z.coerce.date().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const customer = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.customerId,
          businessId,
        },
      });

      if (!customer) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      const invoices = await ctx.prisma.coreInvoice.findMany({
        where: {
          customerId: input.customerId,
          ...(input.fromDate && { invoiceDate: { gte: input.fromDate } }),
          ...(input.toDate && { invoiceDate: { lte: input.toDate } }),
        },
        orderBy: { invoiceDate: 'asc' },
      });

      const payments = await ctx.prisma.corePayment.findMany({
        where: {
          customerId: input.customerId,
          ...(input.fromDate && { paymentDate: { gte: input.fromDate } }),
          ...(input.toDate && { paymentDate: { lte: input.toDate } }),
        },
        orderBy: { paymentDate: 'asc' },
      });

      return {
        customer,
        invoices,
        payments,
      };
    }),

  getBalance: publicProcedure
    .input(z.object({ customerId: z.string() }))
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const customer = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.customerId,
          businessId,
        },
        include: {
          invoices: {
            where: {
              status: { in: ['issued', 'partial', 'overdue'] },
            },
          },
          payments: {
            where: {
              status: 'completed',
            },
          },
        },
      });

      if (!customer) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      const totalInvoices = customer.invoices.reduce(
        (sum, inv) => sum + Number(inv.totalAmount),
        0
      );
      const totalPaid = customer.payments.reduce(
        (sum, pay) => sum + Number(pay.amount),
        0
      );
      const balance = totalInvoices - totalPaid;

      return {
        customer,
        totalInvoices,
        totalPaid,
        balance,
      };
    }),

  getComponents: publicProcedure
    .input(z.object({ customerId: z.string() }))
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const customer = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.customerId,
          businessId,
        },
      });

      if (!customer) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      const components = await ctx.prisma.coreCustomerComponent.findMany({
        where: {
          customerId: input.customerId,
        },
      });

      return components;
    }),

  getComponentHistory: publicProcedure
    .input(
      z.object({
        customerId: z.string(),
        componentType: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const customer = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.customerId,
          businessId,
        },
      });

      if (!customer) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      const history = await ctx.prisma.coreComponentHistory.findMany({
        where: {
          customerId: input.customerId,
          ...(input.componentType && { componentType: input.componentType }),
        },
        orderBy: { actionDate: 'desc' },
      });

      return history;
    }),
});

// ==================== Subscription Router ====================

const subscriptionsRouter = router({
  subscriptionRequests: router({
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          status: z.string().optional(),
          page: z.number().optional().default(1),
          limit: z.number().optional().default(50),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const where: any = {
          businessId,
          ...(input.status && { status: input.status }),
        };

        const [items, total] = await Promise.all([
          ctx.prisma.coreSubscriptionRequest.findMany({
            where,
            include: {
              customer: true,
              business: true,
            },
            skip: (input.page - 1) * input.limit,
            take: input.limit,
            orderBy: { createdAt: 'desc' },
          }),
          ctx.prisma.coreSubscriptionRequest.count({ where }),
        ]);

        return { items, total, page: input.page, limit: input.limit };
      }),

    create: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          customerName: z.string(),
          customerType: z.string(),
          idType: z.string().nullable().optional(),
          idNumber: z.string().nullable().optional(),
          idCardImage: z.string().nullable().optional(),
          phone: z.string().nullable().optional(),
          mobile: z.string(),
          email: z.string().nullable().optional(),
          address: z.string().nullable().optional(),
          city: z.string().nullable().optional(),
          district: z.string().nullable().optional(),
          latitude: z.coerce.number().nullable().optional(),
          longitude: z.coerce.number().nullable().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        // Generate request number
        const year = new Date().getFullYear();
        const count = await ctx.prisma.coreSubscriptionRequest.count({
          where: {
            businessId,
            requestNumber: {
              startsWith: `SR-${year}-`,
            },
          },
        });
        const requestNumber = `SR-${year}-${String(count + 1).padStart(6, '0')}`;

        // Get pricing
        const pricing = await ctx.prisma.coreSubscriptionPricing.findFirst({
          where: {
            businessId,
            customerType: input.customerType,
            isActive: true,
            effectiveFrom: { lte: new Date() },
            OR: [
              { effectiveTo: null },
              { effectiveTo: { gte: new Date() } },
            ],
          },
          orderBy: { effectiveFrom: 'desc' },
        });

        if (!pricing) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: `No pricing found for customer type: ${input.customerType}`,
          });
        }

        const subscriptionFee = Number(pricing.subscriptionFee);
        const connectionFee = Number(pricing.connectionFee || 0);
        const depositAmount = Number(pricing.depositAmount);
        const totalAmount = subscriptionFee + connectionFee + depositAmount;

        const request = await ctx.prisma.coreSubscriptionRequest.create({
          data: {
            businessId,
            requestNumber,
            customerName: input.customerName,
            customerType: input.customerType,
            idType: input.idType || null,
            idNumber: input.idNumber || null,
            idCardImage: input.idCardImage || null,
            phone: input.phone || null,
            mobile: input.mobile,
            email: input.email || null,
            address: input.address || null,
            city: input.city || null,
            district: input.district || null,
            latitude: input.latitude || null,
            longitude: input.longitude || null,
            subscriptionFee,
            connectionFee,
            depositAmount,
            totalAmount,
            status: 'pending_review',
            paymentStatus: 'pending',
            createdBy: ctx.user?.id || null,
          },
        });

        return request;
      }),

    approve: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const request = await ctx.prisma.coreSubscriptionRequest.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!request) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Subscription request not found',
          });
        }

        if (request.status !== 'pending_review') {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Request is not in pending_review status',
          });
        }

        const updated = await ctx.prisma.coreSubscriptionRequest.update({
          where: { id: input.id },
          data: {
            status: 'pending_payment',
            approvalDate: new Date(),
            approvedBy: ctx.user?.id || null,
          },
        });

        return updated;
      }),

    confirmPayment: publicProcedure
      .input(
        z.object({
          id: z.string(),
          paymentReference: z.string().optional(),
          invoiceId: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const request = await ctx.prisma.coreSubscriptionRequest.findFirst({
          where: {
            id: input.id,
            businessId,
          },
        });

        if (!request) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Subscription request not found',
          });
        }

        if (request.paymentStatus !== 'paid') {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Payment not confirmed',
          });
        }

        const updated = await ctx.prisma.coreSubscriptionRequest.update({
          where: { id: input.id },
          data: {
            status: 'ready_for_installation',
            paymentConfirmedDate: new Date(),
            paymentReference: input.paymentReference || null,
            invoiceId: input.invoiceId || null,
          },
        });

        return updated;
      }),
  }),

  upgrades: router({
    start: publicProcedure
      .input(z.object({ customerId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const customer = await ctx.prisma.coreCustomer.findFirst({
          where: {
            id: input.customerId,
            businessId,
          },
        });

        if (!customer) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Customer not found',
          });
        }

        // Generate upgrade number
        const year = new Date().getFullYear();
        const count = await ctx.prisma.coreSubscriptionUpgrade.count({
          where: {
            businessId,
            upgradeNumber: {
              startsWith: `UG-${year}-`,
            },
          },
        });
        const upgradeNumber = `UG-${year}-${String(count + 1).padStart(6, '0')}`;

        const upgrade = await ctx.prisma.coreSubscriptionUpgrade.create({
          data: {
            businessId,
            upgradeNumber,
            customerId: input.customerId,
            fromType: 'postpaid',
            toType: 'prepaid_sts',
            appliedPrice: 0, // Will be calculated in checkEligibility
            status: 'draft',
            createdBy: ctx.user?.id || null,
          },
        });

        return upgrade;
      }),

    checkEligibility: publicProcedure
      .input(z.object({ upgradeId: z.string() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const upgrade = await ctx.prisma.coreSubscriptionUpgrade.findFirst({
          where: {
            id: input.upgradeId,
            businessId,
          },
          include: {
            customer: true,
          },
        });

        if (!upgrade) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Upgrade request not found',
          });
        }

        // Get pricing
        const pricing = await ctx.prisma.coreSubscriptionPricing.findFirst({
          where: {
            businessId,
            customerType: upgrade.customer.customerType,
            isActive: true,
          },
          orderBy: { effectiveFrom: 'desc' },
        });

        // Calculate disconnection months (simplified - would need last payment date)
        const disconnectionMonths = 0; // TODO: Calculate from last payment
        const isEligible = disconnectionMonths <= 6;
        const appliedPrice = isEligible
          ? Number(pricing?.subscriptionFee || 20000)
          : Number(pricing?.subscriptionFee || 35000);

        return {
          isEligible,
          disconnectionMonths,
          appliedPrice,
          priceType: isEligible ? 'upgrade' : 'new_subscription',
        };
      }),
  }),
});

// ==================== Subsidies Router ====================

const subsidiesRouter = router({
  programs: router({
    findAll: publicProcedure
      .input(
        z.object({
          businessId: z.string().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const items = await ctx.prisma.coreSubsidyProgram.findMany({
          where: {
            ...(input.isActive !== undefined && { isActive: input.isActive }),
          },
          include: {
            customers: {
              take: 5,
            },
            quotas: {
              take: 5,
            },
          },
        });

        return items;
      }),

    create: publicProcedure
      .input(
        z.object({
          code: z.string(),
          name: z.string(),
          fundingEntity: z.string(),
          monthlyQuotaKwh: z.coerce.number(),
          ratePerKwh: z.coerce.number().nullable().optional(),
          isActive: z.boolean().optional().default(true),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const program = await ctx.prisma.coreSubsidyProgram.create({
          data: {
            code: input.code,
            name: input.name,
            fundingEntity: input.fundingEntity,
            monthlyQuotaKwh: input.monthlyQuotaKwh,
            ratePerKwh: input.ratePerKwh || null,
            isActive: input.isActive ?? true,
          },
        });

        return program;
      }),
  }),

  quotas: router({
    findAll: publicProcedure
      .input(
        z.object({
          customerId: z.string().optional(),
          year: z.number().optional(),
          month: z.number().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const where: any = {
          customer: {
            businessId,
            ...(input.customerId && { id: input.customerId }),
          },
          ...(input.year && { year: input.year }),
          ...(input.month && { month: input.month }),
        };

        const items = await ctx.prisma.coreSubsidyQuota.findMany({
          where,
          include: {
            customer: true,
            subsidyProgram: true,
          },
          orderBy: [
            { year: 'desc' },
            { month: 'desc' },
          ],
        });

        return items;
      }),

    getDashboard: publicProcedure
      .input(z.object({ businessId: z.string().optional() }))
      .query(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const customers = await ctx.prisma.coreCustomer.count({
          where: {
            businessId,
            isSubsidized: true,
            status: 'active',
          },
        });

        const currentMonth = new Date();
        const quotas = await ctx.prisma.coreSubsidyQuota.findMany({
          where: {
            customer: {
              businessId,
            },
            year: currentMonth.getFullYear(),
            month: currentMonth.getMonth() + 1,
          },
          include: {
            customer: true,
            subsidyProgram: true,
          },
        });

        const totalAllocated = quotas.reduce(
          (sum, q) => sum + Number(q.allocatedKwh),
          0
        );
        const totalConsumed = quotas.reduce(
          (sum, q) => sum + Number(q.consumedKwh),
          0
        );

        return {
          totalCustomers: customers,
          totalAllocated,
          totalConsumed,
          quotas,
        };
      }),
  }),
});

// ==================== Invoices Router ====================

const invoicesRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        customerId: z.string().optional(),
        status: z.string().optional(),
        fromDate: z.coerce.date().optional(),
        toDate: z.coerce.date().optional(),
        page: z.number().optional().default(1),
        limit: z.number().optional().default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const where: any = {
        businessId,
        ...(input.branchId !== undefined && { branchId: input.branchId }),
        ...(input.customerId && { customerId: input.customerId }),
        ...(input.status && { status: input.status }),
        ...(input.fromDate && { invoiceDate: { gte: input.fromDate } }),
        ...(input.toDate && { invoiceDate: { lte: input.toDate } }),
      };

      const [items, total] = await Promise.all([
        ctx.prisma.coreInvoice.findMany({
          where,
          include: {
            customer: true,
            branch: true,
            items: true,
          },
          skip: (input.page - 1) * input.limit,
          take: input.limit,
          orderBy: { invoiceDate: 'desc' },
        }),
        ctx.prisma.coreInvoice.count({ where }),
      ]);

      return { items, total, page: input.page, limit: input.limit };
    }),

  findOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const item = await ctx.prisma.coreInvoice.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          customer: true,
          branch: true,
          items: true,
          allocations: {
            include: {
              payment: true,
            },
          },
        },
      });

      if (!item) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Invoice not found',
        });
      }

      return item;
    }),

  create: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        customerId: z.string(),
        subscriptionId: z.string().nullable().optional(),
        billingCycleId: z.string().nullable().optional(),
        invoiceDate: z.coerce.date(),
        dueDate: z.coerce.date(),
        periodFrom: z.coerce.date().nullable().optional(),
        periodTo: z.coerce.date().nullable().optional(),
        previousReading: z.coerce.number().nullable().optional(),
        currentReading: z.coerce.number().nullable().optional(),
        consumption: z.coerce.number().nullable().optional(),
        energyCharges: z.coerce.number().nullable().optional(),
        fixedCharges: z.coerce.number().nullable().optional(),
        meterRent: z.coerce.number().nullable().optional(),
        otherCharges: z.coerce.number().nullable().optional(),
        subtotal: z.coerce.number().nullable().optional(),
        taxAmount: z.coerce.number().nullable().optional(),
        discountAmount: z.coerce.number().nullable().optional(),
        previousBalance: z.coerce.number().optional().default(0),
        totalAmount: z.coerce.number(),
        notes: z.string().nullable().optional(),
        items: z
          .array(
            z.object({
              itemType: z.string().nullable().optional(),
              description: z.string().nullable().optional(),
              quantity: z.coerce.number().nullable().optional(),
              unitPrice: z.coerce.number().nullable().optional(),
              amount: z.coerce.number().nullable().optional(),
              taxRate: z.coerce.number().optional().default(0),
              taxAmount: z.coerce.number().optional().default(0),
              discountRate: z.coerce.number().optional().default(0),
              discountAmount: z.coerce.number().optional().default(0),
              netAmount: z.coerce.number().nullable().optional(),
            })
          )
          .optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      // Generate invoice number
      const year = new Date().getFullYear();
      const count = await ctx.prisma.coreInvoice.count({
        where: {
          businessId,
          invoiceNumber: {
            startsWith: `INV-${year}-`,
          },
        },
      });
      const invoiceNumber = `INV-${year}-${String(count + 1).padStart(6, '0')}`;

      const remainingAmount = input.totalAmount - 0; // No paid amount initially

      const invoice = await ctx.prisma.coreInvoice.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          invoiceNumber,
          customerId: input.customerId,
          subscriptionId: input.subscriptionId || null,
          billingCycleId: input.billingCycleId || null,
          invoiceDate: input.invoiceDate,
          dueDate: input.dueDate,
          periodFrom: input.periodFrom || null,
          periodTo: input.periodTo || null,
          previousReading: input.previousReading || null,
          currentReading: input.currentReading || null,
          consumption: input.consumption || null,
          energyCharges: input.energyCharges || null,
          fixedCharges: input.fixedCharges || null,
          meterRent: input.meterRent || null,
          otherCharges: input.otherCharges || null,
          subtotal: input.subtotal || null,
          taxAmount: input.taxAmount || null,
          discountAmount: input.discountAmount || null,
          previousBalance: input.previousBalance || 0,
          totalAmount: input.totalAmount,
          paidAmount: 0,
          remainingAmount,
          status: 'draft',
          notes: input.notes || null,
          createdBy: ctx.user?.id || null,
          items: {
            create: input.items || [],
          },
        },
        include: {
          customer: true,
          items: true,
        },
      });

      return invoice;
    }),

  issue: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const invoice = await ctx.prisma.coreInvoice.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          customer: true,
        },
      });

      if (!invoice) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Invoice not found',
        });
      }

      if (invoice.status !== 'draft') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Invoice is not in draft status',
        });
      }

      // Create accounting journal entry
      try {
        const receivablesAccount = await findAccount(
          ctx.prisma,
          businessId,
          'accounts_receivable'
        );
        const revenueAccount = await findAccount(
          ctx.prisma,
          businessId,
          'electricity_revenue'
        );

        await createJournalEntry(ctx.prisma, {
          businessId,
          branchId: invoice.branchId || undefined,
          entryDate: invoice.invoiceDate,
          description: `Invoice ${invoice.invoiceNumber}`,
          referenceType: 'invoice',
          referenceId: invoice.id,
          sourceSystem: 'billing',
          createdBy: ctx.user?.id || '',
          lines: [
            {
              accountId: receivablesAccount.id,
              debit: Number(invoice.totalAmount),
              credit: 0,
              description: `Invoice ${invoice.invoiceNumber}`,
            },
            {
              accountId: revenueAccount.id,
              debit: 0,
              credit: Number(invoice.totalAmount),
              description: `Invoice ${invoice.invoiceNumber}`,
            },
          ],
        });
      } catch (error) {
        console.error('Failed to create accounting entry:', error);
        // Don't fail the operation, just log
      }

      const updated = await ctx.prisma.coreInvoice.update({
        where: { id: input.id },
        data: {
          status: 'issued',
          issuedBy: ctx.user?.id || null,
          issuedAt: new Date(),
        },
      });

      return updated;
    }),

  cancel: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const invoice = await ctx.prisma.coreInvoice.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!invoice) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Invoice not found',
        });
      }

      if (invoice.status === 'paid') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cannot cancel paid invoice',
        });
      }

      const updated = await ctx.prisma.coreInvoice.update({
        where: { id: input.id },
        data: {
          status: 'cancelled',
        },
      });

      return updated;
    }),

  approveInvoice: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const invoice = await ctx.prisma.coreInvoice.findUnique({
        where: { id: input.id },
        include: {
          customer: true,
        },
      });

      if (!invoice) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Invoice not found',
        });
      }

      if (!['draft', 'pre_invoice'].includes(invoice.status)) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Only draft or pre_invoice invoices can be approved',
        });
      }

      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      // Update invoice status to approved
      const updated = await ctx.prisma.coreInvoice.update({
        where: { id: input.id },
        data: { status: 'approved' },
      });

      return updated;
    }),

  issueInvoice: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const invoice = await ctx.prisma.coreInvoice.findUnique({
        where: { id: input.id },
        include: {
          customer: true,
        },
      });

      if (!invoice) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Invoice not found',
        });
      }

      if (invoice.status !== 'approved') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Only approved invoices can be issued',
        });
      }

      // Convert preInvoice number to final invoice number if needed
      let invoiceNumber = invoice.invoiceNumber;
      if (invoiceNumber.startsWith('PRE-')) {
        const year = new Date().getFullYear();
        const count = await ctx.prisma.coreInvoice.count({
          where: {
            businessId,
            invoiceNumber: {
              startsWith: `INV-${year}-`,
            },
          },
        });
        invoiceNumber = `INV-${year}-${String(count + 1).padStart(6, '0')}`;
      }

      // Update invoice to issued status
      const updated = await ctx.prisma.coreInvoice.update({
        where: { id: input.id },
        data: {
          status: 'issued',
          invoiceNumber: invoiceNumber,
        },
      });

      // Note: Customer balance is calculated from invoices
      // No direct balance field in CoreCustomer model

      // Create accounting journal entry
      try {
        const accountsReceivableAccount = await findAccount(ctx.prisma, businessId, 'accounts_receivable');
        const revenueAccount = await findAccount(ctx.prisma, businessId, 'revenue');
        const taxPayableAccount = await findAccount(ctx.prisma, businessId, 'tax_payable');

        await createJournalEntry(ctx.prisma, {
          businessId,
          branchId: invoice.branchId || undefined,
          entryDate: invoice.invoiceDate,
          description: `Invoice ${invoiceNumber} - ${invoice.customer.name}`,
          referenceType: 'invoice',
          referenceId: invoice.id,
          sourceSystem: 'billing',
          createdBy: ctx.user?.id || '',
          lines: [
            {
              accountId: accountsReceivableAccount.id,
              debit: Number(invoice.totalAmount),
              credit: 0,
              description: `Invoice ${invoiceNumber}`,
            },
            {
              accountId: revenueAccount.id,
              debit: 0,
              credit: Number(invoice.subtotal || 0),
              description: `Revenue from invoice ${invoiceNumber}`,
            },
            {
              accountId: taxPayableAccount.id,
              debit: 0,
              credit: Number(invoice.taxAmount || 0),
              description: `Tax from invoice ${invoiceNumber}`,
            },
          ],
        });
      } catch (error) {
        console.error('Failed to create accounting entry:', error);
        // Don't fail the invoice issuance if accounting fails
      }

      return updated;
    }),
});

// ==================== Payments Router ====================

const paymentsRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        customerId: z.string().optional(),
        status: z.string().optional(),
        fromDate: z.coerce.date().optional(),
        toDate: z.coerce.date().optional(),
        page: z.number().optional().default(1),
        limit: z.number().optional().default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const where: any = {
        businessId,
        ...(input.branchId !== undefined && { branchId: input.branchId }),
        ...(input.customerId && { customerId: input.customerId }),
        ...(input.status && { status: input.status }),
        ...(input.fromDate && { paymentDate: { gte: input.fromDate } }),
        ...(input.toDate && { paymentDate: { lte: input.toDate } }),
      };

      const [items, total] = await Promise.all([
        ctx.prisma.corePayment.findMany({
          where,
          include: {
            customer: true,
            branch: true,
            allocations: {
              include: {
                invoice: true,
              },
            },
          },
          skip: (input.page - 1) * input.limit,
          take: input.limit,
          orderBy: { paymentDate: 'desc' },
        }),
        ctx.prisma.corePayment.count({ where }),
      ]);

      return { items, total, page: input.page, limit: input.limit };
    }),

  create: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        customerId: z.string(),
        paymentDate: z.coerce.date(),
        amount: z.coerce.number(),
        paymentMethod: z.string().nullable().optional(),
        referenceNumber: z.string().nullable().optional(),
        bankName: z.string().nullable().optional(),
        checkNumber: z.string().nullable().optional(),
        checkDate: z.coerce.date().nullable().optional(),
        cardLastFour: z.string().nullable().optional(),
        collectionPoint: z.string().nullable().optional(),
        notes: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      // Generate payment number
      const year = new Date().getFullYear();
      const count = await ctx.prisma.corePayment.count({
        where: {
          businessId,
          paymentNumber: {
            startsWith: `PAY-${year}-`,
          },
        },
      });
      const paymentNumber = `PAY-${year}-${String(count + 1).padStart(6, '0')}`;

      const payment = await ctx.prisma.corePayment.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          paymentNumber,
          customerId: input.customerId,
          paymentDate: input.paymentDate,
          amount: input.amount,
          paymentMethod: input.paymentMethod || null,
          referenceNumber: input.referenceNumber || null,
          bankName: input.bankName || null,
          checkNumber: input.checkNumber || null,
          checkDate: input.checkDate || null,
          cardLastFour: input.cardLastFour || null,
          allocatedAmount: 0,
          unallocatedAmount: input.amount,
          status: 'completed', // Auto-complete payment
          collectionPoint: input.collectionPoint || null,
          collectedBy: ctx.user?.id || null,
          notes: input.notes || null,
        },
        include: {
          customer: true,
        },
      });

      // Note: Customer balance is calculated from invoices and payments
      // No direct balance field in CoreCustomer model

      // Create accounting journal entry for payment
      try {
        const cashAccount = await findAccount(ctx.prisma, businessId, 'cash');
        const accountsReceivableAccount = await findAccount(ctx.prisma, businessId, 'accounts_receivable');

        await createJournalEntry(ctx.prisma, {
          businessId,
          branchId: input.branchId || undefined,
          entryDate: input.paymentDate,
          description: `Payment ${paymentNumber}`,
          referenceType: 'payment',
          referenceId: payment.id,
          sourceSystem: 'billing',
          createdBy: ctx.user?.id || '',
          lines: [
            {
              accountId: cashAccount.id,
              debit: input.amount,
              credit: 0,
              description: `Payment ${paymentNumber}`,
            },
            {
              accountId: accountsReceivableAccount.id,
              debit: 0,
              credit: input.amount,
              description: `Payment ${paymentNumber}`,
            },
          ],
        });
      } catch (error) {
        console.error('Failed to create accounting entry for payment:', error);
        // Don't fail the payment creation if accounting fails
      }

      return payment;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: z.object({
          amount: z.coerce.number().optional(),
          paymentMethod: z.string().nullable().optional(),
          referenceNumber: z.string().nullable().optional(),
          status: z.string().optional(),
          notes: z.string().optional(),
        }),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const payment = await ctx.prisma.corePayment.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!payment) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Payment not found',
        });
      }

      const updated = await ctx.prisma.corePayment.update({
        where: { id: input.id },
        data: {
          ...(input.data.amount !== undefined && { amount: input.data.amount }),
          ...(input.data.paymentMethod !== undefined && { paymentMethod: input.data.paymentMethod }),
          ...(input.data.referenceNumber !== undefined && { referenceNumber: input.data.referenceNumber }),
          ...(input.data.status !== undefined && { status: input.data.status }),
          ...(input.data.notes !== undefined && { notes: input.data.notes }),
        },
      });

      return updated;
    }),

  allocate: publicProcedure
    .input(
      z.object({
        paymentId: z.string(),
        allocations: z.array(
          z.object({
            invoiceId: z.string(),
            amount: z.coerce.number(),
          })
        ),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const payment = await ctx.prisma.corePayment.findFirst({
        where: {
          id: input.paymentId,
          businessId,
        },
        include: {
          allocations: true,
        },
      });

      if (!payment) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Payment not found',
        });
      }

      const totalAllocated = input.allocations.reduce(
        (sum, a) => sum + a.amount,
        0
      );

      if (totalAllocated > Number(payment.unallocatedAmount || payment.amount)) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Allocation amount exceeds unallocated amount',
        });
      }

      // Create allocations
      for (const allocation of input.allocations) {
        await ctx.prisma.corePaymentAllocation.create({
          data: {
            paymentId: input.paymentId,
            invoiceId: allocation.invoiceId,
            amount: allocation.amount,
            allocationDate: new Date(),
            createdBy: ctx.user?.id || null,
          },
        });

        // Update invoice paid amount
        const invoice = await ctx.prisma.coreInvoice.findUnique({
          where: { id: allocation.invoiceId },
        });

        if (invoice) {
          const newPaidAmount = Number(invoice.paidAmount) + allocation.amount;
          const newRemainingAmount = Number(invoice.totalAmount) - newPaidAmount;
          const newStatus =
            newRemainingAmount <= 0.01
              ? 'paid'
              : newPaidAmount > 0
              ? 'partial'
              : invoice.status;

          await ctx.prisma.coreInvoice.update({
            where: { id: allocation.invoiceId },
            data: {
              paidAmount: newPaidAmount,
              remainingAmount: newRemainingAmount,
              status: newStatus,
            },
          });
        }
      }

      // Update payment
      const updatedAllocatedAmount =
        Number(payment.allocatedAmount) + totalAllocated;
      const updatedUnallocatedAmount =
        Number(payment.amount) - updatedAllocatedAmount;

      const updated = await ctx.prisma.corePayment.update({
        where: { id: input.paymentId },
        data: {
          allocatedAmount: updatedAllocatedAmount,
          unallocatedAmount: updatedUnallocatedAmount,
          status: updatedUnallocatedAmount <= 0.01 ? 'completed' : 'partial',
        },
        include: {
          allocations: {
            include: {
              invoice: true,
            },
          },
        },
      });

      // Create accounting journal entry
      try {
        const cashAccount = await findAccount(
          ctx.prisma,
          businessId,
          'cash'
        );
        const receivablesAccount = await findAccount(
          ctx.prisma,
          businessId,
          'accounts_receivable'
        );

        await createJournalEntry(ctx.prisma, {
          businessId,
          branchId: payment.branchId || undefined,
          entryDate: payment.paymentDate,
          description: `Payment ${payment.paymentNumber}`,
          referenceType: 'payment',
          referenceId: payment.id,
          sourceSystem: 'billing',
          createdBy: ctx.user?.id || '',
          lines: [
            {
              accountId: cashAccount.id,
              debit: totalAllocated,
              credit: 0,
              description: `Payment ${payment.paymentNumber}`,
            },
            {
              accountId: receivablesAccount.id,
              debit: 0,
              credit: totalAllocated,
              description: `Payment ${payment.paymentNumber}`,
            },
          ],
        });
      } catch (error) {
        console.error('Failed to create accounting entry:', error);
      }

      return updated;
    }),

  stsRecharge: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        customerId: z.string(),
        meterId: z.string(),
        amount: z.coerce.number(),
        rate: z.coerce.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const customer = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.customerId,
          businessId,
        },
      });

      if (!customer) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      const meter = await ctx.prisma.coreMeter.findFirst({
        where: {
          id: input.meterId,
        },
      });

      if (!meter) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Meter not found',
        });
      }

      // Calculate units (simplified - would use tariff rate)
      const rate = input.rate || 10; // Default rate
      const units = input.amount / rate;

      // Generate token (simplified - would call STS API)
      const token = Array.from({ length: 20 }, () =>
        Math.floor(Math.random() * 10)
      ).join('');

      // Generate transaction number
      const year = new Date().getFullYear();
      const count = await ctx.prisma.coreStsTransaction.count({
        where: {
          businessId,
          transactionNumber: {
            startsWith: `STS-${year}-`,
          },
        },
      });
      const transactionNumber = `STS-${year}-${String(count + 1).padStart(6, '0')}`;

      // Create payment
      const paymentCount = await ctx.prisma.corePayment.count({
        where: {
          businessId,
          paymentNumber: {
            startsWith: `PAY-${year}-`,
          },
        },
      });
      const paymentNumber = `PAY-${year}-${String(paymentCount + 1).padStart(6, '0')}`;

      const payment = await ctx.prisma.corePayment.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          paymentNumber,
          customerId: input.customerId,
          paymentDate: new Date(),
          amount: input.amount,
          paymentMethod: 'sts',
          allocatedAmount: input.amount,
          unallocatedAmount: 0,
          status: 'completed',
          collectionPoint: 'pos',
          collectedBy: ctx.user?.id || null,
        },
      });

      // Create STS transaction
      const stsTransaction = await ctx.prisma.coreStsTransaction.create({
        data: {
          businessId,
          transactionNumber,
          customerId: input.customerId,
          meterId: input.meterId,
          transactionDate: new Date(),
          amount: input.amount,
          units,
          rate,
          token,
          tokenType: 'credit',
          status: 'generated',
          paymentId: payment.id,
          createdBy: ctx.user?.id || null,
        },
      });

      // Update prepaid balance
      const prepaidBalance = await ctx.prisma.corePrepaidBalance.findUnique({
        where: { customerId: input.customerId },
      });

      if (prepaidBalance) {
        await ctx.prisma.corePrepaidBalance.update({
          where: { customerId: input.customerId },
          data: {
            currentBalance: Number(prepaidBalance.currentBalance) + units,
            monetaryBalance:
              Number(prepaidBalance.monetaryBalance) + input.amount,
            lastRechargeDate: new Date(),
          },
        });
      } else {
        await ctx.prisma.corePrepaidBalance.create({
          data: {
            customerId: input.customerId,
            meterId: input.meterId,
            currentBalance: units,
            monetaryBalance: input.amount,
            lastRechargeDate: new Date(),
          },
        });
      }

      // Create accounting journal entry
      try {
        const cashAccount = await findAccount(
          ctx.prisma,
          businessId,
          'cash'
        );
        const deferredRevenueAccount = await findAccount(
          ctx.prisma,
          businessId,
          'deferred_revenue'
        );

        await createJournalEntry(ctx.prisma, {
          businessId,
          branchId: input.branchId || undefined,
          entryDate: new Date(),
          description: `STS Recharge ${transactionNumber}`,
          referenceType: 'sts_recharge',
          referenceId: stsTransaction.id,
          sourceSystem: 'billing',
          createdBy: ctx.user?.id || '',
          lines: [
            {
              accountId: cashAccount.id,
              debit: input.amount,
              credit: 0,
              description: `STS Recharge ${transactionNumber}`,
            },
            {
              accountId: deferredRevenueAccount.id,
              debit: 0,
              credit: input.amount,
              description: `STS Recharge ${transactionNumber}`,
            },
          ],
        });
      } catch (error) {
        console.error('Failed to create accounting entry:', error);
      }

      return {
        payment,
        stsTransaction,
        token,
        units,
      };
    }),
});

// ==================== Debts Router ====================

const debtsRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        customerId: z.string().optional(),
        status: z.string().optional(),
        page: z.number().optional().default(1),
        limit: z.number().optional().default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const where: any = {
        customer: {
          businessId,
          ...(input.customerId && { id: input.customerId }),
        },
        ...(input.status && { status: input.status }),
      };

      const [items, total] = await Promise.all([
        ctx.prisma.coreDebt.findMany({
          where,
          include: {
            customer: true,
            paymentPlan: true,
          },
          skip: (input.page - 1) * input.limit,
          take: input.limit,
          orderBy: { dueDate: 'asc' },
        }),
        ctx.prisma.coreDebt.count({ where }),
      ]);

      return { items, total, page: input.page, limit: input.limit };
    }),

  getAging: publicProcedure
    .input(z.object({ businessId: z.string().optional() }))
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const debts = await ctx.prisma.coreDebt.findMany({
        where: {
          customer: {
            businessId,
          },
          status: { in: ['outstanding', 'partial'] },
        },
        include: {
          customer: true,
        },
      });

      const now = new Date();
      const aging = {
        current: 0,
        days1_30: 0,
        days31_60: 0,
        days61_90: 0,
        over90: 0,
      };

      for (const debt of debts) {
        if (!debt.dueDate) continue;

        const daysOverdue = Math.floor(
          (now.getTime() - debt.dueDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        const amount = Number(debt.remainingAmount || debt.originalAmount);

        if (daysOverdue <= 0) {
          aging.current += amount;
        } else if (daysOverdue <= 30) {
          aging.days1_30 += amount;
        } else if (daysOverdue <= 60) {
          aging.days31_60 += amount;
        } else if (daysOverdue <= 90) {
          aging.days61_90 += amount;
        } else {
          aging.over90 += amount;
        }
      }

      return aging;
    }),

  create: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        customerId: z.string(),
        debtType: z.string().optional(),
        originalAmount: z.coerce.number(),
        dueDate: z.coerce.date().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      // Verify customer belongs to business
      const customer = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.customerId,
          businessId,
        },
      });

      if (!customer) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      const debt = await ctx.prisma.coreDebt.create({
        data: {
          customerId: input.customerId,
          debtType: input.debtType || 'invoice',
          originalAmount: input.originalAmount,
          remainingAmount: input.originalAmount,
          dueDate: input.dueDate || null,
          status: 'outstanding',
          notes: input.notes || null,
        },
        include: {
          customer: true,
        },
      });

      return debt;
    }),

  createPaymentPlan: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        customerId: z.string(),
        totalAmount: z.coerce.number(),
        downPayment: z.coerce.number().optional().default(0),
        numberOfInstallments: z.number(),
        startDate: z.coerce.date(),
        interestRate: z.coerce.number().optional().default(0),
        penaltyOnLate: z.coerce.number().optional().default(0),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const customer = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.customerId,
          businessId,
        },
      });

      if (!customer) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      const remainingAmount = input.totalAmount - input.downPayment;
      const installmentAmount = remainingAmount / input.numberOfInstallments;

      // Generate plan number
      const year = new Date().getFullYear();
      const count = await ctx.prisma.corePaymentPlan.count({
        where: {
          businessId,
          planNumber: {
            startsWith: `PLAN-${year}-`,
          },
        },
      });
      const planNumber = `PLAN-${year}-${String(count + 1).padStart(6, '0')}`;

      const plan = await ctx.prisma.corePaymentPlan.create({
        data: {
          businessId,
          planNumber,
          customerId: input.customerId,
          totalAmount: input.totalAmount,
          downPayment: input.downPayment,
          remainingAmount,
          numberOfInstallments: input.numberOfInstallments,
          installmentAmount,
          startDate: input.startDate,
          interestRate: input.interestRate || 0,
          penaltyOnLate: input.penaltyOnLate || 0,
          status: 'active',
          approvedBy: ctx.user?.id || null,
          approvedAt: new Date(),
          installments: {
            create: Array.from({ length: input.numberOfInstallments }, (_, i) => {
              const dueDate = new Date(input.startDate);
              dueDate.setMonth(dueDate.getMonth() + i + 1);
              return {
                installmentNumber: i + 1,
                dueDate,
                amount: installmentAmount,
              };
            }),
          },
        },
        include: {
          installments: true,
        },
      });

      return plan;
    }),
});

// ==================== Meter Readings Router ====================

const meterReadingsRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        meterId: z.string().optional(),
        customerId: z.string().optional(),
        fromDate: z.coerce.date().optional(),
        toDate: z.coerce.date().optional(),
        page: z.number().optional().default(1),
        limit: z.number().optional().default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const where: any = {
        businessId,
        ...(input.meterId && { meterId: input.meterId }),
        ...(input.customerId && { customerId: input.customerId }),
        ...(input.fromDate && { readingDate: { gte: input.fromDate } }),
        ...(input.toDate && { readingDate: { lte: input.toDate } }),
      };

      const [items, total] = await Promise.all([
        ctx.prisma.coreMeterReading.findMany({
          where,
          include: {
            meter: true,
            customer: true,
          },
          skip: (input.page - 1) * input.limit,
          take: input.limit,
          orderBy: { readingDate: 'desc' },
        }),
        ctx.prisma.coreMeterReading.count({ where }),
      ]);

      return { items, total, page: input.page, limit: input.limit };
    }),

  create: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        customerId: z.string().nullable().optional(),
        meterId: z.string(),
        readingDate: z.coerce.date(),
        readingType: z.string().nullable().optional(),
        previousReading: z.coerce.number().nullable().optional(),
        currentReading: z.coerce.number(),
        peakConsumption: z.coerce.number().nullable().optional(),
        offPeakConsumption: z.coerce.number().nullable().optional(),
        reactivePower: z.coerce.number().nullable().optional(),
        powerFactor: z.coerce.number().nullable().optional(),
        readingMethod: z.string().nullable().optional(),
        imagePath: z.string().nullable().optional(),
        notes: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      // Calculate consumption
      const consumption =
        input.previousReading !== null && input.previousReading !== undefined
          ? input.currentReading - input.previousReading
          : null;

      const reading = await ctx.prisma.coreMeterReading.create({
        data: {
          businessId,
          customerId: input.customerId || null,
          meterId: input.meterId,
          readingDate: input.readingDate,
          readingType: input.readingType || null,
          previousReading: input.previousReading || null,
          currentReading: input.currentReading,
          consumption,
          peakConsumption: input.peakConsumption || null,
          offPeakConsumption: input.offPeakConsumption || null,
          reactivePower: input.reactivePower || null,
          powerFactor: input.powerFactor || null,
          isVerified: false,
          readBy: ctx.user?.id || null,
          readingMethod: input.readingMethod || null,
          imagePath: input.imagePath || null,
          notes: input.notes || null,
        },
        include: {
          meter: true,
          customer: true,
        },
      });

      return reading;
    }),
});

// ==================== Billing Cycles Router ====================

const billingCyclesRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        status: z.string().optional(),
        fromDate: z.coerce.date().optional(),
        toDate: z.coerce.date().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      // Filter billing cycles by businessId through invoices relation
      const where: any = {
        invoices: {
          some: {
            businessId, // Filter cycles that have invoices for this business
          },
        },
        ...(input.status && { status: input.status }),
        ...(input.fromDate && { startDate: { gte: input.fromDate } }),
        ...(input.toDate && { endDate: { lte: input.toDate } }),
      };

      const items = await ctx.prisma.coreBillingCycle.findMany({
        where,
        include: {
          invoices: {
            where: { businessId }, // Only include invoices for this business
            select: {
              id: true,
              totalAmount: true,
              status: true,
            },
          },
        },
        orderBy: { startDate: 'desc' },
      });

      return items;
    }),

  findOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const item = await ctx.prisma.coreBillingCycle.findFirst({
        where: {
          id: input.id,
          invoices: {
            some: {
              businessId, // Verify cycle belongs to this business through invoices
            },
          },
        },
        include: {
          invoices: {
            where: { businessId }, // Only include invoices for this business
            include: {
              customer: true,
            },
          },
        },
      });

      if (!item) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Billing cycle not found',
        });
      }

      return item;
    }),

  create: publicProcedure
    .input(
      z.object({
        cycleCode: z.string(),
        cycleName: z.string().optional(),
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
        readingStartDate: z.coerce.date().optional(),
        readingEndDate: z.coerce.date().optional(),
        billingDate: z.coerce.date().optional(),
        dueDate: z.coerce.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      // Check if cycle code already exists (globally unique)
      const existing = await ctx.prisma.coreBillingCycle.findUnique({
        where: { cycleCode: input.cycleCode },
      });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Billing cycle code already exists',
        });
      }

      // Note: CoreBillingCycle doesn't have businessId directly
      // Business isolation is maintained through invoices created in this cycle
      const cycle = await ctx.prisma.coreBillingCycle.create({
        data: {
          cycleCode: input.cycleCode,
          cycleName: input.cycleName || null,
          startDate: input.startDate,
          endDate: input.endDate,
          readingStartDate: input.readingStartDate || null,
          readingEndDate: input.readingEndDate || null,
          billingDate: input.billingDate || null,
          dueDate: input.dueDate || null,
          status: 'reading', // Start in reading phase
        },
      });

      return cycle;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        cycleName: z.string().optional(),
        startDate: z.coerce.date().optional(),
        endDate: z.coerce.date().optional(),
        readingStartDate: z.coerce.date().optional(),
        readingEndDate: z.coerce.date().optional(),
        billingDate: z.coerce.date().optional(),
        dueDate: z.coerce.date().optional(),
        status: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      const { id, ...updateData } = input;

      // Verify cycle belongs to this business through invoices
      const existing = await ctx.prisma.coreBillingCycle.findFirst({
        where: {
          id,
          invoices: {
            some: {
              businessId, // Verify through invoices
            },
          },
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Billing cycle not found',
        });
      }

      const cycle = await ctx.prisma.coreBillingCycle.update({
        where: { id },
        data: {
          ...(updateData.cycleName !== undefined && { cycleName: updateData.cycleName }),
          ...(updateData.startDate !== undefined && { startDate: updateData.startDate }),
          ...(updateData.endDate !== undefined && { endDate: updateData.endDate }),
          ...(updateData.readingStartDate !== undefined && { readingStartDate: updateData.readingStartDate }),
          ...(updateData.readingEndDate !== undefined && { readingEndDate: updateData.readingEndDate }),
          ...(updateData.billingDate !== undefined && { billingDate: updateData.billingDate }),
          ...(updateData.dueDate !== undefined && { dueDate: updateData.dueDate }),
          ...(updateData.status !== undefined && { status: updateData.status }),
        },
      });

      return cycle;
    }),

  generateInvoices: publicProcedure
    .input(
      z.object({
        cycleId: z.string(),
        customerIds: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      // Verify cycle belongs to this business through invoices
      const cycle = await ctx.prisma.coreBillingCycle.findFirst({
        where: {
          id: input.cycleId,
          invoices: {
            some: {
              businessId, // Verify through invoices
            },
          },
        },
      });

      if (!cycle) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Billing cycle not found',
        });
      }

      if (cycle.status !== 'billing') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Billing cycle must be in billing phase to generate invoices',
        });
      }

      // Get customers to bill
      const where: any = {
        businessId,
        status: 'active',
        ...(input.customerIds && input.customerIds.length > 0 && { id: { in: input.customerIds } }),
      };

      const customers = await ctx.prisma.coreCustomer.findMany({
        where,
        include: {
          meter: true,
          tariff: true,
        },
      });

      const generatedInvoices: any[] = [];
      const errors: any[] = [];

      for (const customer of customers) {
        try {
          // Get latest meter reading
          const latestReading = await ctx.prisma.coreMeterReading.findFirst({
            where: {
              meterId: customer.meterId || undefined,
              readingDate: {
                gte: cycle.readingStartDate || cycle.startDate,
                lte: cycle.readingEndDate || cycle.endDate,
              },
            },
            orderBy: { readingDate: 'desc' },
          });

          if (!latestReading) {
            errors.push({ customerId: customer.id, error: 'No meter reading found' });
            continue;
          }

          // Get previous reading (from last invoice)
          const lastInvoice = await ctx.prisma.coreInvoice.findFirst({
            where: {
              customerId: customer.id,
              status: { in: ['issued', 'partial', 'paid'] },
            },
            orderBy: { invoiceDate: 'desc' },
          });

          const previousReading = lastInvoice?.currentReading || latestReading.previousReading || 0;
          const currentReading = Number(latestReading.currentReading);
          const consumption = currentReading - Number(previousReading);

          if (consumption <= 0) {
            errors.push({ customerId: customer.id, error: 'Invalid consumption' });
            continue;
          }

          // Calculate charges using tariff
          let energyCharges = 0;
          let fixedCharges = 0;
          let meterRent = 0;

          if (customer.tariff) {
            // Apply tiered pricing
            const tariffTiers = await ctx.prisma.coreTariffTier.findMany({
              where: { tariffId: customer.tariff.id },
              orderBy: { tierNumber: 'asc' },
            });

            let remainingConsumption = consumption;
            for (const tier of tariffTiers) {
              const tierFrom = Number(tier.fromUnits);
              const tierTo = tier.toUnits ? Number(tier.toUnits) : Infinity;
              const tierRate = Number(tier.rate);

              if (remainingConsumption <= 0) break;

              const tierConsumption = Math.min(
                remainingConsumption,
                tierTo - tierFrom
              );

              if (tierConsumption > 0) {
                energyCharges += tierConsumption * tierRate;
                remainingConsumption -= tierConsumption;
              }
            }

            // Fixed charges and meter rent are not in CoreTariff model
            // Use default values or get from configuration
            fixedCharges = 0; // TODO: Get from configuration or subscription
            meterRent = 0; // TODO: Get from configuration or subscription
          }

          const subtotal = energyCharges + fixedCharges + meterRent;
          const taxAmount = subtotal * 0.05; // 5% tax (configurable)
          
          // Calculate previous balance from unpaid invoices
          const unpaidInvoices = await ctx.prisma.coreInvoice.findMany({
            where: {
              customerId: customer.id,
              status: { in: ['issued', 'partial', 'overdue'] },
            },
          });
          const previousBalance = unpaidInvoices.reduce(
            (sum, inv) => sum + Number(inv.remainingAmount || 0),
            0
          );
          
          const totalAmount = subtotal + taxAmount + previousBalance;

          // Generate invoice number
          const year = new Date().getFullYear();
          const count = await ctx.prisma.coreInvoice.count({
            where: {
              businessId,
              invoiceNumber: {
                startsWith: `INV-${year}-`,
              },
            },
          });
          const invoiceNumber = `INV-${year}-${String(count + 1).padStart(6, '0')}`;

          // Create invoice (status: draft - requires approval)
          const invoice = await ctx.prisma.coreInvoice.create({
            data: {
              businessId,
              branchId: customer.branchId || null,
              customerId: customer.id,
              billingCycleId: cycle.id,
              invoiceNumber,
              invoiceDate: cycle.billingDate || new Date(),
              dueDate: cycle.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              periodFrom: cycle.startDate,
              periodTo: cycle.endDate,
              previousReading: previousReading,
              currentReading: currentReading,
              consumption: consumption,
              energyCharges: energyCharges,
              fixedCharges: fixedCharges,
              meterRent: meterRent,
              subtotal: subtotal,
              taxAmount: taxAmount,
              previousBalance: previousBalance,
              totalAmount: totalAmount,
              remainingAmount: totalAmount,
              status: 'draft', // Draft status - requires approval
            },
          });

          // Create invoice items
          await ctx.prisma.coreInvoiceItem.create({
            data: {
              invoiceId: invoice.id,
              itemType: 'energy',
              description: `Energy consumption: ${consumption} units`,
              quantity: consumption,
              unitPrice: energyCharges / consumption,
              amount: energyCharges,
            },
          });

          if (fixedCharges > 0) {
            await ctx.prisma.coreInvoiceItem.create({
              data: {
                invoiceId: invoice.id,
                itemType: 'fixed',
                description: 'Fixed charges',
                quantity: 1,
                unitPrice: fixedCharges,
                amount: fixedCharges,
              },
            });
          }

          if (meterRent > 0) {
            await ctx.prisma.coreInvoiceItem.create({
              data: {
                invoiceId: invoice.id,
                itemType: 'meter_rent',
                description: 'Meter rent',
                quantity: 1,
                unitPrice: meterRent,
                amount: meterRent,
              },
            });
          }

          // Note: Customer balance is calculated from invoices
          // No direct balance field in CoreCustomer model

          // Create accounting journal entry
          try {
            const accountsReceivableAccount = await findAccount(ctx.prisma, businessId, 'accounts_receivable');
            const revenueAccount = await findAccount(ctx.prisma, businessId, 'revenue');
            const taxPayableAccount = await findAccount(ctx.prisma, businessId, 'tax_payable');

            await createJournalEntry(ctx.prisma, {
              businessId,
              branchId: customer.branchId || undefined,
              entryDate: invoice.invoiceDate,
              description: `Invoice ${invoiceNumber} - ${customer.name}`,
              referenceType: 'invoice',
              referenceId: invoice.id,
              sourceSystem: 'billing',
              createdBy: ctx.user?.id || '',
              lines: [
                {
                  accountId: accountsReceivableAccount.id,
                  debit: totalAmount,
                  credit: 0,
                  description: `Invoice ${invoiceNumber}`,
                },
                {
                  accountId: revenueAccount.id,
                  debit: 0,
                  credit: subtotal,
                  description: `Revenue from invoice ${invoiceNumber}`,
                },
                {
                  accountId: taxPayableAccount.id,
                  debit: 0,
                  credit: taxAmount,
                  description: `Tax from invoice ${invoiceNumber}`,
                },
              ],
            });
          } catch (error) {
            console.error('Failed to create accounting entry:', error);
            // Don't fail the invoice creation if accounting fails
          }

          generatedInvoices.push(invoice);
        } catch (error: any) {
          errors.push({ customerId: customer.id, error: error.message });
        }
      }

      return {
        generated: generatedInvoices.length,
        errors: errors.length,
        invoices: generatedInvoices,
        errorDetails: errors,
      };
    }),

  moveToBilling: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const cycle = await ctx.prisma.coreBillingCycle.findFirst({
        where: {
          id: input.id,
          invoices: {
            some: {
              businessId, // Verify through invoices
            },
          },
        },
      });

      if (!cycle) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Billing cycle not found',
        });
      }

      if (cycle.status !== 'reading') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Billing cycle must be in reading phase to move to billing',
        });
      }

      const updated = await ctx.prisma.coreBillingCycle.update({
        where: { id: input.id },
        data: { status: 'billing' },
      });

      return updated;
    }),

  close: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const cycle = await ctx.prisma.coreBillingCycle.findFirst({
        where: {
          id: input.id,
          invoices: {
            some: {
              businessId, // Verify through invoices
            },
          },
        },
      });

      if (!cycle) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Billing cycle not found',
        });
      }

      if (cycle.status !== 'billing') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Billing cycle must be in billing phase to close',
        });
      }

      const updated = await ctx.prisma.coreBillingCycle.update({
        where: { id: input.id },
        data: { status: 'closed' },
      });

      return updated;
    }),

  generatePreInvoices: publicProcedure
    .input(
      z.object({
        cycleId: z.string(),
        readingIds: z.array(z.string()).optional(), // Optional: specific readings, or all approved readings
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      // Verify cycle belongs to this business (check if it has any invoices for this business, or allow if no invoices yet)
      const cycle = await ctx.prisma.coreBillingCycle.findFirst({
        where: {
          id: input.cycleId,
          OR: [
            {
              invoices: {
                some: {
                  businessId, // Has invoices for this business
                },
              },
            },
            {
              invoices: {
                none: {}, // No invoices yet (new cycle)
              },
            },
          ],
        },
      });

      if (!cycle) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Billing cycle not found',
        });
      }

      if (cycle.status !== 'reading') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'PreInvoices can only be generated in reading phase',
        });
      }

      // Get approved readings for this cycle
      const where: any = {
        businessId,
        readingDate: {
          gte: cycle.readingStartDate || cycle.startDate,
          lte: cycle.readingEndDate || cycle.endDate,
        },
        isVerified: true, // Only approved readings
        ...(input.readingIds && input.readingIds.length > 0 && { id: { in: input.readingIds } }),
      };

      const readings = await ctx.prisma.coreMeterReading.findMany({
        where,
        include: {
          customer: {
            include: {
              tariff: true,
              meter: true,
            },
          },
        },
      });

      const generatedPreInvoices: any[] = [];
      const errors: any[] = [];

      for (const reading of readings) {
        try {
          if (!reading.customer) {
            errors.push({ readingId: reading.id, error: 'No customer found' });
            continue;
          }

          // Get previous reading (from last invoice or previous cycle)
          const lastInvoice = await ctx.prisma.coreInvoice.findFirst({
            where: {
              customerId: reading.customer.id,
              status: { in: ['issued', 'partial', 'paid', 'pre_invoice'] },
            },
            orderBy: { invoiceDate: 'desc' },
          });

          const previousReading = lastInvoice?.currentReading || reading.previousReading || 0;
          const currentReading = Number(reading.currentReading);
          const consumption = currentReading - Number(previousReading);

          if (consumption <= 0) {
            errors.push({ readingId: reading.id, error: 'Invalid consumption' });
            continue;
          }

          // Calculate charges using tariff
          let energyCharges = 0;
          let fixedCharges = 0;
          let meterRent = 0;

          if (reading.customer.tariff) {
            // Apply tiered pricing
            const tariffTiers = await ctx.prisma.coreTariffTier.findMany({
              where: { tariffId: reading.customer.tariff.id },
              orderBy: { tierNumber: 'asc' },
            });

            let remainingConsumption = consumption;
            for (const tier of tariffTiers) {
              const tierFrom = Number(tier.fromUnits);
              const tierTo = tier.toUnits ? Number(tier.toUnits) : Infinity;
              const tierRate = Number(tier.rate);

              if (remainingConsumption <= 0) break;

              const tierConsumption = Math.min(
                remainingConsumption,
                tierTo - tierFrom
              );

              if (tierConsumption > 0) {
                energyCharges += tierConsumption * tierRate;
                remainingConsumption -= tierConsumption;
              }
            }

            // Fixed charges and meter rent are not in CoreTariff model
            fixedCharges = 0; // TODO: Get from configuration or subscription
            meterRent = 0; // TODO: Get from configuration or subscription
          }

          const subtotal = energyCharges + fixedCharges + meterRent;
          const taxAmount = subtotal * 0.05; // 5% tax (configurable)
          
          // Calculate previous balance from unpaid invoices
          const unpaidInvoices = await ctx.prisma.coreInvoice.findMany({
            where: {
              customerId: reading.customer.id,
              status: { in: ['issued', 'partial', 'overdue'] },
            },
          });
          const previousBalance = unpaidInvoices.reduce(
            (sum, inv) => sum + Number(inv.remainingAmount || 0),
            0
          );
          
          const totalAmount = subtotal + taxAmount + previousBalance;

          // Generate preInvoice number
          const year = new Date().getFullYear();
          const count = await ctx.prisma.coreInvoice.count({
            where: {
              businessId,
              invoiceNumber: {
                startsWith: `PRE-${year}-`,
              },
            },
          });
          const invoiceNumber = `PRE-${year}-${String(count + 1).padStart(6, '0')}`;

          // Create preInvoice (status: pre_invoice)
          const preInvoice = await ctx.prisma.coreInvoice.create({
            data: {
              businessId,
              branchId: reading.customer.branchId || null,
              customerId: reading.customer.id,
              billingCycleId: cycle.id,
              invoiceNumber,
              invoiceDate: cycle.billingDate || new Date(),
              dueDate: cycle.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              periodFrom: cycle.startDate,
              periodTo: cycle.endDate,
              previousReading: previousReading,
              currentReading: currentReading,
              consumption: consumption,
              energyCharges: energyCharges,
              fixedCharges: fixedCharges,
              meterRent: meterRent,
              subtotal: subtotal,
              taxAmount: taxAmount,
              previousBalance: previousBalance,
              totalAmount: totalAmount,
              remainingAmount: totalAmount,
              status: 'pre_invoice', // PreInvoice status
            },
          });

          // Create invoice items
          await ctx.prisma.coreInvoiceItem.create({
            data: {
              invoiceId: preInvoice.id,
              itemType: 'energy',
              description: `Energy consumption: ${consumption} units`,
              quantity: consumption,
              unitPrice: energyCharges / consumption,
              amount: energyCharges,
            },
          });

          if (fixedCharges > 0) {
            await ctx.prisma.coreInvoiceItem.create({
              data: {
                invoiceId: preInvoice.id,
                itemType: 'fixed',
                description: 'Fixed charges',
                quantity: 1,
                unitPrice: fixedCharges,
                amount: fixedCharges,
              },
            });
          }

          if (meterRent > 0) {
            await ctx.prisma.coreInvoiceItem.create({
              data: {
                invoiceId: preInvoice.id,
                itemType: 'meter_rent',
                description: 'Meter rent',
                quantity: 1,
                unitPrice: meterRent,
                amount: meterRent,
              },
            });
          }

          generatedPreInvoices.push(preInvoice);
        } catch (error: any) {
          errors.push({ readingId: reading.id, error: error.message });
        }
      }

      return {
        generated: generatedPreInvoices.length,
        errors: errors.length,
        preInvoices: generatedPreInvoices,
        errorDetails: errors,
      };
    }),

  approveReading: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const reading = await ctx.prisma.coreMeterReading.findUnique({
        where: { id: input.id },
      });

      if (!reading) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Meter reading not found',
        });
      }

      const updated = await ctx.prisma.coreMeterReading.update({
        where: { id: input.id },
        data: {
          isVerified: true,
          verificationNotes: 'Approved',
        },
      });

      return updated;
    }),
});

// ==================== Tariffs Router ====================

const tariffsRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        type: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      // Filter tariffs by customers that belong to this business
      // Note: CoreTariff doesn't have businessId, so we filter through customers
      const items = await ctx.prisma.coreTariff.findMany({
        where: {
          ...(input.type && { type: input.type }),
          ...(input.isActive !== undefined && { isActive: input.isActive }),
          customers: {
            some: {
              businessId, // Only tariffs used by customers in this business
            },
          },
        },
        include: {
          tiers: {
            orderBy: { tierNumber: 'asc' },
          },
        },
      });

      return items;
    }),

  findOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      // Verify tariff is used by customers in this business
      const item = await ctx.prisma.coreTariff.findFirst({
        where: {
          id: input.id,
          customers: {
            some: {
              businessId, // Verify through customers
            },
          },
        },
        include: {
          tiers: {
            orderBy: { tierNumber: 'asc' },
          },
        },
      });

      if (!item) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Tariff not found',
        });
      }

      return item;
    }),
});

// ==================== Disconnections Router ====================

const disconnectionsRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        customerId: z.string().optional(),
        status: z.string().optional(),
        orderType: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const where: any = {
        businessId,
        ...(input.customerId && { customerId: input.customerId }),
        ...(input.status && { status: input.status }),
        ...(input.orderType && { orderType: input.orderType }),
      };

      const items = await ctx.prisma.coreDisconnectionOrder.findMany({
        where,
        include: {
          customer: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return items;
    }),

  create: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        customerId: z.string(),
        orderType: z.string(),
        reason: z.string().nullable().optional(),
        scheduledDate: z.coerce.date().nullable().optional(),
        notes: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const customer = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.customerId,
          businessId,
        },
      });

      if (!customer) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      // Generate order number
      const year = new Date().getFullYear();
      const count = await ctx.prisma.coreDisconnectionOrder.count({
        where: {
          businessId,
          orderNumber: {
            startsWith: `ORD-${year}-`,
          },
        },
      });
      const orderNumber = `ORD-${year}-${String(count + 1).padStart(6, '0')}`;

      const order = await ctx.prisma.coreDisconnectionOrder.create({
        data: {
          businessId,
          orderNumber,
          customerId: input.customerId,
          orderType: input.orderType,
          reason: input.reason || null,
          scheduledDate: input.scheduledDate || null,
          status: 'pending',
          notes: input.notes || null,
        },
        include: {
          customer: true,
        },
      });

      return order;
    }),
});

// ==================== POS Router ====================

const posRouter = router({
  search: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const customers = await ctx.prisma.coreCustomer.findMany({
        where: {
          businessId,
          OR: [
            { customerNumber: { contains: input.query, mode: 'insensitive' } },
            { name: { contains: input.query, mode: 'insensitive' } },
            { mobile: { contains: input.query, mode: 'insensitive' } },
            { meter: { serialNumber: { contains: input.query, mode: 'insensitive' } } },
          ],
        },
        include: {
          meter: true,
          tariff: true,
          invoices: {
            where: {
              status: { in: ['issued', 'partial', 'overdue'] },
            },
            orderBy: { dueDate: 'asc' },
            take: 5,
          },
          prepaidBalance: true,
        },
        take: 10,
      });

      return customers;
    }),

  getCustomer: publicProcedure
    .input(z.object({ meterNumber: z.string().optional(), customerId: z.string().optional() }))
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const where: any = {
        businessId,
        ...(input.customerId && { id: input.customerId }),
        ...(input.meterNumber && {
          meter: {
            serialNumber: input.meterNumber,
          },
        }),
      };

      const customer = await ctx.prisma.coreCustomer.findFirst({
        where,
        include: {
          meter: true,
          tariff: true,
          invoices: {
            where: {
              status: { in: ['issued', 'partial', 'overdue'] },
            },
            orderBy: { dueDate: 'asc' },
          },
          prepaidBalance: true,
        },
      });

      if (!customer) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      return customer;
    }),

  stsRecharge: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        customerId: z.string(),
        meterId: z.string(),
        amount: z.coerce.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const customer = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.customerId,
          businessId,
        },
      });

      if (!customer) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      const meter = await ctx.prisma.coreMeter.findFirst({
        where: {
          id: input.meterId,
        },
      });

      if (!meter) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Meter not found',
        });
      }

      // Calculate units
      const rate = 10; // Default rate - would get from tariff
      const units = input.amount / rate;

      // Generate token
      const token = Array.from({ length: 20 }, () =>
        Math.floor(Math.random() * 10)
      ).join('');

      // Generate transaction number
      const year = new Date().getFullYear();
      const count = await ctx.prisma.coreStsTransaction.count({
        where: {
          businessId,
          transactionNumber: {
            startsWith: `STS-${year}-`,
          },
        },
      });
      const transactionNumber = `STS-${year}-${String(count + 1).padStart(6, '0')}`;

      // Create payment
      const paymentCount = await ctx.prisma.corePayment.count({
        where: {
          businessId,
          paymentNumber: {
            startsWith: `PAY-${year}-`,
          },
        },
      });
      const paymentNumber = `PAY-${year}-${String(paymentCount + 1).padStart(6, '0')}`;

      const payment = await ctx.prisma.corePayment.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          paymentNumber,
          customerId: input.customerId,
          paymentDate: new Date(),
          amount: input.amount,
          paymentMethod: 'sts',
          allocatedAmount: input.amount,
          unallocatedAmount: 0,
          status: 'completed',
          collectionPoint: 'pos',
          collectedBy: ctx.user?.id || null,
        },
      });

      // Create STS transaction
      const stsTransaction = await ctx.prisma.coreStsTransaction.create({
        data: {
          businessId,
          transactionNumber,
          customerId: input.customerId,
          meterId: input.meterId,
          transactionDate: new Date(),
          amount: input.amount,
          units,
          rate,
          token,
          tokenType: 'credit',
          status: 'generated',
          paymentId: payment.id,
          createdBy: ctx.user?.id || null,
        },
      });

      // Update prepaid balance
      const prepaidBalance = await ctx.prisma.corePrepaidBalance.findUnique({
        where: { customerId: input.customerId },
      });

      if (prepaidBalance) {
        await ctx.prisma.corePrepaidBalance.update({
          where: { customerId: input.customerId },
          data: {
            currentBalance: Number(prepaidBalance.currentBalance) + units,
            monetaryBalance:
              Number(prepaidBalance.monetaryBalance) + input.amount,
            lastRechargeDate: new Date(),
          },
        });
      } else {
        await ctx.prisma.corePrepaidBalance.create({
          data: {
            customerId: input.customerId,
            meterId: input.meterId,
            currentBalance: units,
            monetaryBalance: input.amount,
            lastRechargeDate: new Date(),
          },
        });
      }

      // Create accounting journal entry
      try {
        const cashAccount = await findAccount(ctx.prisma, businessId, 'cash');
        const deferredRevenueAccount = await findAccount(
          ctx.prisma,
          businessId,
          'deferred_revenue'
        );

        await createJournalEntry(ctx.prisma, {
          businessId,
          branchId: input.branchId || undefined,
          entryDate: new Date(),
          description: `STS Recharge ${transactionNumber}`,
          referenceType: 'sts_recharge',
          referenceId: stsTransaction.id,
          sourceSystem: 'billing',
          createdBy: ctx.user?.id || '',
          lines: [
            {
              accountId: cashAccount.id,
              debit: input.amount,
              credit: 0,
              description: `STS Recharge ${transactionNumber}`,
            },
            {
              accountId: deferredRevenueAccount.id,
              debit: 0,
              credit: input.amount,
              description: `STS Recharge ${transactionNumber}`,
            },
          ],
        });
      } catch (error) {
        console.error('Failed to create accounting entry:', error);
      }

      return {
        payment,
        stsTransaction,
        token,
        units,
      };
    }),

  payInvoice: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        customerId: z.string(),
        invoiceId: z.string(),
        amount: z.coerce.number(),
        paymentMethod: z.string().optional().default('cash'),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      // Create payment
      const year = new Date().getFullYear();
      const count = await ctx.prisma.corePayment.count({
        where: {
          businessId,
          paymentNumber: {
            startsWith: `PAY-${year}-`,
          },
        },
      });
      const paymentNumber = `PAY-${year}-${String(count + 1).padStart(6, '0')}`;

      const payment = await ctx.prisma.corePayment.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          paymentNumber,
          customerId: input.customerId,
          paymentDate: new Date(),
          amount: input.amount,
          paymentMethod: input.paymentMethod,
          allocatedAmount: 0,
          unallocatedAmount: input.amount,
          status: 'completed',
          collectionPoint: 'pos',
          collectedBy: ctx.user?.id || null,
        },
      });

      // Allocate to invoice
      await ctx.prisma.corePaymentAllocation.create({
        data: {
          paymentId: payment.id,
          invoiceId: input.invoiceId,
          amount: input.amount,
          allocationDate: new Date(),
          createdBy: ctx.user?.id || null,
        },
      });

      // Update invoice
      const invoice = await ctx.prisma.coreInvoice.findUnique({
        where: { id: input.invoiceId },
      });

      if (invoice) {
        const newPaidAmount = Number(invoice.paidAmount) + input.amount;
        const newRemainingAmount = Number(invoice.totalAmount) - newPaidAmount;
        const newStatus =
          newRemainingAmount <= 0.01
            ? 'paid'
            : newPaidAmount > 0
            ? 'partial'
            : invoice.status;

        await ctx.prisma.coreInvoice.update({
          where: { id: input.invoiceId },
          data: {
            paidAmount: newPaidAmount,
            remainingAmount: newRemainingAmount,
            status: newStatus,
          },
        });
      }

      // Create accounting entry
      try {
        const cashAccount = await findAccount(ctx.prisma, businessId, 'cash');
        const receivablesAccount = await findAccount(
          ctx.prisma,
          businessId,
          'accounts_receivable'
        );

        await createJournalEntry(ctx.prisma, {
          businessId,
          branchId: input.branchId || undefined,
          entryDate: new Date(),
          description: `Payment ${paymentNumber}`,
          referenceType: 'payment',
          referenceId: payment.id,
          sourceSystem: 'billing',
          createdBy: ctx.user?.id || '',
          lines: [
            {
              accountId: cashAccount.id,
              debit: input.amount,
              credit: 0,
              description: `Payment ${paymentNumber}`,
            },
            {
              accountId: receivablesAccount.id,
              debit: 0,
              credit: input.amount,
              description: `Payment ${paymentNumber}`,
            },
          ],
        });
      } catch (error) {
        console.error('Failed to create accounting entry:', error);
      }

      return payment;
    }),

  getDailySummary: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        date: z.coerce.date().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      const date = input.date || new Date();
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const where: any = {
        businessId,
        ...(input.branchId !== undefined && { branchId: input.branchId }),
        paymentDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: 'completed',
      };

      const payments = await ctx.prisma.corePayment.findMany({
        where,
        include: {
          customer: true,
        },
      });

      const totalAmount = payments.reduce(
        (sum, p) => sum + Number(p.amount),
        0
      );

      return {
        date,
        totalPayments: payments.length,
        totalAmount,
        payments,
      };
    }),
});

// ==================== Portal Router (Customer Self-Service) ====================

const portalRouter = router({
  auth: router({
    login: publicProcedure
      .input(
        z.object({
          mobile: z.string(),
          password: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Simplified - would implement proper customer authentication
        const customer = await ctx.prisma.coreCustomer.findFirst({
          where: {
            mobile: input.mobile,
          },
        });

        if (!customer) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid credentials',
          });
        }

        return {
          customer,
          token: 'customer-token', // Would generate JWT
        };
      }),
  }),

  account: router({
    getProfile: publicProcedure
      .input(z.object({ customerId: z.string() }))
      .query(async ({ ctx, input }) => {
        const customer = await ctx.prisma.coreCustomer.findUnique({
          where: { id: input.customerId },
          include: {
            meter: true,
            tariff: true,
            prepaidBalance: true,
          },
        });

        if (!customer) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Customer not found',
          });
        }

        return customer;
      }),
  }),

  invoices: router({
    findAll: publicProcedure
      .input(
        z.object({
          customerId: z.string(),
          status: z.string().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const invoices = await ctx.prisma.coreInvoice.findMany({
          where: {
            customerId: input.customerId,
            ...(input.status && { status: input.status }),
          },
          include: {
            items: true,
          },
          orderBy: { invoiceDate: 'desc' },
        });

        return invoices;
      }),

    findOne: publicProcedure
      .input(z.object({ id: z.string(), customerId: z.string() }))
      .query(async ({ ctx, input }) => {
        const invoice = await ctx.prisma.coreInvoice.findFirst({
          where: {
            id: input.id,
            customerId: input.customerId,
          },
          include: {
            items: true,
          },
        });

        if (!invoice) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Invoice not found',
          });
        }

        return invoice;
      }),
  }),

  sts: router({
    recharge: publicProcedure
      .input(
        z.object({
          customerId: z.string(),
          meterId: z.string(),
          amount: z.coerce.number(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

        const customer = await ctx.prisma.coreCustomer.findFirst({
          where: {
            id: input.customerId,
            businessId,
          },
        });

        if (!customer) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Customer not found',
          });
        }

        const meter = await ctx.prisma.coreMeter.findFirst({
          where: {
            id: input.meterId,
          },
        });

        if (!meter) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Meter not found',
          });
        }

        // Calculate units
        const rate = 10; // Default rate
        const units = input.amount / rate;

        // Generate token
        const token = Array.from({ length: 20 }, () =>
          Math.floor(Math.random() * 10)
        ).join('');

        // Generate transaction number
        const year = new Date().getFullYear();
        const count = await ctx.prisma.coreStsTransaction.count({
          where: {
            businessId,
            transactionNumber: {
              startsWith: `STS-${year}-`,
            },
          },
        });
        const transactionNumber = `STS-${year}-${String(count + 1).padStart(6, '0')}`;

        // Create payment
        const paymentCount = await ctx.prisma.corePayment.count({
          where: {
            businessId,
            paymentNumber: {
              startsWith: `PAY-${year}-`,
            },
          },
        });
        const paymentNumber = `PAY-${year}-${String(paymentCount + 1).padStart(6, '0')}`;

        const payment = await ctx.prisma.corePayment.create({
          data: {
            businessId,
            paymentNumber,
            customerId: input.customerId,
            paymentDate: new Date(),
            amount: input.amount,
            paymentMethod: 'sts',
            allocatedAmount: input.amount,
            unallocatedAmount: 0,
            status: 'completed',
            collectionPoint: 'online',
          },
        });

        // Create STS transaction
        const stsTransaction = await ctx.prisma.coreStsTransaction.create({
          data: {
            businessId,
            transactionNumber,
            customerId: input.customerId,
            meterId: input.meterId,
            transactionDate: new Date(),
            amount: input.amount,
            units,
            rate,
            token,
            tokenType: 'credit',
            status: 'generated',
            paymentId: payment.id,
          },
        });

        // Update prepaid balance
        const prepaidBalance = await ctx.prisma.corePrepaidBalance.findUnique({
          where: { customerId: input.customerId },
        });

        if (prepaidBalance) {
          await ctx.prisma.corePrepaidBalance.update({
            where: { customerId: input.customerId },
            data: {
              currentBalance: Number(prepaidBalance.currentBalance) + units,
              monetaryBalance:
                Number(prepaidBalance.monetaryBalance) + input.amount,
              lastRechargeDate: new Date(),
            },
          });
        } else {
          await ctx.prisma.corePrepaidBalance.create({
            data: {
              customerId: input.customerId,
              meterId: input.meterId,
              currentBalance: units,
              monetaryBalance: input.amount,
              lastRechargeDate: new Date(),
            },
          });
        }

        // Create accounting journal entry
        try {
          const cashAccount = await findAccount(ctx.prisma, businessId, 'cash');
          const deferredRevenueAccount = await findAccount(
            ctx.prisma,
            businessId,
            'deferred_revenue'
          );

          await createJournalEntry(ctx.prisma, {
            businessId,
            entryDate: new Date(),
            description: `STS Recharge ${transactionNumber}`,
            referenceType: 'sts_recharge',
            referenceId: stsTransaction.id,
            sourceSystem: 'billing',
            createdBy: ctx.user?.id || '',
            lines: [
              {
                accountId: cashAccount.id,
                debit: input.amount,
                credit: 0,
                description: `STS Recharge ${transactionNumber}`,
              },
              {
                accountId: deferredRevenueAccount.id,
                debit: 0,
                credit: input.amount,
                description: `STS Recharge ${transactionNumber}`,
              },
            ],
          });
        } catch (error) {
          console.error('Failed to create accounting entry:', error);
        }

        return {
          payment,
          stsTransaction,
          token,
          units,
        };
      }),

    getHistory: publicProcedure
      .input(
        z.object({
          customerId: z.string(),
          limit: z.number().optional().default(20),
        })
      )
      .query(async ({ ctx, input }) => {
        const transactions = await ctx.prisma.coreStsTransaction.findMany({
          where: {
            customerId: input.customerId,
          },
          orderBy: { transactionDate: 'desc' },
          take: input.limit,
        });

        return transactions;
      }),
  }),
});

// ==================== Reports Router ====================

const reportsRouter = router({
  getDailyClosing: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        date: z.coerce.date().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      const date = input.date || new Date();
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const where: any = {
        businessId,
        ...(input.branchId !== undefined && { branchId: input.branchId }),
        paymentDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: 'completed',
      };

      const payments = await ctx.prisma.corePayment.findMany({
        where,
        include: {
          customer: true,
        },
      });

      const totalCash = payments
        .filter((p) => p.paymentMethod === 'cash')
        .reduce((sum, p) => sum + Number(p.amount), 0);
      const totalBank = payments
        .filter((p) => p.paymentMethod === 'bank_transfer')
        .reduce((sum, p) => sum + Number(p.amount), 0);
      const totalCard = payments
        .filter((p) => p.paymentMethod === 'card')
        .reduce((sum, p) => sum + Number(p.amount), 0);
      const totalSts = payments
        .filter((p) => p.paymentMethod === 'sts')
        .reduce((sum, p) => sum + Number(p.amount), 0);

      return {
        date,
        totalPayments: payments.length,
        totalAmount: payments.reduce((sum, p) => sum + Number(p.amount), 0),
        byMethod: {
          cash: totalCash,
          bank: totalBank,
          card: totalCard,
          sts: totalSts,
        },
        payments,
      };
    }),

  getArAging: publicProcedure
    .input(z.object({ businessId: z.string().optional() }))
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const debts = await ctx.prisma.coreDebt.findMany({
        where: {
          customer: {
            businessId,
          },
          status: { in: ['outstanding', 'partial'] },
        },
        include: {
          customer: true,
        },
      });

      const now = new Date();
      const aging = {
        current: 0,
        days1_30: 0,
        days31_60: 0,
        days61_90: 0,
        over90: 0,
      };

      for (const debt of debts) {
        if (!debt.dueDate) continue;

        const daysOverdue = Math.floor(
          (now.getTime() - debt.dueDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        const amount = Number(debt.remainingAmount || debt.originalAmount);

        if (daysOverdue <= 0) {
          aging.current += amount;
        } else if (daysOverdue <= 30) {
          aging.days1_30 += amount;
        } else if (daysOverdue <= 60) {
          aging.days31_60 += amount;
        } else if (daysOverdue <= 90) {
          aging.days61_90 += amount;
        } else {
          aging.over90 += amount;
        }
      }

      return aging;
    }),

  getCustomerStatement: publicProcedure
    .input(
      z.object({
        customerId: z.string(),
        fromDate: z.coerce.date().optional(),
        toDate: z.coerce.date().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      const customer = await ctx.prisma.coreCustomer.findFirst({
        where: {
          id: input.customerId,
          businessId,
        },
      });

      if (!customer) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Customer not found',
        });
      }

      const invoices = await ctx.prisma.coreInvoice.findMany({
        where: {
          customerId: input.customerId,
          ...(input.fromDate && { invoiceDate: { gte: input.fromDate } }),
          ...(input.toDate && { invoiceDate: { lte: input.toDate } }),
        },
        orderBy: { invoiceDate: 'asc' },
      });

      const payments = await ctx.prisma.corePayment.findMany({
        where: {
          customerId: input.customerId,
          ...(input.fromDate && { paymentDate: { gte: input.fromDate } }),
          ...(input.toDate && { paymentDate: { lte: input.toDate } }),
        },
        orderBy: { paymentDate: 'asc' },
      });

      return {
        customer,
        invoices,
        payments,
      };
    }),
});

// ==================== Main Billing Router ====================

export const billingRouter = router({
  customers: customersRouter,
  subscriptions: subscriptionsRouter,
  subsidies: subsidiesRouter,
  billingCycles: billingCyclesRouter,
  invoices: invoicesRouter,
  payments: paymentsRouter,
  debts: debtsRouter,
  meterReadings: meterReadingsRouter,
  tariffs: tariffsRouter,
  disconnections: disconnectionsRouter,
  pos: posRouter,
  portal: portalRouter,
  reports: reportsRouter,
});


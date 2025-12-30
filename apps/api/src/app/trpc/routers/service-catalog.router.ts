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

export const serviceCatalogRouter = router({
  // ==================== Service Catalog Management ====================

  // Get all services
  findAll: publicProcedure
    .input(
      z.object({
        category: z.string().nullable().optional(),
        isActive: z.boolean().nullable().optional(),
        search: z.string().nullable().optional(),
      }).optional()
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      try {
        const where: any = {
          businessId,
        };

        if (input?.category !== undefined && input.category !== null) {
          where.category = input.category;
        }

        if (input?.isActive !== undefined && input.isActive !== null) {
          where.isActive = input.isActive;
        }

        if (input?.search !== undefined && input.search !== null && typeof input.search === 'string' && input.search.trim() !== '') {
          where.OR = [
            { serviceCode: { contains: input.search.trim(), mode: 'insensitive' } },
            { serviceName: { contains: input.search.trim(), mode: 'insensitive' } },
            { description: { contains: input.search.trim(), mode: 'insensitive' } },
          ];
        }

        const services = await prisma.coreServiceCatalog.findMany({
          where,
          include: {
            revenueAccount: true,
            expenseAccount: true,
            stationPricing: {
              include: {
                station: true,
              },
            },
          },
          orderBy: { serviceCode: 'asc' },
        });

        return services;
      } catch (error: any) {
        console.error('Error in serviceCatalog.findAll:', error);
        console.error('Error stack:', error.stack);
        console.error('Input received:', input);
        console.error('Error details:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
        const errorMessage = error.message || 'Unknown error';
        const errorCode = error.code || 'UNKNOWN_ERROR';
        throw new Error(`Failed to load service catalog: ${errorMessage} (Code: ${errorCode})`);
      }
    }),

  // Get one service
  findOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const service = await prisma.coreServiceCatalog.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          revenueAccount: true,
          expenseAccount: true,
          stationPricing: {
            include: {
              station: true,
            },
          },
        },
      });

      if (!service) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Service not found',
        });
      }

      return service;
    }),

  // Create service
  create: publicProcedure
    .input(
      z.object({
        serviceCode: z.string(),
        serviceName: z.string(),
        serviceNameEn: z.string().optional(),
        description: z.string().optional(),
        category: z.enum(['installation', 'maintenance', 'migration', 'survey', 'other']),
        defaultCost: z.number(),
        costType: z.enum(['fixed', 'per_unit', 'per_hour', 'per_meter']).default('fixed'),
        unitOfMeasure: z.string().optional(),
        technicianFee: z.number().default(0),
        feeType: z.enum(['fixed', 'percentage']).default('fixed'),
        feePercentage: z.number().optional(),
        isActive: z.boolean().default(true),
        isBillableToCustomer: z.boolean().default(true),
        revenueAccountId: z.string().optional(),
        expenseAccountId: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Check if service code already exists for this business
      const existing = await prisma.coreServiceCatalog.findFirst({
        where: {
          serviceCode: input.serviceCode,
          businessId,
        },
      });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: `Service code ${input.serviceCode} already exists`,
        });
      }

      return prisma.coreServiceCatalog.create({
        data: {
          businessId,
          serviceCode: input.serviceCode,
          serviceName: input.serviceName,
          serviceNameEn: input.serviceNameEn,
          description: input.description,
          category: input.category,
          defaultCost: input.defaultCost,
          costType: input.costType,
          unitOfMeasure: input.unitOfMeasure,
          technicianFee: input.technicianFee,
          feeType: input.feeType,
          feePercentage: input.feePercentage,
          isActive: input.isActive,
          isBillableToCustomer: input.isBillableToCustomer,
          revenueAccountId: input.revenueAccountId,
          expenseAccountId: input.expenseAccountId,
        },
        include: {
          revenueAccount: true,
          expenseAccount: true,
        },
      });
    }),

  // Update service
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        serviceCode: z.string().optional(),
        serviceName: z.string().optional(),
        serviceNameEn: z.string().optional(),
        description: z.string().optional(),
        category: z.enum(['installation', 'maintenance', 'migration', 'survey', 'other']).optional(),
        defaultCost: z.number().optional(),
        costType: z.enum(['fixed', 'per_unit', 'per_hour', 'per_meter']).optional(),
        unitOfMeasure: z.string().optional(),
        technicianFee: z.number().optional(),
        feeType: z.enum(['fixed', 'percentage']).optional(),
        feePercentage: z.number().optional(),
        isActive: z.boolean().optional(),
        isBillableToCustomer: z.boolean().optional(),
        revenueAccountId: z.string().optional(),
        expenseAccountId: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const { id, ...updateData } = input;

      // Verify service belongs to business
      const existing = await prisma.coreServiceCatalog.findFirst({
        where: {
          id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Service not found',
        });
      }

      // If service code is being updated, check if it already exists for this business
      if (updateData.serviceCode) {
        const codeExists = await prisma.coreServiceCatalog.findFirst({
          where: {
            serviceCode: updateData.serviceCode,
            businessId,
            id: { not: id },
          },
        });

        if (codeExists) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: `Service code ${updateData.serviceCode} already exists`,
          });
        }
      }

      return prisma.coreServiceCatalog.update({
        where: { id },
        data: updateData,
        include: {
          revenueAccount: true,
          expenseAccount: true,
        },
      });
    }),

  // Delete service
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Verify service belongs to business
      const existing = await prisma.coreServiceCatalog.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Service not found',
        });
      }

      // Check if service is used in any station pricing
      const pricingCount = await prisma.coreStationServicePricing.count({
        where: { serviceId: input.id },
      });

      if (pricingCount > 0) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Cannot delete service that has station pricing. Please remove pricing first.',
        });
      }

      return prisma.coreServiceCatalog.delete({
        where: { id: input.id },
      });
    }),

  // ==================== Station Service Pricing Management ====================

  // Get pricing for a station
  getStationPricing: publicProcedure
    .input(
      z.object({
        stationId: z.string(),
        serviceId: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const where: any = {
        stationId: input.stationId,
      };

      if (input.serviceId) {
        where.serviceId = input.serviceId;
      }

      if (input.isActive !== undefined) {
        where.isActive = input.isActive;
      }

      return prisma.coreStationServicePricing.findMany({
        where,
        include: {
          service: true,
          station: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
        },
        orderBy: {
          service: {
            serviceCode: 'asc',
          },
        },
      });
    }),

  // Get pricing for a service across all stations
  getServicePricing: publicProcedure
    .input(
      z.object({
        serviceId: z.string(),
        isActive: z.boolean().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const where: any = {
        serviceId: input.serviceId,
      };

      if (input.isActive !== undefined) {
        where.isActive = input.isActive;
      }

      return prisma.coreStationServicePricing.findMany({
        where,
        include: {
          station: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          service: true,
        },
        orderBy: {
          station: {
            name: 'asc',
          },
        },
      });
    }),

  // Set station pricing
  setStationPricing: publicProcedure
    .input(
      z.object({
        stationId: z.string(),
        serviceId: z.string(),
        customCost: z.number().optional(),
        customTechnicianFee: z.number().optional(),
        isActive: z.boolean().default(true),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      return prisma.coreStationServicePricing.upsert({
        where: {
          stationId_serviceId: {
            stationId: input.stationId,
            serviceId: input.serviceId,
          },
        },
        update: {
          customCost: input.customCost,
          customTechnicianFee: input.customTechnicianFee,
          isActive: input.isActive,
        },
        create: {
          stationId: input.stationId,
          serviceId: input.serviceId,
          customCost: input.customCost,
          customTechnicianFee: input.customTechnicianFee,
          isActive: input.isActive,
        },
        include: {
          service: true,
          station: true,
        },
      });
    }),

  // Delete station pricing
  deleteStationPricing: publicProcedure
    .input(
      z.object({
        stationId: z.string(),
        serviceId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      return prisma.coreStationServicePricing.delete({
        where: {
          stationId_serviceId: {
            stationId: input.stationId,
            serviceId: input.serviceId,
          },
        },
      });
    }),

  // Get effective pricing for a service at a station
  getEffectivePricing: publicProcedure
    .input(
      z.object({
        stationId: z.string(),
        serviceId: z.string(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const businessId = await getBusinessId(prisma, ctx.user?.id);
      
      const service = await prisma.coreServiceCatalog.findFirst({
        where: {
          id: input.serviceId,
          businessId,
        },
      });

      if (!service) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Service not found',
        });
      }

      const stationPricing = await prisma.coreStationServicePricing.findUnique({
        where: {
          stationId_serviceId: {
            stationId: input.stationId,
            serviceId: input.serviceId,
          },
        },
      });

      return {
        service: {
          id: service.id,
          code: service.serviceCode,
          name: service.serviceName,
          category: service.category,
        },
        cost: stationPricing?.customCost ?? service.defaultCost,
        technicianFee: stationPricing?.customTechnicianFee ?? service.technicianFee,
        costType: service.costType,
        unitOfMeasure: service.unitOfMeasure,
        isCustom: !!stationPricing,
      };
    }),
});


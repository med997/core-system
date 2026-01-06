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

const businessSchema = z.object({
  name: z.string(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  taxNumber: z.string().optional(),
});

const stationSchema = z.object({
  name: z.string(),
  type: z.string().optional(),
  location: z.string().optional(),
  hasGenerators: z.boolean().optional(),
  hasSolar: z.boolean().optional(),
  businessId: z.string().optional(),
  settings: z.record(z.string(), z.any()).optional(),
});

export const organizationsRouter = router({
  // Business endpoints
  findMyBusiness: publicProcedure.query(async ({ ctx }) => {
    const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
    
    return ctx.prisma.coreBusiness.findUnique({
      where: { id: businessId },
      include: { stations: true },
    });
  }),

  createMyBusiness: publicProcedure
    .input(businessSchema)
    .mutation(async ({ input, ctx }) => {
      return ctx.prisma.coreBusiness.create({
        data: {
          name: input.name,
          email: input.email,
          phone: input.phone,
          address: input.address,
        },
      });
    }),

  updateMyBusiness: publicProcedure
    .input(businessSchema.partial())
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const business = await ctx.prisma.coreBusiness.findUnique({
        where: { id: businessId },
      });
      
      if (!business) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Business profile not found',
        });
      }

      return ctx.prisma.coreBusiness.update({
        where: { id: businessId },
        data: {
          name: input.name,
          email: input.email,
          phone: input.phone,
          address: input.address,
          taxNumber: input.taxNumber,
        },
      });
    }),

  // Station endpoints
  getStations: publicProcedure.query(async ({ ctx }) => {
    const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
    
    return ctx.prisma.coreStation.findMany({
      where: { businessId },
      orderBy: { name: 'asc' },
    });
  }),

  getStation: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const station = await ctx.prisma.coreStation.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!station) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Station not found',
        });
      }

      return station;
    }),

  createStation: publicProcedure
    .input(
      stationSchema.omit({ businessId: true })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);

      return ctx.prisma.coreStation.create({
        data: {
          name: input.name,
          type: input.type || 'generation_distribution',
          location: input.location,
          hasGenerators: input.hasGenerators || false,
          hasSolar: input.hasSolar || false,
          businessId,
          settings: (input.settings || {}) as any,
        },
      });
    }),

  updateStation: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: stationSchema.partial().omit({ businessId: true }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify station belongs to business
      const existing = await ctx.prisma.coreStation.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Station not found',
        });
      }

      const updateData: any = {};
      if (input.data.name !== undefined) updateData.name = input.data.name;
      if (input.data.type !== undefined) updateData.type = input.data.type;
      if (input.data.location !== undefined) updateData.location = input.data.location;
      if (input.data.hasGenerators !== undefined) updateData.hasGenerators = input.data.hasGenerators;
      if (input.data.hasSolar !== undefined) updateData.hasSolar = input.data.hasSolar;
      if (input.data.settings !== undefined) updateData.settings = input.data.settings as any;

      return ctx.prisma.coreStation.update({
        where: { id: input.id },
        data: updateData,
      });
    }),

  deleteStation: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify station belongs to business
      const existing = await ctx.prisma.coreStation.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Station not found',
        });
      }

      return ctx.prisma.coreStation.delete({
        where: { id: input.id },
      });
    }),

  // Business Statistics
  getBusinessStatistics: publicProcedure
    .input(z.object({}).optional())
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Get business
      const business = await prisma.coreBusiness.findUnique({
        where: { id: businessId },
      });

      if (!business) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Business not found',
        });
      }

      // Get counts
      const [
        totalStations,
        activeStations,
        totalUsers,
        activeUsers,
        totalAccounts,
        totalJournalEntries,
        postedJournalEntries,
        totalAssets,
        totalCustomers,
      ] = await Promise.all([
        prisma.coreStation.count({ where: { businessId } }),
        prisma.coreStation.count({ where: { businessId, isActive: true } }),
        prisma.coreUser.count({ where: { businessId } }),
        prisma.coreUser.count({ where: { businessId, isActive: true } }),
        prisma.coreAccount.count({ where: { businessId, isActive: true } }),
        prisma.coreJournalEntry.count({ where: { businessId } }),
        prisma.coreJournalEntry.count({ where: { businessId, status: 'posted' } }),
        prisma.coreAsset.count({ where: { businessId } }).catch(() => 0),
        prisma.coreCustomer.count({ where: { businessId } }).catch(() => 0),
      ]);

      // Get financial summary
      const financialSummary = await prisma.coreJournalEntry.aggregate({
        where: {
          businessId,
          status: 'posted',
        },
        _sum: {
          totalDebit: true,
          totalCredit: true,
        },
      });

      // Get recent activity (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const recentJournalEntries = await prisma.coreJournalEntry.count({
        where: {
          businessId,
          createdAt: {
            gte: thirtyDaysAgo,
          },
        },
      });

      // Get stations by type
      const stationsByType = await prisma.coreStation.groupBy({
        by: ['type'],
        where: { businessId },
        _count: true,
      });

      return {
        business: {
          id: business.id,
          name: business.name,
          email: business.email,
          phone: business.phone,
        },
        overview: {
          totalStations,
          activeStations,
          totalUsers,
          activeUsers,
          totalAccounts,
        },
        financial: {
          totalJournalEntries,
          postedJournalEntries,
          draftJournalEntries: totalJournalEntries - postedJournalEntries,
          totalDebit: Number(financialSummary._sum.totalDebit || 0),
          totalCredit: Number(financialSummary._sum.totalCredit || 0),
        },
        assets: {
          totalAssets,
        },
        customers: {
          totalCustomers,
        },
        activity: {
          recentJournalEntries,
        },
        stationsByType: stationsByType.map((s: any) => ({
          type: s.type,
          count: s._count,
        })),
      };
    }),

  // Station Statistics
  getStationStatistics: publicProcedure
    .input(z.object({ stationId: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const station = await prisma.coreStation.findFirst({
        where: {
          id: input.stationId,
          businessId,
        },
        include: {
          business: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (!station) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Station not found',
        });
      }

      // Get counts
      const [
        totalAssets,
        totalGenerators,
        totalTransformers,
        totalControlPanels,
        totalWorkOrders,
        activeWorkOrders,
        totalJournalEntries,
        postedJournalEntries,
      ] = await Promise.all([
        prisma.coreAsset.count({ where: { stationId: input.stationId } }).catch(() => 0),
        prisma.coreGenerator.count({ where: { stationId: input.stationId } }).catch(() => 0),
        prisma.coreTransformer.count({ where: { stationId: input.stationId } }).catch(() => 0),
        prisma.coreControlPanel.count({ where: { stationId: input.stationId } }).catch(() => 0),
        prisma.coreWorkOrder.count({ where: { stationId: input.stationId } }).catch(() => 0),
        prisma.coreWorkOrder.count({ where: { stationId: input.stationId, status: 'in_progress' } }).catch(() => 0),
        prisma.coreJournalEntry.count({ where: { stationId: input.stationId } }),
        prisma.coreJournalEntry.count({ where: { stationId: input.stationId, status: 'posted' } }),
      ]);

      // Get financial summary for this station
      const financialSummary = await prisma.coreJournalEntry.aggregate({
        where: {
          stationId: input.stationId,
          status: 'posted',
        },
        _sum: {
          totalDebit: true,
          totalCredit: true,
        },
      });

      // Get recent activity (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const [recentJournalEntries, recentWorkOrders] = await Promise.all([
        prisma.coreJournalEntry.count({
          where: {
            stationId: input.stationId,
            createdAt: {
              gte: thirtyDaysAgo,
            },
          },
        }),
        prisma.coreWorkOrder.count({
          where: {
            stationId: input.stationId,
            createdAt: {
              gte: thirtyDaysAgo,
            },
          },
        }).catch(() => 0),
      ]);

      // Get work orders by status
      const workOrdersByStatus = await prisma.coreWorkOrder
        .groupBy({
          by: ['status'],
          where: { stationId: input.stationId },
          _count: true,
        })
        .catch(() => []);

      return {
        station: {
          id: station.id,
          name: station.name,
          type: station.type,
          location: station.location,
          latitude: station.latitude,
          longitude: station.longitude,
          hasGenerators: station.hasGenerators,
          hasSolar: station.hasSolar,
          isActive: station.isActive,
          business: station.business,
        },
        assets: {
          totalAssets,
          totalGenerators,
          totalTransformers,
          totalControlPanels,
        },
        maintenance: {
          totalWorkOrders,
          activeWorkOrders,
          workOrdersByStatus: workOrdersByStatus.map((w: any) => ({
            status: w.status,
            count: w._count,
          })),
        },
        financial: {
          totalJournalEntries,
          postedJournalEntries,
          draftJournalEntries: totalJournalEntries - postedJournalEntries,
          totalDebit: Number(financialSummary._sum.totalDebit || 0),
          totalCredit: Number(financialSummary._sum.totalCredit || 0),
        },
        activity: {
          recentJournalEntries,
          recentWorkOrders,
        },
      };
    }),

  // Get all stations with coordinates for map
  getStationsForMap: publicProcedure
    .input(z.object({}).optional())
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const where: any = {
        businessId,
      };
      where.latitude = { not: null };
      where.longitude = { not: null };
      where.isActive = true;

      const stations = await prisma.coreStation.findMany({
        where,
        select: {
          id: true,
          name: true,
          type: true,
          location: true,
          latitude: true,
          longitude: true,
          hasGenerators: true,
          hasSolar: true,
          business: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { name: 'asc' },
      });

      return stations.map((station: any) => ({
        id: station.id,
        name: station.name,
        type: station.type,
        location: station.location,
        latitude: Number(station.latitude),
        longitude: Number(station.longitude),
        hasGenerators: station.hasGenerators,
        hasSolar: station.hasSolar,
        business: station.business,
      }));
    }),

  // Update business settings
  updateBusinessSettings: publicProcedure
    .input(
      z.object({
        settings: z.record(z.string(), z.any()),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const business = await prisma.coreBusiness.findUnique({
        where: { id: businessId },
      });

      if (!business) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Business not found',
        });
      }

      // Merge with existing settings
      const existingSettings = (business.settings as any) || {};
      const mergedSettings = { ...existingSettings, ...input.settings };

      return prisma.coreBusiness.update({
        where: { id: business.id },
        data: {
          settings: mergedSettings as any,
        },
      });
    }),

  // Get business settings
  getBusinessSettings: publicProcedure
    .input(z.object({}).optional())
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const business = await prisma.coreBusiness.findUnique({
        where: { id: businessId },
      });

      if (!business) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Business not found',
        });
      }

      return {
        businessId: business.id,
        settings: (business.settings as any) || {},
      };
    }),
});


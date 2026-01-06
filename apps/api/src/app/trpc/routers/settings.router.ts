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

const settingSchema = z.object({
  key: z.string(),
  value: z.any(),
  category: z.string().optional(),
  businessId: z.string().nullable().optional(),
  stationId: z.string().nullable().optional(),
});

export const settingsRouter = router({
  create: publicProcedure.input(settingSchema).mutation(async ({ input, ctx }) => {
    const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
    return ctx.prisma.coreSetting.create({
        data: {
          key: input.key,
          value: input.value,
          category: input.category || 'general',
        businessId: input.businessId || businessId || null,
        stationId: input.stationId || null,
      },
    });
  }),

  findAll: publicProcedure
    .input(
      z.object({
        category: z.string().optional(),
        businessId: z.string().nullable().optional(),
        stationId: z.string().nullable().optional(),
      }).optional()
    )
    .query(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      const where: any = {
        OR: [
          { businessId: input?.businessId || businessId },
          { businessId: null }, // Global settings
        ],
      };
      
      if (input?.stationId) {
        where.stationId = input.stationId;
      }
      
      if (input?.category) {
        where.category = input.category;
      }
      
      return ctx.prisma.coreSetting.findMany({ 
        where,
        orderBy: [
          { businessId: 'asc' },
          { stationId: 'asc' },
          { key: 'asc' },
        ],
      });
    }),

  findOne: publicProcedure
    .input(
      z.object({
        key: z.string(),
        businessId: z.string().nullable().optional(),
        stationId: z.string().nullable().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      const targetBusinessId = input.businessId || businessId;
      
      if (targetBusinessId || input.stationId) {
        return ctx.prisma.coreSetting.findUnique({
          where: {
            businessId_stationId_key: {
              businessId: (targetBusinessId ?? null) as any,
              stationId: (input.stationId ?? null) as any,
              key: input.key,
            },
          },
        });
      }
      return ctx.prisma.coreSetting.findFirst({
        where: { key: input.key },
      });
    }),

  getValue: publicProcedure
    .input(
      z.object({
        key: z.string(),
        defaultValue: z.any().optional(),
        businessId: z.string().nullable().optional(),
        stationId: z.string().nullable().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      const targetBusinessId = input.businessId || businessId;
      
      // Try to find business/station specific setting first, then global
      const where: any = {
        key: input.key,
        OR: [
          { businessId: targetBusinessId, stationId: input.stationId || null },
          { businessId: targetBusinessId, stationId: null },
          { businessId: null, stationId: null },
        ],
      };
      
      const setting = await ctx.prisma.coreSetting.findFirst({
        where,
        orderBy: [
          { businessId: 'desc' },
          { stationId: 'desc' },
          { createdAt: 'desc' },
        ],
      });
      return setting ? setting.value : input.defaultValue;
    }),

  update: publicProcedure
    .input(
      z.object({
        key: z.string(),
        data: settingSchema.partial(),
        businessId: z.string().nullable().optional(),
        stationId: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      const targetBusinessId = input.businessId || businessId;
      
      // Verify setting belongs to business before updating
      const existing = await ctx.prisma.coreSetting.findUnique({
        where: {
          businessId_stationId_key: {
            businessId: (targetBusinessId ?? null) as any,
            stationId: (input.stationId ?? null) as any,
            key: input.key,
          },
        },
      });
      
      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Setting not found',
        });
      }
      
      // If setting has businessId, verify it matches
      if (existing.businessId && existing.businessId !== targetBusinessId) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Setting does not belong to your business',
        });
      }
      
      return ctx.prisma.coreSetting.update({
        where: {
          businessId_stationId_key: {
            businessId: (targetBusinessId ?? null) as any,
            stationId: (input.stationId ?? null) as any,
            key: input.key,
          },
        },
        data: input.data,
      });
    }),

  upsert: publicProcedure.input(settingSchema).mutation(async ({ input, ctx }) => {
    const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
    return ctx.prisma.coreSetting.upsert({
      where: {
        businessId_stationId_key: {
          businessId: ((input.businessId || businessId) ?? null) as any,
          stationId: (input.stationId ?? null) as any,
          key: input.key,
        },
      },
      update: {
        value: input.value,
        category: input.category,
      },
      create: {
        key: input.key,
        value: input.value,
        category: input.category || 'general',
        businessId: input.businessId || businessId || null,
        stationId: input.stationId || null,
      },
    });
  }),

  remove: publicProcedure
    .input(
      z.object({
        key: z.string(),
        businessId: z.string().nullable().optional(),
        stationId: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      const targetBusinessId = input.businessId || businessId;
      
      // Verify setting belongs to business before deleting
      const existing = await ctx.prisma.coreSetting.findUnique({
        where: {
          businessId_stationId_key: {
            businessId: (targetBusinessId ?? null) as any,
            stationId: (input.stationId ?? null) as any,
            key: input.key,
          },
        },
      });
      
      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Setting not found',
        });
      }
      
      // If setting has businessId, verify it matches
      if (existing.businessId && existing.businessId !== targetBusinessId) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Setting does not belong to your business',
        });
      }
      
      return ctx.prisma.coreSetting.delete({
        where: {
          businessId_stationId_key: {
            businessId: (targetBusinessId ?? null) as any,
            stationId: (input.stationId ?? null) as any,
            key: input.key,
          },
        },
      });
    }),
});


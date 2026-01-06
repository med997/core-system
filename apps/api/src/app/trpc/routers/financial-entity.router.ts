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

const financialEntitySchema = z.object({
  name: z.string(),
  type: z.string(),
  balance: z.number().optional(),
});

export const financialEntityRouter = router({
  create: publicProcedure
    .input(financialEntitySchema)
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      return ctx.prisma.coreFinancialEntity.create({
        data: {
          name: input.name,
          type: input.type,
          balance: input.balance || 0,
          businessId,
        },
      });
    }),

  findAll: publicProcedure
    .input(z.object({}).optional())
    .query(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      return ctx.prisma.coreFinancialEntity.findMany({
        where: { businessId },
        orderBy: { createdAt: 'desc' },
      });
    }),

  findOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const entity = await ctx.prisma.coreFinancialEntity.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!entity) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Financial entity not found',
        });
      }

      return entity;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: financialEntitySchema.partial(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify entity belongs to business
      const existing = await ctx.prisma.coreFinancialEntity.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Financial entity not found',
        });
      }

      return ctx.prisma.coreFinancialEntity.update({
        where: { id: input.id },
        data: {
          name: input.data.name,
          type: input.data.type,
          balance: input.data.balance,
        } as any,
      });
    }),

  remove: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify entity belongs to business
      const existing = await ctx.prisma.coreFinancialEntity.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Financial entity not found',
        });
      }

      return ctx.prisma.coreFinancialEntity.delete({
        where: { id: input.id },
      });
    }),
});


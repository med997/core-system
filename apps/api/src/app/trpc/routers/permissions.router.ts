import { z } from 'zod';
import { router, publicProcedure } from '../trpc';

const permissionSchema = z.object({
  module: z.string().min(1).max(50),
  action: z.string().min(1).max(50),
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  code: z.string().max(100).optional(),
});

export const permissionsRouter = router({
  // Create permission
  create: publicProcedure.input(permissionSchema).mutation(async ({ input, ctx }) => {
    return ctx.prisma.corePermission.create({
      data: {
        module: input.module,
        action: input.action,
        name: input.name,
        description: input.description,
        code: input.code,
      },
    });
  }),

  // Get all permissions
  findAll: publicProcedure.query(async ({ ctx }) => {
    return ctx.prisma.corePermission.findMany({
      orderBy: [
        { module: 'asc' },
        { action: 'asc' },
      ],
      include: {
        _count: {
          select: { roles: true },
        },
      },
    });
  }),

  // Get permission by ID
  findOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      return ctx.prisma.corePermission.findUnique({
        where: { id: input.id },
        include: {
          _count: {
            select: { roles: true },
          },
        },
      });
    }),

  // Update permission
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: permissionSchema.partial(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return ctx.prisma.corePermission.update({
        where: { id: input.id },
        data: {
          module: input.data.module,
          action: input.data.action,
          name: input.data.name,
          description: input.data.description,
          code: input.data.code,
        },
      });
    }),

  // Delete permission
  remove: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      // Check if permission is used by any roles
      const roleCount = await ctx.prisma.coreRolePermission.count({
        where: { permissionId: input.id },
      });

      if (roleCount > 0) {
        throw new Error(`Cannot delete permission used by ${roleCount} role(s)`);
      }

      return ctx.prisma.corePermission.delete({
        where: { id: input.id },
      });
    }),

  // Get permissions by module
  findByModule: publicProcedure
    .input(z.object({ module: z.string() }))
    .query(async ({ input, ctx }) => {
      return ctx.prisma.corePermission.findMany({
        where: { module: input.module },
        orderBy: { action: 'asc' },
      });
    }),

  // Get all modules
  getModules: publicProcedure.query(async ({ ctx }) => {
    const permissions = await ctx.prisma.corePermission.findMany({
      select: { module: true },
      distinct: ['module'],
      orderBy: { module: 'asc' },
    });
    return permissions.map((p) => p.module);
  }),
});


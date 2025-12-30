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

const roleSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  permissions: z.array(z.string()).optional(),
});

export const rolesRouter = router({
  create: publicProcedure.input(roleSchema).mutation(async ({ input, ctx }) => {
    const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
    
    return ctx.prisma.coreRole.create({
      data: {
        name: input.name,
        description: input.description,
        businessId,
      },
    });
  }),

  findAll: publicProcedure.query(async ({ ctx }) => {
    const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
    
    return ctx.prisma.coreRole.findMany({
      where: {
        OR: [
          { businessId },
          { businessId: null, isSystem: true }, // Include system roles
        ],
      },
      include: {
        rolePermissions: {
          include: {
            permission: true,
          },
        },
        _count: {
          select: { userRoles: true },
        },
      },
    });
  }),

  findOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const role = await ctx.prisma.coreRole.findFirst({
        where: {
          id: input.id,
          OR: [
            { businessId },
            { businessId: null, isSystem: true }, // Allow system roles
          ],
        },
        include: {
          rolePermissions: {
            include: { permission: true },
          },
        },
      });

      if (!role) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Role not found',
        });
      }

      return role;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: roleSchema.partial(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify role belongs to business (or is system role)
      const existing = await ctx.prisma.coreRole.findFirst({
        where: {
          id: input.id,
          OR: [
            { businessId },
            { businessId: null, isSystem: true }, // Allow system roles
          ],
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Role not found',
        });
      }

      // Don't allow updating system roles
      if (existing.isSystem && existing.businessId === null) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Cannot update system role',
        });
      }

      return ctx.prisma.coreRole.update({
        where: { id: input.id },
        data: {
          name: input.data.name,
          description: input.data.description,
        },
      });
    }),

  remove: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify role belongs to business
      const role = await ctx.prisma.coreRole.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!role) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Role not found',
        });
      }

      if (role.isSystem) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Cannot delete system role',
        });
      }

      // Check if role has users assigned
      const userCount = await ctx.prisma.coreUserRole.count({
        where: { roleId: input.id },
      });

      if (userCount > 0) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: `Cannot delete role with ${userCount} assigned users`,
        });
      }

      return ctx.prisma.coreRole.delete({
        where: { id: input.id },
      });
    }),

  // Assign permissions to role
  assignPermissions: publicProcedure
    .input(
      z.object({
        roleId: z.string(),
        permissionIds: z.array(z.string()),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify role belongs to business
      const role = await ctx.prisma.coreRole.findFirst({
        where: {
          id: input.roleId,
          OR: [
            { businessId },
            { businessId: null, isSystem: true }, // Allow system roles
          ],
        },
      });

      if (!role) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Role not found',
        });
      }

      // Delete existing permissions
      await ctx.prisma.coreRolePermission.deleteMany({
        where: { roleId: input.roleId },
      });

      // Create new permissions
      await ctx.prisma.coreRolePermission.createMany({
        data: input.permissionIds.map((permissionId) => ({
          roleId: input.roleId,
          permissionId,
        })),
      });

      return ctx.prisma.coreRole.findUnique({
        where: { id: input.roleId },
        include: {
          rolePermissions: {
            include: {
              permission: true,
            },
          },
        },
      });
    }),

  // Get all permissions (for role management UI)
  getAllPermissions: publicProcedure.query(async ({ ctx }) => {
    return ctx.prisma.corePermission.findMany({
      orderBy: { name: 'asc' },
    });
  }),

  // Get role with permissions
  getRoleWithPermissions: publicProcedure
    .input(z.object({ roleId: z.string() }))
    .query(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const role = await ctx.prisma.coreRole.findFirst({
        where: {
          id: input.roleId,
          OR: [
            { businessId },
            { businessId: null, isSystem: true }, // Allow system roles
          ],
        },
        include: {
          rolePermissions: {
            include: {
              permission: true,
            },
          },
          _count: {
            select: { userRoles: true },
          },
        },
      });

      if (!role) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Role not found',
        });
      }

      return role;
    }),

  // Get users with this role
  getRoleUsers: publicProcedure
    .input(z.object({ roleId: z.string() }))
    .query(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify role belongs to business
      const role = await ctx.prisma.coreRole.findFirst({
        where: {
          id: input.roleId,
          OR: [
            { businessId },
            { businessId: null, isSystem: true }, // Allow system roles
          ],
        },
      });

      if (!role) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Role not found',
        });
      }

      const userRoles = await ctx.prisma.coreUserRole.findMany({
        where: {
          roleId: input.roleId,
          user: {
            businessId, // Only get users from same business
          },
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              isActive: true,
              createdAt: true,
            },
          },
        },
      });

      return userRoles.map((ur) => ur.user);
    }),

  // Clone role
  cloneRole: publicProcedure
    .input(
      z.object({
        roleId: z.string(),
        newName: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const sourceRole = await ctx.prisma.coreRole.findFirst({
        where: {
          id: input.roleId,
          OR: [
            { businessId },
            { businessId: null, isSystem: true }, // Allow cloning system roles
          ],
        },
        include: {
          rolePermissions: true,
        },
      });

      if (!sourceRole) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Source role not found',
        });
      }

      // Create new role
      const newRole = await ctx.prisma.coreRole.create({
        data: {
          name: input.newName,
          description: sourceRole.description ? `${sourceRole.description} (Cloned)` : undefined,
          isSystem: false,
          businessId, // Clone to current business
        },
      });

      // Copy permissions
      if (sourceRole.rolePermissions.length > 0) {
        await ctx.prisma.coreRolePermission.createMany({
          data: sourceRole.rolePermissions.map((rp) => ({
            roleId: newRole.id,
            permissionId: rp.permissionId,
          })),
        });
      }

      return ctx.prisma.coreRole.findUnique({
        where: { id: newRole.id },
        include: {
          rolePermissions: {
            include: {
              permission: true,
            },
          },
        },
      });
    }),
});


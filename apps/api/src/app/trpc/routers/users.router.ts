import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';
import * as bcrypt from 'bcryptjs';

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

const createUserSchema = z.object({
  email: z.string().email(),
  username: z.string().optional(),
  password: z.string().optional(),
  name: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  businessId: z.string().optional(),
  roleId: z.string().optional(),
  isActive: z.boolean().optional(),
  scopeType: z.string().optional(),
  isOwner: z.boolean().optional(),
});

const updateUserSchema = createUserSchema.partial().extend({
  id: z.string().optional(),
  password: z.string().optional(),
  roleId: z.string().optional(),
  businessId: z.string().optional(),
});

export const usersRouter = router({
  create: publicProcedure
    .input(createUserSchema)
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      const salt = await bcrypt.genSalt(10);
      const password = input.password || 'password123';
      const hashedPassword = await bcrypt.hash(password, salt);

      const name =
        input.name ||
        (input.firstName ? `${input.firstName} ${input.lastName}` : 'System User');

      // Verify role belongs to business if provided
      if (input.roleId) {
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
            message: 'Role not found or does not belong to your business',
          });
        }
      }

      const userRolesCreate = input.roleId
        ? { create: [{ role: { connect: { id: input.roleId } } }] }
        : undefined;

      return ctx.prisma.coreUser.create({
        data: {
          email: input.email,
          username: input.username || input.email,
          name: name,
          passwordHash: hashedPassword,
          business: { connect: { id: input.businessId || businessId } },
          userRoles: userRolesCreate,
          isActive: input.isActive !== undefined ? input.isActive : true,
          scopeType: input.scopeType || 'business',
          isOwner: input.isOwner || false,
        },
        include: {
          business: true,
          userRoles: { include: { role: true } },
        },
      });
    }),

  findAll: publicProcedure.query(async ({ ctx }) => {
    const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
    
    const users = await ctx.prisma.coreUser.findMany({
      where: {
        businessId,
      },
      include: {
        business: true,
        userRoles: { include: { role: true } },
        userScopes: true,
      },
    });

    // Fetch branch details for branch scopes
    const usersWithBranches = await Promise.all(
      users.map(async (user) => {
        const branchScopeIds = user.userScopes
          .filter((scope) => scope.scopeType === 'branch')
          .map((scope) => scope.scopeId);

        let branches: any[] = [];
        if (branchScopeIds.length > 0) {
          branches = await ctx.prisma.coreBranch.findMany({
            where: { id: { in: branchScopeIds } },
            select: {
              id: true,
              code: true,
              nameAr: true,
              nameEn: true,
            },
          });
        }

        // Map branches to scopes
        const userScopesWithBranches = user.userScopes.map((scope) => {
          if (scope.scopeType === 'branch') {
            const branch = branches.find((b) => b.id === scope.scopeId);
            return { ...scope, branch };
          }
          return scope;
        });

        return {
          ...user,
          userScopes: userScopesWithBranches,
        };
      })
    );

    return usersWithBranches;
  }),

  findOne: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .query(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const user = await ctx.prisma.coreUser.findFirst({
        where: {
          email: input.email,
          businessId,
        },
        include: {
          business: true,
          userRoles: { include: { role: true } },
        },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      return user;
    }),

  findById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const user = await ctx.prisma.coreUser.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          business: true,
          userRoles: { include: { role: true } },
        },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      return user;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: updateUserSchema,
      })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify user belongs to business
      const existing = await ctx.prisma.coreUser.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      const updateData: any = { ...input.data };
      delete updateData.id;

      if (input.data.password) {
        const salt = await bcrypt.genSalt(10);
        updateData.passwordHash = await bcrypt.hash(input.data.password, salt);
        delete updateData.password;
      }

      if (input.data.roleId) {
        // Verify role belongs to business
        const role = await ctx.prisma.coreRole.findFirst({
          where: {
            id: input.data.roleId,
            OR: [
              { businessId },
              { businessId: null, isSystem: true }, // Allow system roles
            ],
          },
        });

        if (!role) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Role not found or does not belong to your business',
          });
        }

        await ctx.prisma.coreUserRole.deleteMany({
          where: { userId: input.id },
        });
        await ctx.prisma.coreUserRole.create({
          data: { userId: input.id, roleId: input.data.roleId },
        });
        delete updateData.roleId;
      }

      // Don't allow changing businessId - user must stay in same business
      if (input.data.businessId && input.data.businessId !== businessId) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Cannot change user business',
        });
      }
      delete updateData.businessId;

      delete updateData.organizationId;
      delete updateData.firstName;
      delete updateData.lastName;

      return ctx.prisma.coreUser.update({
        where: { id: input.id },
        data: updateData,
        include: {
          business: true,
          userRoles: { include: { role: true } },
        },
      });
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify user belongs to business
      const existing = await ctx.prisma.coreUser.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      // Prevent deleting owner users
      if (existing.isOwner) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Cannot delete owner user',
        });
      }

      return ctx.prisma.coreUser.delete({
        where: { id: input.id },
      });
    }),

  // Get current user profile
  getMyProfile: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new Error('getMyProfile requires authentication context');
    }

    const user = await ctx.prisma.coreUser.findUnique({
      where: { id: ctx.user.id },
      include: {
        business: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        userRoles: {
          include: {
            role: {
              select: {
                id: true,
                name: true,
                description: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }),

  // Get user profile by ID
  getProfile: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const user = await ctx.prisma.coreUser.findFirst({
        where: {
          id: input.userId,
          businessId,
        },
        include: {
          business: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          userRoles: {
            include: {
              role: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                },
              },
            },
          },
          sessions: {
            orderBy: { createdAt: 'desc' },
            take: 5,
            select: {
              id: true,
              createdAt: true,
            },
          },
        },
      });

      if (!user) {
        throw new Error('User not found');
      }

      const { passwordHash, ...userWithoutPassword } = user;

      return userWithoutPassword;
    }),

  // Change password (requires current password)
  changePassword: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        currentPassword: z.string(),
        newPassword: z.string().min(6),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const user = await ctx.prisma.coreUser.findFirst({
        where: {
          id: input.userId,
          businessId,
        },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      // Verify current password
      const isValid = await bcrypt.compare(input.currentPassword, user.passwordHash);
      if (!isValid) {
        throw new Error('Current password is incorrect');
      }

      // Hash new password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(input.newPassword, salt);

      // Update password
      await ctx.prisma.coreUser.update({
        where: { id: input.userId },
        data: {
          passwordHash: hashedPassword,
        },
      });

      return { success: true, message: 'Password changed successfully' };
    }),

  // Reset password (admin function - no current password required)
  resetPassword: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        newPassword: z.string().min(6),
        resetBy: z.string().optional(), // Admin user ID who is resetting
      })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const user = await ctx.prisma.coreUser.findFirst({
        where: {
          id: input.userId,
          businessId,
        },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      // Hash new password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(input.newPassword, salt);

      // Update password
      await ctx.prisma.coreUser.update({
        where: { id: input.userId },
        data: {
          passwordHash: hashedPassword,
        },
      });

      return { success: true, message: 'Password reset successfully' };
    }),

  // Update user profile
  updateProfile: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        data: z.object({
          name: z.string().optional(),
          email: z.string().email().optional(),
          phone: z.string().optional(),
        }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const user = await ctx.prisma.coreUser.findFirst({
        where: {
          id: input.userId,
          businessId,
        },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      // Check if email is being changed and if it's already taken
      if (input.data.email && input.data.email !== user.email) {
        const existingUser = await ctx.prisma.coreUser.findUnique({
          where: { email: input.data.email },
        });

        if (existingUser) {
          throw new Error('Email is already taken');
        }
      }

      return ctx.prisma.coreUser.update({
        where: { id: input.userId },
        data: {
          name: input.data.name,
          email: input.data.email,
          phone: input.data.phone,
        },
        include: {
          business: true,
          userRoles: { include: { role: true } },
        },
      });
    }),

  // Get user sessions
  getMySessions: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ input, ctx }) => {
      return ctx.prisma.coreSession.findMany({
        where: { userId: input.userId },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          createdAt: true,
          ipAddress: true,
          userAgent: true,
        },
      });
    }),

  // Revoke session
  revokeSession: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      return ctx.prisma.coreSession.delete({
        where: { id: input.sessionId },
      });
    }),

  // Revoke all sessions except current
  revokeAllSessions: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        keepSessionId: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const where: any = { userId: input.userId };
      if (input.keepSessionId) {
        where.id = { not: input.keepSessionId };
      }

      return ctx.prisma.coreSession.deleteMany({
        where,
      });
    }),
});


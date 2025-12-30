import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

export const authRouter = router({
  login: publicProcedure
    .input(
      z.object({
        username: z.string(),
        password: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        console.log('Login attempt:', { username: input.username });
        
        // Try to find user by username first, then by email as fallback
        let user;
        try {
          user = await ctx.prisma.coreUser.findFirst({
            where: {
              OR: [
                { username: input.username },
                { email: input.username }, // Allow login with email as well
              ],
              isActive: true, // Only allow active users
            },
            include: {
              business: true,
              userRoles: { include: { role: true } },
            },
          });
        } catch (dbError: any) {
          console.error('Database error during login:', dbError);
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Database error: ' + (dbError.message || 'Unknown error'),
          });
        }

        if (!user) {
          console.error('Login failed: User not found', { username: input.username });
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid username or password',
          });
        }

        if (!user.isActive) {
          console.error('Login failed: User is inactive', { userId: user.id });
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Account is inactive',
          });
        }

        let isValid = false;
        try {
          isValid = await bcrypt.compare(input.password, user.passwordHash);
        } catch (bcryptError: any) {
          console.error('Bcrypt comparison error:', bcryptError);
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Password verification failed',
          });
        }

        if (!isValid) {
          console.error('Login failed: Invalid password', { userId: user.id });
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid username or password',
          });
        }

        const payload = { 
          username: user.username || user.email, 
          email: user.email,
          sub: user.id 
        };
        const access_token = jwt.sign(
          payload,
          process.env['JWT_SECRET'] || 'super_secret_jwt_key_123',
          { expiresIn: '7d' } // Token expires in 7 days
        );

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { passwordHash, ...userWithoutPassword } = user;

        console.log('Login successful', { userId: user.id, username: user.username });

        return {
          access_token,
          user: userWithoutPassword,
        };
      } catch (error: any) {
        // If it's already a TRPCError, re-throw it
        if (error instanceof TRPCError) {
          throw error;
        }
        // Otherwise, log and wrap it
        console.error('Login error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error.message || 'Login failed',
        });
      }
    }),

  // Get current user's permissions
  getMyPermissions: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'You must be logged in to access this resource',
      });
    }

    // Get user with roles and permissions
    const user = await ctx.prisma.coreUser.findUnique({
      where: { id: ctx.user.id },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'User not found',
      });
    }

    // If user is owner, return all permissions (or a special flag)
    if (user.isOwner) {
      // For owners, we can return all permissions or a special flag
      // For now, let's get all permissions from the database
      const allPermissions = await ctx.prisma.corePermission.findMany({
        orderBy: [{ module: 'asc' }, { action: 'asc' }],
      });

      return allPermissions.map(p => ({
        module: p.module,
        action: p.action,
        code: p.code || `${p.module}.${p.action}`,
      }));
    }

    // Get unique permissions from all user roles
    const permissionsMap = new Map<string, { module: string; action: string; code: string }>();

    user.userRoles.forEach(userRole => {
      userRole.role.rolePermissions.forEach(rolePermission => {
        const perm = rolePermission.permission;
        const code = perm.code || `${perm.module}.${perm.action}`;
        const key = `${perm.module}.${perm.action}`;
        
        if (!permissionsMap.has(key)) {
          permissionsMap.set(key, {
            module: perm.module,
            action: perm.action,
            code,
          });
        }
      });
    });

    return Array.from(permissionsMap.values());
  }),
});


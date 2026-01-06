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

export const organizationRouter = router({
  // ==================== Businesses Management ====================
  // Note: companiesFindAll, companiesFindOne, companiesCreate, companiesUpdate are aliases
  // for backward compatibility. They work with CoreBusiness (Business and Company are merged).

  // Get all businesses (aliased as companiesFindAll for backward compatibility)
  companiesFindAll: publicProcedure
    .input(
      z.object({
        isActive: z.boolean().optional(),
      }).optional().nullable()
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const where: any = {};

      if (input?.isActive !== undefined) {
        where.isActive = input.isActive;
      }

      try {
        const businesses = await prisma.coreBusiness.findMany({
          where,
          include: {
            branches: {
              include: {
                stations: {
                  select: {
                    id: true,
                    name: true,
                    type: true,
                    location: true,
                  },
                },
              },
            },
          },
          orderBy: { code: 'asc' },
        });
        return businesses;
      } catch (error: any) {
        console.error('Error in companiesFindAll:', error);
        console.error('Error stack:', error.stack);
        throw new Error(`Failed to load businesses: ${error.message || 'Unknown error'}`);
      }
    }),

  // Get one business (aliased as companiesFindOne for backward compatibility)
  // Note: This may be intentionally global for super-admin access
  companiesFindOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      // Note: Not filtering by businessId - may be intentional for super-admin
      // If you want to restrict access, uncomment the following:
      // const businessId = await getBusinessId(prisma, ctx.user?.id);
      // const business = await prisma.coreBusiness.findFirst({
      //   where: { id: input.id, id: businessId }, // This would restrict access
      // });

      return prisma.coreBusiness.findUnique({
        where: { id: input.id },
        include: {
          branches: {
            include: {
              manager: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
              stations: true,
            },
          },
        },
      });
    }),

  // Create business (aliased as companiesCreate for backward compatibility)
  companiesCreate: publicProcedure
    .input(
      z.object({
        code: z.string(),
        nameAr: z.string(),
        nameEn: z.string().optional(),
        legalName: z.string().optional(),
        registrationNumber: z.string().optional(),
        taxNumber: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        country: z.string().default('اليمن'),
        phone: z.string().optional(),
        email: z.string().optional(),
        website: z.string().optional(),
        fiscalYearStart: z.number().default(1),
        defaultCurrency: z.string().default('YER'),
        timezone: z.string().default('Asia/Aden'),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      // Check if code already exists
      const existing = await prisma.coreBusiness.findUnique({
        where: { code: input.code },
      });

      if (existing) {
        throw new Error(`Business code ${input.code} already exists`);
      }

      return prisma.coreBusiness.create({
        data: {
          code: input.code,
          name: input.nameAr || input.nameEn || input.code,
          nameAr: input.nameAr,
          nameEn: input.nameEn,
          legalName: input.legalName,
          registrationNumber: input.registrationNumber,
          taxNumber: input.taxNumber,
          address: input.address,
          city: input.city,
          country: input.country,
          phone: input.phone,
          email: input.email,
          website: input.website,
          fiscalYearStart: input.fiscalYearStart,
          defaultCurrency: input.defaultCurrency,
          timezone: input.timezone,
        },
      });
    }),

  // Update business (aliased as companiesUpdate for backward compatibility)
  // Note: This may be intentionally global for super-admin access
  companiesUpdate: publicProcedure
    .input(
      z.object({
        id: z.string(),
        code: z.string().optional(),
        nameAr: z.string().optional(),
        nameEn: z.string().optional(),
        legalName: z.string().optional(),
        registrationNumber: z.string().optional(),
        taxNumber: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        country: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        website: z.string().optional(),
        fiscalYearStart: z.number().optional(),
        defaultCurrency: z.string().optional(),
        timezone: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      // Note: Not verifying businessId - may be intentional for super-admin
      // If you want to restrict access, uncomment the following:
      // const businessId = await getBusinessId(prisma, ctx.user?.id);
      // const existing = await prisma.coreBusiness.findFirst({
      //   where: { id: input.id, id: businessId },
      // });
      // if (!existing) {
      //   throw new TRPCError({ code: 'NOT_FOUND', message: 'Business not found' });
      // }

      const { id, ...updateData } = input;

      // If code is being updated, check if it already exists
      if (updateData.code) {
        const existing = await prisma.coreBusiness.findFirst({
          where: {
            code: updateData.code,
            id: { not: id },
          },
        });

        if (existing) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: `Business code ${updateData.code} already exists`,
          });
        }
      }

      return prisma.coreBusiness.update({
        where: { id },
        data: updateData,
      });
    }),

  // ==================== Branches Management ====================

  // Get all branches
  branchesFindAll: publicProcedure
    .input(
      z.object({
        isActive: z.boolean().optional(),
      }).optional()
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const where: any = {
        businessId,
      };

      if (input?.isActive !== undefined) {
        where.isActive = input.isActive;
      }

      try {
        return await prisma.coreBranch.findMany({
          where,
          include: {
            business: {
              select: {
                id: true,
                code: true,
                name: true,
                nameAr: true,
              },
            },
            manager: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            stations: {
              select: {
                id: true,
                name: true,
                type: true,
                location: true,
              },
            },
          },
          orderBy: { code: 'asc' },
        });
      } catch (error: any) {
        console.error('Error in branchesFindAll:', error);
        console.error('Error stack:', error.stack);
        throw new Error(`Failed to load branches: ${error.message || 'Unknown error'}`);
      }
    }),

  // Get one branch
  branchesFindOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const branch = await prisma.coreBranch.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          business: true,
          manager: true,
          stations: true,
        },
      });

      if (!branch) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Branch not found',
        });
      }

      return branch;
    }),

  // Create branch
  branchesCreate: publicProcedure
    .input(
      z.object({
        code: z.string(),
        nameAr: z.string(),
        nameEn: z.string().optional(),
        region: z.string().optional(),
        city: z.string().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        managerId: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Check if code already exists for this business
      const existing = await prisma.coreBranch.findFirst({
        where: {
          businessId,
          code: input.code,
        },
      });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: `Branch code ${input.code} already exists for this business`,
        });
      }

      return prisma.coreBranch.create({
        data: {
          businessId,
          code: input.code,
          nameAr: input.nameAr,
          nameEn: input.nameEn,
          region: input.region,
          city: input.city,
          address: input.address,
          phone: input.phone,
          email: input.email,
          managerId: input.managerId,
        },
        include: {
          business: true,
          manager: true,
        },
      });
    }),

  // Update branch
  branchesUpdate: publicProcedure
    .input(
      z.object({
        id: z.string(),
        code: z.string().optional(),
        nameAr: z.string().optional(),
        nameEn: z.string().optional(),
        region: z.string().optional(),
        city: z.string().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        managerId: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const { id, ...updateData } = input;

      // Verify branch belongs to business
      const existing = await prisma.coreBranch.findFirst({
        where: {
          id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Branch not found',
        });
      }

      // If code is being updated, check if it already exists
      if (updateData.code) {
        const codeExists = await prisma.coreBranch.findFirst({
          where: {
            businessId,
            code: updateData.code,
            id: { not: id },
          },
        });

        if (codeExists) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: `Branch code ${updateData.code} already exists for this business`,
          });
        }
      }

      return prisma.coreBranch.update({
        where: { id },
        data: updateData,
        include: {
          business: true,
          manager: true,
        },
      });
    }),

  // Get branch stations
  branchesGetStations: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      return prisma.coreStation.findMany({
        where: { branchId: input.id },
        include: {
          business: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { name: 'asc' },
      });
    }),

  // Get branch stats
  branchesGetStats: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const [stationsCount, activeStationsCount] = await Promise.all([
        prisma.coreStation.count({
          where: { branchId: input.id },
        }),
        prisma.coreStation.count({
          where: { branchId: input.id, isActive: true },
        }),
      ]);

      return {
        totalStations: stationsCount,
        activeStations: activeStationsCount,
        inactiveStations: stationsCount - activeStationsCount,
      };
    }),

  // ==================== Organization Tree ====================

  // Get organization tree
  getTree: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const where: any = {};
      if (input.businessId) {
        where.id = input.businessId;
      }

      try {
        const businesses = await prisma.coreBusiness.findMany({
          where,
          include: {
            branches: {
              select: {
                id: true,
                code: true,
                nameAr: true,
                nameEn: true,
                region: true,
                city: true,
                isActive: true,
                stations: {
                  select: {
                    id: true,
                    name: true,
                    type: true,
                    location: true,
                    isActive: true,
                  },
                },
              },
              orderBy: { code: 'asc' },
            },
          },
          orderBy: { code: 'asc' },
        });

        return businesses;
      } catch (error: any) {
        console.error('Error in getTree:', error);
        console.error('Error stack:', error.stack);
        throw new Error(`Failed to load organization tree: ${error.message || 'Unknown error'}`);
      }
    }),

  // ==================== User Scopes Management ====================

  // Get user scopes
  userScopesFindAll: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      // Fetch user scopes
      const userScopes = await prisma.coreUserScope.findMany({
        where: { userId: input.userId },
        include: {
          role: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
        },
        orderBy: [{ isPrimary: 'desc' }, { createdAt: 'asc' }],
      });

      // Manually fetch branch details for branch-type scopes
      const branchScopeIds = userScopes
        .filter((scope: any) => scope.scopeType === 'branch' && scope.scopeId)
        .map((scope: any) => scope.scopeId);

      let branches: any[] = [];
      if (branchScopeIds.length > 0) {
        branches = await prisma.coreBranch.findMany({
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
      const userScopesWithBranches = userScopes.map((scope: any) => {
        if (scope.scopeType === 'branch') {
          const branch = branches.find((b) => b.id === scope.scopeId);
          return {
            ...scope,
            branch: branch || null,
          };
        }
        return scope;
      });

      return userScopesWithBranches;
    }),

  // Create user scope
  userScopesCreate: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        scopeType: z.enum(['business', 'branch']), // Stations are for operations, not permissions
        scopeId: z.string(),
        roleId: z.string(),
        canView: z.boolean().default(true),
        canCreate: z.boolean().default(false),
        canEdit: z.boolean().default(false),
        canDelete: z.boolean().default(false),
        canApprove: z.boolean().default(false),
        isPrimary: z.boolean().default(false),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      // If setting as primary, unset other primary scopes
      if (input.isPrimary) {
        await prisma.coreUserScope.updateMany({
          where: { userId: input.userId, isPrimary: true },
          data: { isPrimary: false },
        });
      }

      const createdScope = await prisma.coreUserScope.create({
        data: input,
        include: {
          role: true,
        },
      });

      // Manually fetch branch details if this is a branch scope
      if (createdScope.scopeType === 'branch' && createdScope.scopeId) {
        const branch = await prisma.coreBranch.findUnique({
          where: { id: createdScope.scopeId },
          select: {
            id: true,
            code: true,
            nameAr: true,
            nameEn: true,
          },
        });
        return { ...createdScope, branch: branch || null };
      }

      return createdScope;
    }),

  // Update user scope
  userScopesUpdate: publicProcedure
    .input(
      z.object({
        id: z.string(),
        roleId: z.string().optional(),
        canView: z.boolean().optional(),
        canCreate: z.boolean().optional(),
        canEdit: z.boolean().optional(),
        canDelete: z.boolean().optional(),
        canApprove: z.boolean().optional(),
        isPrimary: z.boolean().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const { id, ...updateData } = input;

      // If setting as primary, unset other primary scopes
      if (updateData.isPrimary) {
        const scope = await prisma.coreUserScope.findUnique({
          where: { id },
        });

        if (scope) {
          await prisma.coreUserScope.updateMany({
            where: { userId: scope.userId, isPrimary: true, id: { not: id } },
            data: { isPrimary: false },
          });
        }
      }

      const updatedScope = await prisma.coreUserScope.update({
        where: { id },
        data: updateData,
        include: {
          role: true,
        },
      });

      // Manually fetch branch details if this is a branch scope
      if (updatedScope.scopeType === 'branch' && updatedScope.scopeId) {
        const branch = await prisma.coreBranch.findUnique({
          where: { id: updatedScope.scopeId },
          select: {
            id: true,
            code: true,
            nameAr: true,
            nameEn: true,
          },
        });
        return { ...updatedScope, branch: branch || null };
      }

      return updatedScope;
    }),

  // Delete user scope
  userScopesDelete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      return prisma.coreUserScope.delete({
        where: { id: input.id },
      });
    }),

  // Get user allowed branches
  getUserAllowedBranches: publicProcedure.query(async ({ ctx }) => {
    const prisma = ctx.prisma as any;

    if (!ctx.user) {
      throw new Error('getUserAllowedBranches requires authentication context');
    }

    const userScopes = await prisma.coreUserScope.findMany({
      where: {
        userId: ctx.user.id,
        isActive: true,
      },
    });

    // If user has no scopes, return empty array
    if (userScopes.length === 0) {
      return [];
    }

    const branchIds: string[] = [];
    const branchScopes = userScopes.filter((scope: any) => scope.scopeType === 'branch');
    const businessScopes = userScopes.filter((scope: any) => scope.scopeType === 'business');

    // Priority: If user has branch-specific scopes, only show those branches
    // Only if user has NO branch-specific scopes, show all branches from business-level scopes
    if (branchScopes.length > 0) {
      // User has branch-specific scopes - only show those branches
      for (const scope of branchScopes) {
        if (!branchIds.includes(scope.scopeId)) {
          branchIds.push(scope.scopeId);
        }
      }
    } else if (businessScopes.length > 0) {
      // User has no branch-specific scopes, but has business-level scopes
      // Show all branches for those businesses
      for (const scope of businessScopes) {
        const businessBranches = await prisma.coreBranch.findMany({
          where: {
            businessId: scope.scopeId,
            isActive: true
          },
          select: {
            id: true
          }
        });
        businessBranches.forEach((branch: any) => {
          if (!branchIds.includes(branch.id)) {
            branchIds.push(branch.id);
          }
        });
      }
    }
    // Note: Stations are for operations management, not permissions/scopes

    // Get unique branches
    if (branchIds.length === 0) {
      return [];
    }

    const branches = await prisma.coreBranch.findMany({
      where: {
        id: { in: branchIds },
        isActive: true,
      },
        include: {
        business: {
          select: {
            id: true,
            code: true,
            name: true,
            nameAr: true,
          },
        },
      },
      orderBy: { code: 'asc' },
    });

    return branches;
  }),

  // Get user allowed stations (based on business/branch scopes, not station scopes)
  // Note: Stations are for operations management, not permissions
  getUserAllowedStations: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;

      const userScopes = await prisma.coreUserScope.findMany({
        where: {
          userId: input.userId,
          isActive: true,
        },
      });

      const stationIds: string[] = [];

      for (const scope of userScopes) {
        if (scope.scopeType === 'business') {
          // Get all stations for this business (through branches)
          const businessBranches = await prisma.coreBranch.findMany({
            where: { businessId: scope.scopeId },
            include: {
              stations: {
                select: { id: true },
              },
            },
          });

          businessBranches.forEach((branch: any) => {
            branch.stations.forEach((station: any) => {
              if (!stationIds.includes(station.id)) {
                stationIds.push(station.id);
              }
            });
          });
        } else if (scope.scopeType === 'branch') {
          // Get all stations for this branch
          const stations = await prisma.coreStation.findMany({
            where: { branchId: scope.scopeId },
            select: { id: true },
          });

          stations.forEach((station: any) => {
            if (!stationIds.includes(station.id)) {
              stationIds.push(station.id);
            }
          });
        }
        // Note: No 'station' scope type - stations are for operations, not permissions
      }

      return stationIds;
    }),
});


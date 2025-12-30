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

export const dataMigrationRouter = router({
  // ==================== Migration Projects Management ====================

  // Get all migration projects
  projectsFindAll: publicProcedure
    .input(
      z.object({
        status: z.string().optional(),
      }).optional()
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const where: any = {
        businessId,
      };

      if (input?.status) {
        where.status = input.status;
      }

      return prisma.coreMigrationProject.findMany({
        where,
        include: {
          projectManager: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          phases: {
            orderBy: { phaseNumber: 'asc' },
          },
          importJobs: {
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }),

  // Get one migration project
  projectsFindOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const project = await prisma.coreMigrationProject.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          projectManager: true,
          phases: {
            orderBy: { phaseNumber: 'asc' },
          },
          importJobs: {
            include: {
              template: true,
              errors: {
                take: 100,
                orderBy: { rowNumber: 'asc' },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
          importTemplates: true,
        },
      });

      if (!project) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Migration project not found',
        });
      }

      return project;
    }),

  // Create migration project
  projectsCreate: publicProcedure
    .input(
      z.object({
        projectCode: z.string(),
        projectName: z.string(),
        description: z.string().optional(),
        sourceSystem: z.string().optional(),
        targetModule: z.string().optional(),
        plannedStartDate: z.date().optional(),
        plannedEndDate: z.date().optional(),
        projectManagerId: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Check if project code already exists for this business
      const existing = await prisma.coreMigrationProject.findFirst({
        where: {
          projectCode: input.projectCode,
          businessId,
        },
      });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: `Project code ${input.projectCode} already exists`,
        });
      }

      return prisma.coreMigrationProject.create({
        data: {
          ...input,
          businessId,
          status: 'planning',
        },
        include: {
          projectManager: true,
        },
      });
    }),

  // Update migration project
  projectsUpdate: publicProcedure
    .input(
      z.object({
        id: z.string(),
        projectCode: z.string().optional(),
        projectName: z.string().optional(),
        description: z.string().optional(),
        sourceSystem: z.string().optional(),
        targetModule: z.string().optional(),
        plannedStartDate: z.date().optional(),
        plannedEndDate: z.date().optional(),
        actualStartDate: z.date().optional(),
        actualEndDate: z.date().optional(),
        status: z.string().optional(),
        projectManagerId: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const { id, ...updateData } = input;

      // Verify project belongs to business
      const existing = await prisma.coreMigrationProject.findFirst({
        where: {
          id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Migration project not found',
        });
      }

      // If project code is being updated, check if it already exists for this business
      if (updateData.projectCode) {
        const codeExists = await prisma.coreMigrationProject.findFirst({
          where: {
            projectCode: updateData.projectCode,
            businessId,
            id: { not: id },
          },
        });

        if (codeExists) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: `Project code ${updateData.projectCode} already exists`,
          });
        }
      }

      return prisma.coreMigrationProject.update({
        where: { id },
        data: updateData,
        include: {
          projectManager: true,
        },
      });
    }),

  // Update project statistics
  projectsUpdateStats: publicProcedure
    .input(
      z.object({
        id: z.string(),
        totalRecords: z.number().optional(),
        migratedRecords: z.number().optional(),
        failedRecords: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const { id, ...updateData } = input;

      // Verify project belongs to business
      const existing = await prisma.coreMigrationProject.findFirst({
        where: {
          id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Migration project not found',
        });
      }

      return prisma.coreMigrationProject.update({
        where: { id },
        data: updateData,
      });
    }),

  // ==================== Migration Phases Management ====================

  // Create migration phase
  phasesCreate: publicProcedure
    .input(
      z.object({
        projectId: z.string(),
        phaseNumber: z.number(),
        phaseName: z.string(),
        description: z.string().optional(),
        plannedStartDate: z.date().optional(),
        plannedEndDate: z.date().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Verify project belongs to business
      const project = await prisma.coreMigrationProject.findFirst({
        where: {
          id: input.projectId,
          businessId,
        },
      });

      if (!project) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Migration project not found',
        });
      }

      return prisma.coreMigrationPhase.create({
        data: {
          ...input,
          status: 'pending',
        },
        include: {
          project: true,
        },
      });
    }),

  // Update migration phase
  phasesUpdate: publicProcedure
    .input(
      z.object({
        id: z.string(),
        phaseName: z.string().optional(),
        description: z.string().optional(),
        plannedStartDate: z.date().optional(),
        plannedEndDate: z.date().optional(),
        actualStartDate: z.date().optional(),
        actualEndDate: z.date().optional(),
        status: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const { id, ...updateData } = input;

      // Verify phase belongs to business through project
      const phase = await prisma.coreMigrationPhase.findFirst({
        where: { id },
        include: {
          project: {
            select: {
              businessId: true,
            },
          },
        },
      });

      if (!phase) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Migration phase not found',
        });
      }

      if (phase.project.businessId !== businessId) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Migration phase does not belong to your business',
        });
      }

      return prisma.coreMigrationPhase.update({
        where: { id },
        data: updateData,
        include: {
          project: true,
        },
      });
    }),

  // ==================== Import Templates Management ====================

  // Get all import templates
  templatesFindAll: publicProcedure
    .input(
      z.object({
        projectId: z.string().optional(),
        templateType: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const where: any = {
        project: {
          businessId,
        },
      };

      if (input.projectId) {
        // Verify project belongs to business
        const project = await prisma.coreMigrationProject.findFirst({
          where: {
            id: input.projectId,
            businessId,
          },
        });

        if (!project) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Migration project not found',
          });
        }

        where.projectId = input.projectId;
      }

      if (input.templateType) {
        where.templateType = input.templateType;
      }

      if (input.isActive !== undefined) {
        where.isActive = input.isActive;
      }

      return prisma.coreImportTemplate.findMany({
        where,
        include: {
          project: {
            select: {
              id: true,
              projectCode: true,
              projectName: true,
            },
          },
        },
        orderBy: { templateName: 'asc' },
      });
    }),

  // Create import template
  templatesCreate: publicProcedure
    .input(
      z.object({
        projectId: z.string().optional(),
        templateName: z.string(),
        templateType: z.enum(['financial', 'inventory', 'assets', 'customers', 'suppliers']),
        description: z.string().optional(),
        fileUrl: z.string().optional(),
        fileName: z.string().optional(),
        fileSize: z.number().optional(),
        columns: z.any().optional(), // JSON
        validationRules: z.any().optional(), // JSON
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Verify project belongs to business if provided
      if (input.projectId) {
        const project = await prisma.coreMigrationProject.findFirst({
          where: {
            id: input.projectId,
            businessId,
          },
        });

        if (!project) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Migration project not found',
          });
        }
      }

      return prisma.coreImportTemplate.create({
        data: input,
        include: {
          project: true,
        },
      });
    }),

  // ==================== Import Jobs Management ====================

  // Get all import jobs
  importJobsFindAll: publicProcedure
    .input(
      z.object({
        projectId: z.string().optional(),
        status: z.string().optional(),
      }).optional()
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const where: any = {
        businessId,
      };

      if (input?.projectId) {
        where.projectId = input.projectId;
      }

      if (input?.status) {
        where.status = input.status;
      }

      return prisma.coreImportJob.findMany({
        where,
        include: {
          project: {
            select: {
              id: true,
              projectCode: true,
              projectName: true,
            },
          },
          template: {
            select: {
              id: true,
              templateName: true,
              templateType: true,
            },
          },
          creator: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: {
              errors: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }),

  // Get one import job
  importJobsFindOne: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const job = await prisma.coreImportJob.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          project: true,
          template: true,
          creator: true,
          errors: {
            orderBy: { rowNumber: 'asc' },
          },
        },
      });

      if (!job) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Import job not found',
        });
      }

      return job;
    }),

  // Create import job
  importJobsCreate: publicProcedure
    .input(
      z.object({
        projectId: z.string().optional(),
        templateId: z.string().optional(),
        jobName: z.string(),
        jobType: z.enum(['financial', 'inventory', 'assets', 'customers', 'suppliers']),
        fileUrl: z.string().optional(),
        fileName: z.string().optional(),
        fileSize: z.number().optional(),
        createdBy: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Verify project belongs to business if provided
      if (input.projectId) {
        const project = await prisma.coreMigrationProject.findFirst({
          where: {
            id: input.projectId,
            businessId,
          },
        });

        if (!project) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Migration project not found',
          });
        }
      }

      return prisma.coreImportJob.create({
        data: {
          ...input,
          businessId,
          status: 'pending',
        },
        include: {
          project: true,
          template: true,
          creator: true,
        },
      });
    }),

  // Update import job status
  importJobsUpdateStatus: publicProcedure
    .input(
      z.object({
        id: z.string(),
        status: z.enum(['pending', 'validating', 'validated', 'importing', 'completed', 'failed']),
        totalRows: z.number().optional(),
        processedRows: z.number().optional(),
        successfulRows: z.number().optional(),
        failedRows: z.number().optional(),
        startedAt: z.date().optional(),
        completedAt: z.date().optional(),
        resultSummary: z.any().optional(), // JSON
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const { id, ...updateData } = input;

      // Verify job belongs to business
      const existing = await prisma.coreImportJob.findFirst({
        where: {
          id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Import job not found',
        });
      }

      return prisma.coreImportJob.update({
        where: { id },
        data: updateData,
      });
    }),

  // ==================== Import Errors Management ====================

  // Get import errors
  errorsFindAll: publicProcedure
    .input(
      z.object({
        jobId: z.string(),
        errorType: z.string().optional(),
        limit: z.number().default(100),
      })
    )
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Verify job belongs to business
      const job = await prisma.coreImportJob.findFirst({
        where: {
          id: input.jobId,
          businessId,
        },
      });

      if (!job) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Import job not found',
        });
      }

      const where: any = {
        jobId: input.jobId,
      };

      if (input.errorType) {
        where.errorType = input.errorType;
      }

      return prisma.coreImportError.findMany({
        where,
        orderBy: { rowNumber: 'asc' },
        take: input.limit,
      });
    }),

  // Create import error
  errorsCreate: publicProcedure
    .input(
      z.object({
        jobId: z.string(),
        rowNumber: z.number(),
        columnName: z.string().optional(),
        errorType: z.enum(['validation', 'duplicate', 'missing', 'format', 'constraint']),
        errorMessage: z.string(),
        rowData: z.any().optional(), // JSON
      })
    )
    .mutation(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      // Verify job belongs to business
      const job = await prisma.coreImportJob.findFirst({
        where: {
          id: input.jobId,
          businessId,
        },
      });

      if (!job) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Import job not found',
        });
      }

      return prisma.coreImportError.create({
        data: input,
      });
    }),

  // Get import job summary
  importJobsGetSummary: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const prisma = ctx.prisma as any;
      const businessId = await getBusinessId(prisma, ctx.user?.id);

      const job = await prisma.coreImportJob.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          _count: {
            select: {
              errors: true,
            },
          },
        },
      });

      if (!job) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Import job not found',
        });
      }

      const errorsByType = await prisma.coreImportError.groupBy({
        by: ['errorType'],
        where: { jobId: input.id },
        _count: {
          id: true,
        },
      });

      return {
        job,
        totalErrors: job._count.errors,
        errorsByType: errorsByType.map((e: any) => ({
          type: e.errorType,
          count: e._count.id,
        })),
        successRate:
          job.totalRows > 0 ? ((job.successfulRows / job.totalRows) * 100).toFixed(2) : '0.00',
      };
    }),
});


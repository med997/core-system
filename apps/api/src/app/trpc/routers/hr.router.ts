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

// Helper function to create accounting journal entries
async function createJournalEntry(
  prisma: any,
  data: {
    businessId: string;
    branchId?: string;
    stationId?: string;
    entryDate: Date;
    description: string;
    referenceType: string;
    referenceId: string;
    sourceSystem: string;
    lines: Array<{
      accountId: string;
      debit: number;
      credit: number;
      description?: string;
      costCenterId?: string;
    }>;
    createdBy: string;
  }
) {
  const year = new Date().getFullYear();
  const count = await prisma.coreJournalEntry.count({
    where: {
      entryDate: {
        gte: new Date(`${year}-01-01`),
        lt: new Date(`${year + 1}-01-01`),
      },
      businessId: data.businessId,
    },
  });
  const entryNumber = `JE-${year}-${String(count + 1).padStart(6, '0')}`;

  const totalDebit = data.lines.reduce((sum, line) => sum + line.debit, 0);
  const totalCredit = data.lines.reduce((sum, line) => sum + line.credit, 0);

  if (Math.abs(totalDebit - totalCredit) > 0.01) {
    throw new Error('Journal entry is not balanced');
  }

  const entry = await prisma.coreJournalEntry.create({
    data: {
      businessId: data.businessId,
      branchId: data.branchId,
      stationId: data.stationId,
      entryNumber,
      entryDate: data.entryDate,
      description: data.description,
      referenceType: data.referenceType,
      referenceId: data.referenceId,
      sourceSystem: data.sourceSystem,
      totalDebit,
      totalCredit,
      status: 'posted',
      createdBy: data.createdBy,
      postedBy: data.createdBy,
      postedAt: new Date(),
    },
  });

  for (const line of data.lines) {
    await prisma.coreJournalLine.create({
      data: {
        journalEntryId: entry.id,
        accountId: line.accountId,
        debit: line.debit,
        credit: line.credit,
        description: line.description,
        costCenterId: line.costCenterId,
      },
    });
  }

  return entry;
}

async function findAccount(
  prisma: any,
  businessId: string,
  accountCodeOrSystemName: string
) {
  const accountBySystem = await prisma.coreAccount.findFirst({
    where: {
      businessId,
      systemAccount: accountCodeOrSystemName,
      isActive: true,
    },
  });
  if (accountBySystem) return accountBySystem;

  const accountByCode = await prisma.coreAccount.findFirst({
    where: {
      businessId,
      code: accountCodeOrSystemName,
      isActive: true,
    },
  });
  if (accountByCode) return accountByCode;

  throw new Error(`Account not found: ${accountCodeOrSystemName}`);
}

// ==================== Schemas ====================

// Department Schema
const departmentSchema = z.object({
  businessId: z.string().optional(),
  branchId: z.string().nullable().optional(),
  code: z.string(),
  name: z.string(),
  nameAr: z.string().nullable().optional(),
  nameEn: z.string().nullable().optional(),
  parentId: z.string().nullable().optional(),
  managerId: z.string().nullable().optional(),
  costCenterId: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

// Position Schema
const positionSchema = z.object({
  businessId: z.string().optional(),
  branchId: z.string().nullable().optional(),
  code: z.string(),
  title: z.string(),
  titleAr: z.string().nullable().optional(),
  titleEn: z.string().nullable().optional(),
  departmentId: z.string().nullable().optional(),
  gradeId: z.string().nullable().optional(),
  level: z.number().int().nullable().optional(),
  description: z.string().nullable().optional(),
  responsibilities: z.string().nullable().optional(),
  requirements: z.string().nullable().optional(),
  headcount: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

// Employee Schema
const employeeSchema = z.object({
  businessId: z.string().optional(),
  branchId: z.string().nullable().optional(),
  stationId: z.string().nullable().optional(),
  employeeNumber: z.string().optional(), // Auto-generated if not provided
  userId: z.string().nullable().optional(),
  firstName: z.string(),
  middleName: z.string().nullable().optional(),
  lastName: z.string(),
  fullNameAr: z.string().nullable().optional(),
  fullNameEn: z.string().nullable().optional(),
  idType: z.enum(['national_id', 'passport', 'residence']).nullable().optional(),
  idNumber: z.string().nullable().optional(),
  idExpiryDate: z.coerce.date().nullable().optional(),
  nationality: z.string().nullable().optional(),
  gender: z.enum(['male', 'female']).nullable().optional(),
  dateOfBirth: z.coerce.date().nullable().optional(),
  placeOfBirth: z.string().nullable().optional(),
  maritalStatus: z.enum(['single', 'married', 'divorced', 'widowed']).nullable().optional(),
  phone: z.string().nullable().optional(),
  mobile: z.string(),
  email: z.string().nullable().optional(),
  personalEmail: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  district: z.string().nullable().optional(),
  emergencyContactName: z.string().nullable().optional(),
  emergencyContactPhone: z.string().nullable().optional(),
  emergencyContactRelation: z.string().nullable().optional(),
  photoPath: z.string().nullable().optional(),
  status: z.enum(['active', 'inactive', 'terminated', 'suspended']).optional(),
});

// Employment Detail Schema
const employmentDetailSchema = z.object({
  employeeId: z.string(),
  hireDate: z.coerce.date(),
  probationEndDate: z.coerce.date().nullable().optional(),
  contractType: z.enum(['permanent', 'contract', 'temporary', 'part_time']).nullable().optional(),
  contractStartDate: z.coerce.date().nullable().optional(),
  contractEndDate: z.coerce.date().nullable().optional(),
  jobTitle: z.string(),
  jobTitleAr: z.string().nullable().optional(),
  departmentId: z.string().nullable().optional(),
  positionId: z.string().nullable().optional(),
  managerId: z.string().nullable().optional(),
  isManager: z.boolean().optional(),
  workLocation: z.string().nullable().optional(),
  stationId: z.string().nullable().optional(),
  workSchedule: z.enum(['full_time', 'shift', 'flexible']).nullable().optional(),
  workingHoursPerWeek: z.coerce.number().nullable().optional(),
  employmentStatus: z.enum(['active', 'on_leave', 'suspended', 'terminated']).optional(),
  terminationDate: z.coerce.date().nullable().optional(),
  terminationReason: z.string().nullable().optional(),
});

// ==================== Departments Router ====================

const departmentsRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const departments = await ctx.prisma.hrDepartment.findMany({
        where: {
          businessId,
          ...(input.branchId !== undefined && { branchId: input.branchId }),
          ...(input.isActive !== undefined && { isActive: input.isActive }),
        },
        include: {
          parent: true,
          manager: {
            select: {
              id: true,
              employeeNumber: true,
              firstName: true,
              lastName: true,
              fullNameAr: true,
              fullNameEn: true,
            },
          },
          costCenter: true,
        },
        orderBy: { code: 'asc' },
      });

      return departments;
    }),

  findOne: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const department = await ctx.prisma.hrDepartment.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          parent: true,
          children: true,
          manager: {
            select: {
              id: true,
              employeeNumber: true,
              firstName: true,
              lastName: true,
              fullNameAr: true,
              fullNameEn: true,
            },
          },
          costCenter: true,
          positions: true,
        },
      });

      if (!department) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Department not found',
        });
      }

      return department;
    }),

  create: publicProcedure
    .input(departmentSchema)
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Check if code already exists
      const existing = await ctx.prisma.hrDepartment.findFirst({
        where: {
          businessId,
          code: input.code,
        },
      });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Department code already exists',
        });
      }

      const department = await ctx.prisma.hrDepartment.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          code: input.code,
          name: input.name,
          nameAr: input.nameAr || null,
          nameEn: input.nameEn || null,
          parentId: input.parentId || null,
          managerId: input.managerId || null,
          costCenterId: input.costCenterId || null,
          isActive: input.isActive ?? true,
        },
        include: {
          parent: true,
          manager: true,
          costCenter: true,
        },
      });

      return department;
    }),

  update: publicProcedure
    .input(
      departmentSchema.extend({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify department exists and belongs to business
      const existing = await ctx.prisma.hrDepartment.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Department not found',
        });
      }

      // Check if code already exists (if changed)
      if (input.code !== existing.code) {
        const codeExists = await ctx.prisma.hrDepartment.findFirst({
          where: {
            businessId,
            code: input.code,
            id: { not: input.id },
          },
        });

        if (codeExists) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Department code already exists',
          });
        }
      }

      const department = await ctx.prisma.hrDepartment.update({
        where: { id: input.id },
        data: {
          branchId: input.branchId !== undefined ? input.branchId : undefined,
          code: input.code,
          name: input.name,
          nameAr: input.nameAr !== undefined ? input.nameAr : undefined,
          nameEn: input.nameEn !== undefined ? input.nameEn : undefined,
          parentId: input.parentId !== undefined ? input.parentId : undefined,
          managerId: input.managerId !== undefined ? input.managerId : undefined,
          costCenterId: input.costCenterId !== undefined ? input.costCenterId : undefined,
          isActive: input.isActive !== undefined ? input.isActive : undefined,
        },
        include: {
          parent: true,
          manager: true,
          costCenter: true,
        },
      });

      return department;
    }),

  delete: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify department exists and belongs to business
      const existing = await ctx.prisma.hrDepartment.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Department not found',
        });
      }

      // Check if department has children
      const hasChildren = await ctx.prisma.hrDepartment.findFirst({
        where: {
          parentId: input.id,
        },
      });

      if (hasChildren) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cannot delete department with child departments',
        });
      }

      await ctx.prisma.hrDepartment.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

// ==================== Positions Router ====================

const positionsRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        departmentId: z.string().nullable().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const positions = await ctx.prisma.hrPosition.findMany({
        where: {
          businessId,
          ...(input.branchId !== undefined && { branchId: input.branchId }),
          ...(input.departmentId !== undefined && { departmentId: input.departmentId }),
          ...(input.isActive !== undefined && { isActive: input.isActive }),
        },
        include: {
          department: true,
          grade: true,
        },
        orderBy: { code: 'asc' },
      });

      return positions;
    }),

  findOne: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const position = await ctx.prisma.hrPosition.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          department: true,
          grade: true,
          employmentDetails: {
            include: {
              employee: {
                select: {
                  id: true,
                  employeeNumber: true,
                  firstName: true,
                  lastName: true,
                  fullNameAr: true,
                  fullNameEn: true,
                },
              },
            },
          },
        },
      });

      if (!position) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Position not found',
        });
      }

      return position;
    }),

  create: publicProcedure
    .input(positionSchema)
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Check if code already exists
      const existing = await ctx.prisma.hrPosition.findFirst({
        where: {
          businessId,
          code: input.code,
        },
      });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Position code already exists',
        });
      }

      const position = await ctx.prisma.hrPosition.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          code: input.code,
          title: input.title,
          titleAr: input.titleAr || null,
          titleEn: input.titleEn || null,
          departmentId: input.departmentId || null,
          gradeId: input.gradeId || null,
          level: input.level || null,
          description: input.description || null,
          responsibilities: input.responsibilities || null,
          requirements: input.requirements || null,
          headcount: input.headcount ?? 1,
          isActive: input.isActive ?? true,
        },
        include: {
          department: true,
          grade: true,
        },
      });

      return position;
    }),

  update: publicProcedure
    .input(
      positionSchema.extend({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify position exists and belongs to business
      const existing = await ctx.prisma.hrPosition.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Position not found',
        });
      }

      // Check if code already exists (if changed)
      if (input.code !== existing.code) {
        const codeExists = await ctx.prisma.hrPosition.findFirst({
          where: {
            businessId,
            code: input.code,
            id: { not: input.id },
          },
        });

        if (codeExists) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Position code already exists',
          });
        }
      }

      const position = await ctx.prisma.hrPosition.update({
        where: { id: input.id },
        data: {
          branchId: input.branchId !== undefined ? input.branchId : undefined,
          code: input.code,
          title: input.title,
          titleAr: input.titleAr !== undefined ? input.titleAr : undefined,
          titleEn: input.titleEn !== undefined ? input.titleEn : undefined,
          departmentId: input.departmentId !== undefined ? input.departmentId : undefined,
          gradeId: input.gradeId !== undefined ? input.gradeId : undefined,
          level: input.level !== undefined ? input.level : undefined,
          description: input.description !== undefined ? input.description : undefined,
          responsibilities: input.responsibilities !== undefined ? input.responsibilities : undefined,
          requirements: input.requirements !== undefined ? input.requirements : undefined,
          headcount: input.headcount !== undefined ? input.headcount : undefined,
          isActive: input.isActive !== undefined ? input.isActive : undefined,
        },
        include: {
          department: true,
          grade: true,
        },
      });

      return position;
    }),

  delete: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify position exists and belongs to business
      const existing = await ctx.prisma.hrPosition.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Position not found',
        });
      }

      // Check if position has employees
      const hasEmployees = await ctx.prisma.hrEmploymentDetail.findFirst({
        where: {
          positionId: input.id,
        },
      });

      if (hasEmployees) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cannot delete position with assigned employees',
        });
      }

      await ctx.prisma.hrPosition.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

// ==================== Employees Router ====================

const employeesRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        stationId: z.string().nullable().optional(),
        status: z.enum(['active', 'inactive', 'terminated', 'suspended']).optional(),
        departmentId: z.string().nullable().optional(),
        positionId: z.string().nullable().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Build where clause
      const where: any = {
        businessId,
      };

      if (input.branchId !== undefined) {
        where.branchId = input.branchId;
      }
      if (input.stationId !== undefined) {
        where.stationId = input.stationId;
      }
      if (input.status) {
        where.status = input.status;
      }

      const employees = await ctx.prisma.hrEmployee.findMany({
        where,
        include: {
          branch: {
            select: {
              id: true,
              code: true,
              nameAr: true,
              nameEn: true,
            },
          },
          station: {
            select: {
              id: true,
              name: true,
            },
          },
          employmentDetail: {
            include: {
              department: true,
              position: true,
              manager: {
                select: {
                  id: true,
                  employeeNumber: true,
                  firstName: true,
                  lastName: true,
                  fullNameAr: true,
                  fullNameEn: true,
                },
              },
            },
          },
        },
        orderBy: { employeeNumber: 'asc' },
      });

      // Filter by department or position if provided
      let filtered = employees;
      if (input.departmentId) {
        filtered = filtered.filter(
          (emp) => emp.employmentDetail?.departmentId === input.departmentId
        );
      }
      if (input.positionId) {
        filtered = filtered.filter(
          (emp) => emp.employmentDetail?.positionId === input.positionId
        );
      }

      return filtered;
    }),

  findOne: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const employee = await ctx.prisma.hrEmployee.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          branch: true,
          station: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          employmentDetail: {
            include: {
              department: true,
              position: true,
              manager: {
                select: {
                  id: true,
                  employeeNumber: true,
                  firstName: true,
                  lastName: true,
                  fullNameAr: true,
                  fullNameEn: true,
                },
              },
              station: true,
            },
          },
          salaryDetails: {
            orderBy: { effectiveFrom: 'desc' },
            take: 1,
          },
          leaveBalances: {
            include: {
              leaveType: true,
            },
          },
        },
      });

      if (!employee) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Employee not found',
        });
      }

      return employee;
    }),

  create: publicProcedure
    .input(
      employeeSchema.extend({
        employmentDetail: employmentDetailSchema.omit({ employeeId: true }).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Generate employee number if not provided
      let employeeNumber = input.employeeNumber;
      if (!employeeNumber) {
        const year = new Date().getFullYear();
        const count = await ctx.prisma.hrEmployee.count({
          where: {
            businessId,
            employeeNumber: {
              startsWith: `EMP-${year}-`,
            },
          },
        });
        employeeNumber = `EMP-${year}-${String(count + 1).padStart(4, '0')}`;
      }

      // Check if employee number already exists
      const existing = await ctx.prisma.hrEmployee.findFirst({
        where: {
          businessId,
          employeeNumber,
        },
      });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Employee number already exists',
        });
      }

      // Create employee
      const employee = await ctx.prisma.hrEmployee.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          stationId: input.stationId || null,
          employeeNumber,
          userId: input.userId || null,
          firstName: input.firstName,
          middleName: input.middleName || null,
          lastName: input.lastName,
          fullNameAr: input.fullNameAr || null,
          fullNameEn: input.fullNameEn || null,
          idType: input.idType || null,
          idNumber: input.idNumber || null,
          idExpiryDate: input.idExpiryDate || null,
          nationality: input.nationality || null,
          gender: input.gender || null,
          dateOfBirth: input.dateOfBirth || null,
          placeOfBirth: input.placeOfBirth || null,
          maritalStatus: input.maritalStatus || null,
          phone: input.phone || null,
          mobile: input.mobile,
          email: input.email || null,
          personalEmail: input.personalEmail || null,
          address: input.address || null,
          city: input.city || null,
          district: input.district || null,
          emergencyContactName: input.emergencyContactName || null,
          emergencyContactPhone: input.emergencyContactPhone || null,
          emergencyContactRelation: input.emergencyContactRelation || null,
          photoPath: input.photoPath || null,
          status: input.status || 'active',
          ...(input.employmentDetail && {
            employmentDetail: {
              create: {
                hireDate: input.employmentDetail.hireDate,
                probationEndDate: input.employmentDetail.probationEndDate || null,
                contractType: input.employmentDetail.contractType || null,
                contractStartDate: input.employmentDetail.contractStartDate || null,
                contractEndDate: input.employmentDetail.contractEndDate || null,
                jobTitle: input.employmentDetail.jobTitle,
                jobTitleAr: input.employmentDetail.jobTitleAr || null,
                departmentId: input.employmentDetail.departmentId || null,
                positionId: input.employmentDetail.positionId || null,
                managerId: input.employmentDetail.managerId || null,
                isManager: input.employmentDetail.isManager || false,
                workLocation: input.employmentDetail.workLocation || null,
                stationId: input.employmentDetail.stationId || null,
                workSchedule: input.employmentDetail.workSchedule || null,
                workingHoursPerWeek: input.employmentDetail.workingHoursPerWeek || null,
                employmentStatus: input.employmentDetail.employmentStatus || 'active',
                terminationDate: input.employmentDetail.terminationDate || null,
                terminationReason: input.employmentDetail.terminationReason || null,
              },
            },
          }),
        },
        include: {
          branch: true,
          station: true,
          employmentDetail: {
            include: {
              department: true,
              position: true,
              manager: true,
            },
          },
        },
      });

      return employee;
    }),

  update: publicProcedure
    .input(
      employeeSchema.extend({
        id: z.string(),
        businessId: z.string().optional(),
        employmentDetail: employmentDetailSchema.omit({ employeeId: true }).nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify employee exists and belongs to business
      const existing = await ctx.prisma.hrEmployee.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Employee not found',
        });
      }

      // Check if employee number already exists (if changed)
      if (input.employeeNumber && input.employeeNumber !== existing.employeeNumber) {
        const numberExists = await ctx.prisma.hrEmployee.findFirst({
          where: {
            businessId,
            employeeNumber: input.employeeNumber,
            id: { not: input.id },
          },
        });

        if (numberExists) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Employee number already exists',
          });
        }
      }

      // Prepare update data - handle null/empty values properly
      const updateData: any = {};
      
      // Handle nullable fields - convert empty strings to null
      if (input.branchId !== undefined) {
        updateData.branchId = input.branchId && input.branchId.trim() !== '' ? input.branchId : null;
      }
      if (input.stationId !== undefined) {
        updateData.stationId = input.stationId && input.stationId.trim() !== '' ? input.stationId : null;
      }
      if (input.userId !== undefined) {
        updateData.userId = input.userId && input.userId.trim() !== '' ? input.userId : null;
      }
      if (input.employeeNumber !== undefined) {
        updateData.employeeNumber = input.employeeNumber;
      }
      if (input.firstName !== undefined) {
        updateData.firstName = input.firstName;
      }
      if (input.middleName !== undefined) {
        updateData.middleName = input.middleName && input.middleName.trim() !== '' ? input.middleName : null;
      }
      if (input.lastName !== undefined) {
        updateData.lastName = input.lastName;
      }
      if (input.fullNameAr !== undefined) {
        updateData.fullNameAr = input.fullNameAr && input.fullNameAr.trim() !== '' ? input.fullNameAr : null;
      }
      if (input.fullNameEn !== undefined) {
        updateData.fullNameEn = input.fullNameEn && input.fullNameEn.trim() !== '' ? input.fullNameEn : null;
      }
      if (input.idType !== undefined) {
        updateData.idType = input.idType || null;
      }
      if (input.idNumber !== undefined) {
        updateData.idNumber = input.idNumber && input.idNumber.trim() !== '' ? input.idNumber : null;
      }
      // Handle date fields - empty strings or invalid dates should be null
      if (input.idExpiryDate !== undefined) {
        updateData.idExpiryDate = input.idExpiryDate instanceof Date && !isNaN(input.idExpiryDate.getTime()) ? input.idExpiryDate : null;
      }
      if (input.dateOfBirth !== undefined) {
        updateData.dateOfBirth = input.dateOfBirth instanceof Date && !isNaN(input.dateOfBirth.getTime()) ? input.dateOfBirth : null;
      }
      if (input.nationality !== undefined) {
        updateData.nationality = input.nationality && input.nationality.trim() !== '' ? input.nationality : null;
      }
      if (input.gender !== undefined) {
        updateData.gender = input.gender || null;
      }
      if (input.placeOfBirth !== undefined) {
        updateData.placeOfBirth = input.placeOfBirth && input.placeOfBirth.trim() !== '' ? input.placeOfBirth : null;
      }
      if (input.maritalStatus !== undefined) {
        updateData.maritalStatus = input.maritalStatus || null;
      }
      if (input.phone !== undefined) {
        updateData.phone = input.phone && input.phone.trim() !== '' ? input.phone : null;
      }
      if (input.mobile !== undefined) {
        updateData.mobile = input.mobile;
      }
      if (input.email !== undefined) {
        updateData.email = input.email && input.email.trim() !== '' ? input.email : null;
      }
      if (input.personalEmail !== undefined) {
        updateData.personalEmail = input.personalEmail && input.personalEmail.trim() !== '' ? input.personalEmail : null;
      }
      if (input.address !== undefined) {
        updateData.address = input.address && input.address.trim() !== '' ? input.address : null;
      }
      if (input.city !== undefined) {
        updateData.city = input.city && input.city.trim() !== '' ? input.city : null;
      }
      if (input.district !== undefined) {
        updateData.district = input.district && input.district.trim() !== '' ? input.district : null;
      }
      if (input.emergencyContactName !== undefined) {
        updateData.emergencyContactName = input.emergencyContactName && input.emergencyContactName.trim() !== '' ? input.emergencyContactName : null;
      }
      if (input.emergencyContactPhone !== undefined) {
        updateData.emergencyContactPhone = input.emergencyContactPhone && input.emergencyContactPhone.trim() !== '' ? input.emergencyContactPhone : null;
      }
      if (input.emergencyContactRelation !== undefined) {
        updateData.emergencyContactRelation = input.emergencyContactRelation && input.emergencyContactRelation.trim() !== '' ? input.emergencyContactRelation : null;
      }
      if (input.photoPath !== undefined) {
        updateData.photoPath = input.photoPath && input.photoPath.trim() !== '' ? input.photoPath : null;
      }
      if (input.status !== undefined) {
        updateData.status = input.status;
      }

      // Update employee
      const employee = await ctx.prisma.hrEmployee.update({
        where: { id: input.id },
        data: updateData,
        include: {
          branch: true,
          station: true,
          employmentDetail: {
            include: {
              department: true,
              position: true,
              manager: true,
            },
          },
        },
      });

      // Update employment detail if provided
      if (input.employmentDetail) {
        const existingDetail = await ctx.prisma.hrEmploymentDetail.findFirst({
          where: { employeeId: input.id },
        });

        if (existingDetail) {
          await ctx.prisma.hrEmploymentDetail.update({
            where: { id: existingDetail.id },
            data: {
              hireDate: input.employmentDetail.hireDate,
              probationEndDate: input.employmentDetail.probationEndDate !== undefined ? input.employmentDetail.probationEndDate : undefined,
              contractType: input.employmentDetail.contractType !== undefined ? input.employmentDetail.contractType : undefined,
              contractStartDate: input.employmentDetail.contractStartDate !== undefined ? input.employmentDetail.contractStartDate : undefined,
              contractEndDate: input.employmentDetail.contractEndDate !== undefined ? input.employmentDetail.contractEndDate : undefined,
              jobTitle: input.employmentDetail.jobTitle !== undefined ? input.employmentDetail.jobTitle : undefined,
              jobTitleAr: input.employmentDetail.jobTitleAr !== undefined ? input.employmentDetail.jobTitleAr : undefined,
              departmentId: input.employmentDetail.departmentId !== undefined ? input.employmentDetail.departmentId : undefined,
              positionId: input.employmentDetail.positionId !== undefined ? input.employmentDetail.positionId : undefined,
              managerId: input.employmentDetail.managerId !== undefined ? input.employmentDetail.managerId : undefined,
              isManager: input.employmentDetail.isManager !== undefined ? input.employmentDetail.isManager : undefined,
              workLocation: input.employmentDetail.workLocation !== undefined ? input.employmentDetail.workLocation : undefined,
              stationId: input.employmentDetail.stationId !== undefined ? input.employmentDetail.stationId : undefined,
              workSchedule: input.employmentDetail.workSchedule !== undefined ? input.employmentDetail.workSchedule : undefined,
              workingHoursPerWeek: input.employmentDetail.workingHoursPerWeek !== undefined ? input.employmentDetail.workingHoursPerWeek : undefined,
              employmentStatus: input.employmentDetail.employmentStatus !== undefined ? input.employmentDetail.employmentStatus : undefined,
              terminationDate: input.employmentDetail.terminationDate !== undefined ? input.employmentDetail.terminationDate : undefined,
              terminationReason: input.employmentDetail.terminationReason !== undefined ? input.employmentDetail.terminationReason : undefined,
            },
          });
        } else {
          await ctx.prisma.hrEmploymentDetail.create({
            data: {
              employeeId: input.id,
              hireDate: input.employmentDetail.hireDate,
              probationEndDate: input.employmentDetail.probationEndDate || null,
              contractType: input.employmentDetail.contractType || null,
              contractStartDate: input.employmentDetail.contractStartDate || null,
              contractEndDate: input.employmentDetail.contractEndDate || null,
              jobTitle: input.employmentDetail.jobTitle,
              jobTitleAr: input.employmentDetail.jobTitleAr || null,
              departmentId: input.employmentDetail.departmentId || null,
              positionId: input.employmentDetail.positionId || null,
              managerId: input.employmentDetail.managerId || null,
              isManager: input.employmentDetail.isManager || false,
              workLocation: input.employmentDetail.workLocation || null,
              stationId: input.employmentDetail.stationId || null,
              workSchedule: input.employmentDetail.workSchedule || null,
              workingHoursPerWeek: input.employmentDetail.workingHoursPerWeek || null,
              employmentStatus: input.employmentDetail.employmentStatus || 'active',
              terminationDate: input.employmentDetail.terminationDate || null,
              terminationReason: input.employmentDetail.terminationReason || null,
            },
          });
        }
      }

      // Reload employee with updated employment detail
      const updatedEmployee = await ctx.prisma.hrEmployee.findFirst({
        where: { id: input.id },
        include: {
          branch: true,
          station: true,
          employmentDetail: {
            include: {
              department: true,
              position: true,
              manager: true,
            },
          },
        },
      });

      return updatedEmployee;
    }),

  delete: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify employee exists and belongs to business
      const existing = await ctx.prisma.hrEmployee.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Employee not found',
        });
      }

      await ctx.prisma.hrEmployee.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

// ==================== Salary Grades Router ====================

const salaryGradesRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const grades = await ctx.prisma.hrSalaryGrade.findMany({
        where: {
          businessId,
          ...(input.branchId !== undefined && { branchId: input.branchId }),
          ...(input.isActive !== undefined && { isActive: input.isActive }),
        },
        orderBy: { code: 'asc' },
      });

      return grades;
    }),

  findOne: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const grade = await ctx.prisma.hrSalaryGrade.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          positions: true,
          salaryDetails: {
            include: {
              employee: {
                select: {
                  id: true,
                  employeeNumber: true,
                  firstName: true,
                  lastName: true,
                  fullNameAr: true,
                  fullNameEn: true,
                },
              },
            },
          },
        },
      });

      if (!grade) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Salary grade not found',
        });
      }

      return grade;
    }),

  create: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        code: z.string(),
        name: z.string(),
        minSalary: z.coerce.number().nullable().optional(),
        maxSalary: z.coerce.number().nullable().optional(),
        housingAllowancePct: z.coerce.number().nullable().optional(),
        transportAllowance: z.coerce.number().nullable().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrSalaryGrade.findFirst({
        where: {
          businessId,
          code: input.code,
        },
      });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Salary grade code already exists',
        });
      }

      const grade = await ctx.prisma.hrSalaryGrade.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          code: input.code,
          name: input.name,
          minSalary: input.minSalary || null,
          maxSalary: input.maxSalary || null,
          housingAllowancePct: input.housingAllowancePct || 0,
          transportAllowance: input.transportAllowance || 0,
          isActive: input.isActive ?? true,
        },
      });

      return grade;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        code: z.string(),
        name: z.string(),
        minSalary: z.coerce.number().nullable().optional(),
        maxSalary: z.coerce.number().nullable().optional(),
        housingAllowancePct: z.coerce.number().nullable().optional(),
        transportAllowance: z.coerce.number().nullable().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrSalaryGrade.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Salary grade not found',
        });
      }

      if (input.code !== existing.code) {
        const codeExists = await ctx.prisma.hrSalaryGrade.findFirst({
          where: {
            businessId,
            code: input.code,
            id: { not: input.id },
          },
        });

        if (codeExists) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Salary grade code already exists',
          });
        }
      }

      const grade = await ctx.prisma.hrSalaryGrade.update({
        where: { id: input.id },
        data: {
          branchId: input.branchId !== undefined ? input.branchId : undefined,
          code: input.code,
          name: input.name,
          minSalary: input.minSalary !== undefined ? input.minSalary : undefined,
          maxSalary: input.maxSalary !== undefined ? input.maxSalary : undefined,
          housingAllowancePct: input.housingAllowancePct !== undefined ? input.housingAllowancePct : undefined,
          transportAllowance: input.transportAllowance !== undefined ? input.transportAllowance : undefined,
          isActive: input.isActive !== undefined ? input.isActive : undefined,
        },
      });

      return grade;
    }),

  delete: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrSalaryGrade.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Salary grade not found',
        });
      }

      await ctx.prisma.hrSalaryGrade.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

// ==================== Leave Types Router ====================

const leaveTypesRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const leaveTypes = await ctx.prisma.hrLeaveType.findMany({
        where: {
          businessId,
          ...(input.branchId !== undefined && { branchId: input.branchId }),
          ...(input.isActive !== undefined && { isActive: input.isActive }),
        },
        orderBy: { code: 'asc' },
      });

      return leaveTypes;
    }),

  findOne: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const leaveType = await ctx.prisma.hrLeaveType.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          leaveBalances: {
            include: {
              employee: {
                select: {
                  id: true,
                  employeeNumber: true,
                  firstName: true,
                  lastName: true,
                  fullNameAr: true,
                  fullNameEn: true,
                },
              },
            },
          },
          leaveRequests: {
            include: {
              employee: {
                select: {
                  id: true,
                  employeeNumber: true,
                  firstName: true,
                  lastName: true,
                  fullNameAr: true,
                  fullNameEn: true,
                },
              },
            },
          },
        },
      });

      if (!leaveType) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Leave type not found',
        });
      }

      return leaveType;
    }),

  create: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        code: z.string(),
        name: z.string(),
        nameAr: z.string().nullable().optional(),
        nameEn: z.string().nullable().optional(),
        annualBalance: z.number().int().nullable().optional(),
        isPaid: z.boolean().optional(),
        requiresApproval: z.boolean().optional(),
        requiresAttachment: z.boolean().optional(),
        canCarryForward: z.boolean().optional(),
        maxCarryForward: z.number().int().optional(),
        minDays: z.number().int().optional(),
        maxDays: z.number().int().nullable().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrLeaveType.findFirst({
        where: {
          businessId,
          code: input.code,
        },
      });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Leave type code already exists',
        });
      }

      const leaveType = await ctx.prisma.hrLeaveType.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          code: input.code,
          name: input.name,
          nameAr: input.nameAr || null,
          nameEn: input.nameEn || null,
          annualBalance: input.annualBalance || null,
          isPaid: input.isPaid ?? true,
          requiresApproval: input.requiresApproval ?? true,
          requiresAttachment: input.requiresAttachment ?? false,
          canCarryForward: input.canCarryForward ?? false,
          maxCarryForward: input.maxCarryForward ?? 0,
          minDays: input.minDays ?? 1,
          maxDays: input.maxDays || null,
          isActive: input.isActive ?? true,
        },
      });

      return leaveType;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        code: z.string(),
        name: z.string(),
        nameAr: z.string().nullable().optional(),
        nameEn: z.string().nullable().optional(),
        annualBalance: z.number().int().nullable().optional(),
        isPaid: z.boolean().optional(),
        requiresApproval: z.boolean().optional(),
        requiresAttachment: z.boolean().optional(),
        canCarryForward: z.boolean().optional(),
        maxCarryForward: z.number().int().optional(),
        minDays: z.number().int().optional(),
        maxDays: z.number().int().nullable().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrLeaveType.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Leave type not found',
        });
      }

      if (input.code !== existing.code) {
        const codeExists = await ctx.prisma.hrLeaveType.findFirst({
          where: {
            businessId,
            code: input.code,
            id: { not: input.id },
          },
        });

        if (codeExists) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Leave type code already exists',
          });
        }
      }

      const leaveType = await ctx.prisma.hrLeaveType.update({
        where: { id: input.id },
        data: {
          branchId: input.branchId !== undefined ? input.branchId : undefined,
          code: input.code,
          name: input.name,
          nameAr: input.nameAr !== undefined ? input.nameAr : undefined,
          nameEn: input.nameEn !== undefined ? input.nameEn : undefined,
          annualBalance: input.annualBalance !== undefined ? input.annualBalance : undefined,
          isPaid: input.isPaid !== undefined ? input.isPaid : undefined,
          requiresApproval: input.requiresApproval !== undefined ? input.requiresApproval : undefined,
          requiresAttachment: input.requiresAttachment !== undefined ? input.requiresAttachment : undefined,
          canCarryForward: input.canCarryForward !== undefined ? input.canCarryForward : undefined,
          maxCarryForward: input.maxCarryForward !== undefined ? input.maxCarryForward : undefined,
          minDays: input.minDays !== undefined ? input.minDays : undefined,
          maxDays: input.maxDays !== undefined ? input.maxDays : undefined,
          isActive: input.isActive !== undefined ? input.isActive : undefined,
        },
      });

      return leaveType;
    }),

  delete: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrLeaveType.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Leave type not found',
        });
      }

      await ctx.prisma.hrLeaveType.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

// ==================== Leave Requests Router ====================

const leaveRequestsRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        employeeId: z.string().nullable().optional(),
        leaveTypeId: z.string().nullable().optional(),
        status: z.enum(['pending', 'approved', 'rejected', 'cancelled']).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const requests = await ctx.prisma.hrLeaveRequest.findMany({
        where: {
          businessId,
          ...(input.branchId !== undefined && input.branchId !== null && { branchId: input.branchId }),
          ...(input.employeeId !== undefined && input.employeeId !== null && { employeeId: input.employeeId }),
          ...(input.leaveTypeId !== undefined && input.leaveTypeId !== null && { leaveTypeId: input.leaveTypeId }),
          ...(input.status && { status: input.status }),
        },
        include: {
          employee: {
            select: {
              id: true,
              employeeNumber: true,
              firstName: true,
              lastName: true,
              fullNameAr: true,
              fullNameEn: true,
            },
          },
          leaveType: true,
          substitute: {
            select: {
              id: true,
              employeeNumber: true,
              firstName: true,
              lastName: true,
              fullNameAr: true,
              fullNameEn: true,
            },
          },
          approver: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return requests;
    }),

  findOne: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const request = await ctx.prisma.hrLeaveRequest.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          employee: true,
          leaveType: true,
          substitute: true,
          approver: true,
        },
      });

      if (!request) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Leave request not found',
        });
      }

      return request;
    }),

  create: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        employeeId: z.string(),
        leaveTypeId: z.string(),
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
        days: z.coerce.number(),
        reason: z.string().nullable().optional(),
        attachmentPath: z.string().nullable().optional(),
        substituteId: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Generate request number
      const year = new Date().getFullYear();
      const count = await ctx.prisma.hrLeaveRequest.count({
        where: {
          businessId,
          requestNumber: {
            startsWith: `LR-${year}-`,
          },
        },
      });
      const requestNumber = `LR-${year}-${String(count + 1).padStart(4, '0')}`;

      // Validate dates
      if (input.endDate < input.startDate) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'End date must be after start date',
        });
      }

      // Check leave balance
      const currentYear = new Date().getFullYear();
      const balance = await ctx.prisma.hrLeaveBalance.findFirst({
        where: {
          employeeId: input.employeeId,
          leaveTypeId: input.leaveTypeId,
          year: currentYear,
        },
      });

      if (balance && Number(balance.remaining) < input.days) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Insufficient leave balance',
        });
      }

      const request = await ctx.prisma.hrLeaveRequest.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          requestNumber,
          employeeId: input.employeeId,
          leaveTypeId: input.leaveTypeId,
          startDate: input.startDate,
          endDate: input.endDate,
          days: input.days,
          reason: input.reason || null,
          attachmentPath: input.attachmentPath || null,
          substituteId: input.substituteId || null,
          status: 'pending',
        },
        include: {
          employee: true,
          leaveType: true,
          substitute: true,
        },
      });

      // Update pending balance
      if (balance) {
        await ctx.prisma.hrLeaveBalance.update({
          where: { id: balance.id },
          data: {
            pending: Number(balance.pending) + input.days,
            remaining: Number(balance.remaining) - input.days,
          },
        });
      }

      return request;
    }),

  approve: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
        approvedBy: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const request = await ctx.prisma.hrLeaveRequest.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          employee: true,
          leaveType: true,
        },
      });

      if (!request) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Leave request not found',
        });
      }

      if (request.status !== 'pending') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Leave request is not pending',
        });
      }

      // Update request
      const updated = await ctx.prisma.hrLeaveRequest.update({
        where: { id: input.id },
        data: {
          status: 'approved',
          approvedBy: input.approvedBy,
          approvedAt: new Date(),
        },
        include: {
          employee: true,
          leaveType: true,
        },
      });

      // Update leave balance
      const currentYear = new Date().getFullYear();
      const balance = await ctx.prisma.hrLeaveBalance.findFirst({
        where: {
          employeeId: request.employeeId,
          leaveTypeId: request.leaveTypeId,
          year: currentYear,
        },
      });

      if (balance) {
        await ctx.prisma.hrLeaveBalance.update({
          where: { id: balance.id },
          data: {
            taken: Number(balance.taken) + Number(request.days),
            pending: Number(balance.pending) - Number(request.days),
          },
        });
      }

      return updated;
    }),

  reject: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
        rejectionReason: z.string(),
        rejectedBy: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const request = await ctx.prisma.hrLeaveRequest.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!request) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Leave request not found',
        });
      }

      if (request.status !== 'pending') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Leave request is not pending',
        });
      }

      // Update request
      const updated = await ctx.prisma.hrLeaveRequest.update({
        where: { id: input.id },
        data: {
          status: 'rejected',
          rejectionReason: input.rejectionReason,
          approvedBy: input.rejectedBy || ctx.user?.id || null,
          approvedAt: new Date(),
        },
        include: {
          employee: true,
          leaveType: true,
        },
      });

      // Restore leave balance
      const currentYear = new Date().getFullYear();
      const balance = await ctx.prisma.hrLeaveBalance.findFirst({
        where: {
          employeeId: request.employeeId,
          leaveTypeId: request.leaveTypeId,
          year: currentYear,
        },
      });

      if (balance) {
        await ctx.prisma.hrLeaveBalance.update({
          where: { id: balance.id },
          data: {
            pending: Number(balance.pending) - Number(request.days),
            remaining: Number(balance.remaining) + Number(request.days),
          },
        });
      }

      return updated;
    }),

  delete: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrLeaveRequest.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Leave request not found',
        });
      }

      // Restore balance if pending
      if (existing.status === 'pending') {
        const currentYear = new Date().getFullYear();
        const balance = await ctx.prisma.hrLeaveBalance.findFirst({
          where: {
            employeeId: existing.employeeId,
            leaveTypeId: existing.leaveTypeId,
            year: currentYear,
          },
        });

        if (balance) {
          await ctx.prisma.hrLeaveBalance.update({
            where: { id: balance.id },
            data: {
              pending: Number(balance.pending) - Number(existing.days),
              remaining: Number(balance.remaining) + Number(existing.days),
            },
          });
        }
      }

      await ctx.prisma.hrLeaveRequest.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

// ==================== Work Schedules Router ====================

const workSchedulesRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const schedules = await ctx.prisma.hrWorkSchedule.findMany({
        where: {
          businessId,
          ...(input.branchId !== undefined && { branchId: input.branchId }),
          ...(input.isActive !== undefined && { isActive: input.isActive }),
        },
        orderBy: { scheduleCode: 'asc' },
      });

      return schedules;
    }),

  findOne: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const schedule = await ctx.prisma.hrWorkSchedule.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          employeeSchedules: {
            include: {
              employee: {
                select: {
                  id: true,
                  employeeNumber: true,
                  firstName: true,
                  lastName: true,
                  fullNameAr: true,
                  fullNameEn: true,
                },
              },
            },
          },
        },
      });

      if (!schedule) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Work schedule not found',
        });
      }

      return schedule;
    }),

  create: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        scheduleName: z.string(),
        scheduleCode: z.string(),
        description: z.string().nullable().optional(),
        scheduleType: z.enum(['fixed', 'shift', 'flexible', 'ramadan']),
        workStartTime: z.string().nullable().optional(), // Time as string
        workEndTime: z.string().nullable().optional(),
        breakStartTime: z.string().nullable().optional(),
        breakEndTime: z.string().nullable().optional(),
        workingDays: z.string().optional(),
        lateGraceMinutes: z.number().int().optional(),
        earlyLeaveGraceMinutes: z.number().int().optional(),
        overtimeThresholdMinutes: z.number().int().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrWorkSchedule.findFirst({
        where: {
          businessId,
          scheduleCode: input.scheduleCode,
        },
      });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Schedule code already exists',
        });
      }

      // Convert time strings to Date objects
      const workStartTime = input.workStartTime ? new Date(`1970-01-01T${input.workStartTime}`) : null;
      const workEndTime = input.workEndTime ? new Date(`1970-01-01T${input.workEndTime}`) : null;
      const breakStartTime = input.breakStartTime ? new Date(`1970-01-01T${input.breakStartTime}`) : null;
      const breakEndTime = input.breakEndTime ? new Date(`1970-01-01T${input.breakEndTime}`) : null;

      const schedule = await ctx.prisma.hrWorkSchedule.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          scheduleName: input.scheduleName,
          scheduleCode: input.scheduleCode,
          description: input.description || null,
          scheduleType: input.scheduleType,
          workStartTime: workStartTime,
          workEndTime: workEndTime,
          breakStartTime: breakStartTime,
          breakEndTime: breakEndTime,
          workingDays: input.workingDays || '0,1,2,3,4',
          lateGraceMinutes: input.lateGraceMinutes ?? 15,
          earlyLeaveGraceMinutes: input.earlyLeaveGraceMinutes ?? 15,
          overtimeThresholdMinutes: input.overtimeThresholdMinutes ?? 30,
          isActive: input.isActive ?? true,
        },
      });

      return schedule;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        scheduleName: z.string().optional(),
        scheduleCode: z.string().optional(),
        description: z.string().nullable().optional(),
        scheduleType: z.enum(['fixed', 'shift', 'flexible', 'ramadan']).optional(),
        workStartTime: z.string().nullable().optional(),
        workEndTime: z.string().nullable().optional(),
        breakStartTime: z.string().nullable().optional(),
        breakEndTime: z.string().nullable().optional(),
        workingDays: z.string().optional(),
        lateGraceMinutes: z.number().int().optional(),
        earlyLeaveGraceMinutes: z.number().int().optional(),
        overtimeThresholdMinutes: z.number().int().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrWorkSchedule.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Work schedule not found',
        });
      }

      if (input.scheduleCode && input.scheduleCode !== existing.scheduleCode) {
        const codeExists = await ctx.prisma.hrWorkSchedule.findFirst({
          where: {
            businessId,
            scheduleCode: input.scheduleCode,
            id: { not: input.id },
          },
        });

        if (codeExists) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Schedule code already exists',
          });
        }
      }

      // Convert time strings to Date objects
      const workStartTime = input.workStartTime !== undefined 
        ? (input.workStartTime ? new Date(`1970-01-01T${input.workStartTime}`) : null)
        : undefined;
      const workEndTime = input.workEndTime !== undefined
        ? (input.workEndTime ? new Date(`1970-01-01T${input.workEndTime}`) : null)
        : undefined;
      const breakStartTime = input.breakStartTime !== undefined
        ? (input.breakStartTime ? new Date(`1970-01-01T${input.breakStartTime}`) : null)
        : undefined;
      const breakEndTime = input.breakEndTime !== undefined
        ? (input.breakEndTime ? new Date(`1970-01-01T${input.breakEndTime}`) : null)
        : undefined;

      const schedule = await ctx.prisma.hrWorkSchedule.update({
        where: { id: input.id },
        data: {
          branchId: input.branchId !== undefined ? input.branchId : undefined,
          scheduleName: input.scheduleName !== undefined ? input.scheduleName : undefined,
          scheduleCode: input.scheduleCode !== undefined ? input.scheduleCode : undefined,
          description: input.description !== undefined ? input.description : undefined,
          scheduleType: input.scheduleType !== undefined ? input.scheduleType : undefined,
          workStartTime: workStartTime !== undefined ? workStartTime : undefined,
          workEndTime: workEndTime !== undefined ? workEndTime : undefined,
          breakStartTime: breakStartTime !== undefined ? breakStartTime : undefined,
          breakEndTime: breakEndTime !== undefined ? breakEndTime : undefined,
          workingDays: input.workingDays !== undefined ? input.workingDays : undefined,
          lateGraceMinutes: input.lateGraceMinutes !== undefined ? input.lateGraceMinutes : undefined,
          earlyLeaveGraceMinutes: input.earlyLeaveGraceMinutes !== undefined ? input.earlyLeaveGraceMinutes : undefined,
          overtimeThresholdMinutes: input.overtimeThresholdMinutes !== undefined ? input.overtimeThresholdMinutes : undefined,
          isActive: input.isActive !== undefined ? input.isActive : undefined,
        },
      });

      return schedule;
    }),

  delete: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrWorkSchedule.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Work schedule not found',
        });
      }

      await ctx.prisma.hrWorkSchedule.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

// ==================== Payroll Runs Router ====================

const payrollRunsRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        periodYear: z.number().int().optional(),
        periodMonth: z.number().int().optional(),
        status: z.enum(['draft', 'calculated', 'approved', 'paid', 'cancelled']).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const payrolls = await ctx.prisma.hrPayrollRun.findMany({
        where: {
          businessId,
          ...(input.branchId !== undefined && { branchId: input.branchId }),
          ...(input.periodYear !== undefined && { periodYear: input.periodYear }),
          ...(input.periodMonth !== undefined && { periodMonth: input.periodMonth }),
          ...(input.status && { status: input.status }),
        },
        include: {
          calculator: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          approver: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          payrollDetails: {
            include: {
              employee: {
                select: {
                  id: true,
                  employeeNumber: true,
                  firstName: true,
                  lastName: true,
                  fullNameAr: true,
                  fullNameEn: true,
                },
              },
            },
          },
        },
        orderBy: [
          { periodYear: 'desc' },
          { periodMonth: 'desc' },
        ],
      });

      return payrolls;
    }),

  findOne: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const payroll = await ctx.prisma.hrPayrollRun.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          calculator: true,
          approver: true,
          payrollDetails: {
            include: {
              employee: true,
            },
          },
        },
      });

      if (!payroll) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Payroll run not found',
        });
      }

      return payroll;
    }),

  create: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        periodYear: z.number().int(),
        periodMonth: z.number().int(),
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
        paymentDate: z.coerce.date().nullable().optional(),
        notes: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Check if payroll already exists for this period
      const existing = await ctx.prisma.hrPayrollRun.findFirst({
        where: {
          businessId,
          periodYear: input.periodYear,
          periodMonth: input.periodMonth,
        },
      });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Payroll already exists for this period',
        });
      }

      // Generate payroll number
      const payrollNumber = `PR-${input.periodYear}-${String(input.periodMonth).padStart(2, '0')}`;

      const payroll = await ctx.prisma.hrPayrollRun.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          payrollNumber,
          periodYear: input.periodYear,
          periodMonth: input.periodMonth,
          startDate: input.startDate,
          endDate: input.endDate,
          paymentDate: input.paymentDate || null,
          status: 'draft',
          notes: input.notes || null,
        },
      });

      return payroll;
    }),

  calculate: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
        calculatedBy: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const payroll = await ctx.prisma.hrPayrollRun.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!payroll) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Payroll run not found',
        });
      }

      if (payroll.status !== 'draft') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Payroll is not in draft status',
        });
      }

      // Get all active employees
      const employees = await ctx.prisma.hrEmployee.findMany({
        where: {
          businessId,
          status: 'active',
        },
        include: {
          employmentDetail: {
            include: {
              department: true,
              position: true,
            },
          },
          salaryDetails: {
            where: {
              effectiveFrom: { lte: payroll.endDate },
              OR: [
                { effectiveTo: null },
                { effectiveTo: { gte: payroll.startDate } },
              ],
            },
            orderBy: { effectiveFrom: 'desc' },
            take: 1,
          },
        },
      });

      let totalGross = 0;
      let totalDeductions = 0;
      let totalNet = 0;

      // Calculate payroll for each employee
      for (const employee of employees) {
        if (!employee.employmentDetail || !employee.salaryDetails[0]) continue;

        const salaryDetail = employee.salaryDetails[0];
        const basicSalary = Number(salaryDetail.basicSalary);
        const housingAllowance = Number(salaryDetail.housingAllowance);
        const transportAllowance = Number(salaryDetail.transportAllowance);
        const foodAllowance = Number(salaryDetail.foodAllowance);
        const otherAllowances = Number(salaryDetail.otherAllowances);
        const grossSalary = Number(salaryDetail.grossSalary);

        // Get attendance for the period
        const attendance = await ctx.prisma.hrDailyAttendance.findMany({
          where: {
            employeeId: employee.id,
            attendanceDate: {
              gte: payroll.startDate,
              lte: payroll.endDate,
            },
          },
        });

        const workingDays = attendance.filter(a => a.status === 'present' || a.status === 'late').length;
        const absentDays = attendance.filter(a => a.status === 'absent').length;
        const actualDays = workingDays;

        // Calculate daily salary
        const dailySalary = grossSalary / 30; // Assuming 30 days per month
        const basicSalaryForPeriod = (dailySalary * actualDays);

        // Calculate deductions
        const absenceDeduction = absentDays * dailySalary;
        const socialInsurance = Number(salaryDetail.socialInsurance);
        const taxDeduction = Number(salaryDetail.taxDeduction);

        // Calculate overtime (simplified)
        const totalOvertimeHours = attendance.reduce((sum, a) => sum + (a.overtimeMinutes || 0), 0) / 60;
        const hourlyRate = grossSalary / (30 * 8); // Assuming 8 hours per day
        const overtimeAmount = totalOvertimeHours * hourlyRate * 1.5; // 1.5x for overtime

        // Calculate totals
        const totalEarnings = basicSalaryForPeriod + housingAllowance + transportAllowance + foodAllowance + otherAllowances + overtimeAmount;
        const totalDeductionsForEmployee = absenceDeduction + socialInsurance + taxDeduction;
        const netSalary = totalEarnings - totalDeductionsForEmployee;

        totalGross += totalEarnings;
        totalDeductions += totalDeductionsForEmployee;
        totalNet += netSalary;

        // Create payroll detail
        await ctx.prisma.hrPayrollDetail.create({
          data: {
            payrollId: payroll.id,
            employeeId: employee.id,
            workingDays,
            actualDays,
            absentDays,
            basicSalary: basicSalaryForPeriod,
            housingAllowance,
            transportAllowance,
            foodAllowance,
            otherAllowances,
            overtimeHours: totalOvertimeHours,
            overtimeAmount,
            totalEarnings,
            absenceDeduction,
            socialInsurance,
            taxDeduction,
            totalDeductions: totalDeductionsForEmployee,
            netSalary,
            status: 'pending',
          },
        });
      }

      // Update payroll run
      const updated = await ctx.prisma.hrPayrollRun.update({
        where: { id: input.id },
        data: {
          status: 'calculated',
          totalEmployees: employees.length,
          totalGross,
          totalDeductions,
          totalNet,
          calculatedBy: input.calculatedBy,
          calculatedAt: new Date(),
        },
        include: {
          payrollDetails: {
            include: {
              employee: true,
            },
          },
        },
      });

      return updated;
    }),

  approve: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
        approvedBy: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const payroll = await ctx.prisma.hrPayrollRun.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!payroll) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Payroll run not found',
        });
      }

      if (payroll.status !== 'calculated') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Payroll must be calculated before approval',
        });
      }

      const updated = await ctx.prisma.hrPayrollRun.update({
        where: { id: input.id },
        data: {
          status: 'approved',
          approvedBy: input.approvedBy,
          approvedAt: new Date(),
        },
      });

      // Create accounting entry for payroll
      try {
        const salaryExpenseAccount = await findAccount(ctx.prisma, businessId, '510'); // مصروفات الرواتب
        const allowancesExpenseAccount = await findAccount(ctx.prisma, businessId, '511'); // مصروفات البدلات
        const employeePayablesAccount = await findAccount(ctx.prisma, businessId, '210'); // مستحقات الموظفين
        const socialInsuranceAccount = await findAccount(ctx.prisma, businessId, '211'); // التأمينات الاجتماعية

        await createJournalEntry(ctx.prisma, {
          businessId,
          branchId: payroll.branchId || undefined,
          entryDate: payroll.endDate,
          description: `مسير رواتب - ${payroll.payrollNumber}`,
          referenceType: 'payroll',
          referenceId: payroll.id,
          sourceSystem: 'hr',
          createdBy: input.approvedBy,
          lines: [
            {
              accountId: salaryExpenseAccount.id,
              debit: Number(payroll.totalGross) * 0.7, // 70% basic salary
              credit: 0,
              description: 'مصروفات الرواتب',
            },
            {
              accountId: allowancesExpenseAccount.id,
              debit: Number(payroll.totalGross) * 0.3, // 30% allowances
              credit: 0,
              description: 'مصروفات البدلات',
            },
            {
              accountId: employeePayablesAccount.id,
              debit: 0,
              credit: Number(payroll.totalNet),
              description: 'مستحقات الموظفين',
            },
            {
              accountId: socialInsuranceAccount.id,
              debit: 0,
              credit: Number(payroll.totalDeductions),
              description: 'التأمينات الاجتماعية',
            },
          ],
        });
      } catch (error) {
        // Log error but don't fail the approval
        console.error('Failed to create accounting entry:', error);
      }

      return updated;
    }),

  pay: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const payroll = await ctx.prisma.hrPayrollRun.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!payroll) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Payroll run not found',
        });
      }

      if (payroll.status !== 'approved') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Payroll must be approved before payment',
        });
      }

      // Update payroll details status
      await ctx.prisma.hrPayrollDetail.updateMany({
        where: { payrollId: payroll.id },
        data: { status: 'paid' },
      });

      const updated = await ctx.prisma.hrPayrollRun.update({
        where: { id: input.id },
        data: {
          status: 'paid',
          paidAt: new Date(),
        },
      });

      // Create accounting entry for payroll payment
      try {
        const employeePayablesAccount = await findAccount(ctx.prisma, businessId, '210'); // مستحقات الموظفين
        // Default to cash account (101) - can be extended to support payment method
        const paymentAccount = await findAccount(ctx.prisma, businessId, '101'); // النقدية

        await createJournalEntry(ctx.prisma, {
          businessId,
          branchId: payroll.branchId || undefined,
          entryDate: new Date(),
          description: `صرف رواتب - ${payroll.payrollNumber}`,
          referenceType: 'payroll_payment',
          referenceId: payroll.id,
          sourceSystem: 'hr',
          createdBy: ctx.user?.id || '',
          lines: [
            {
              accountId: employeePayablesAccount.id,
              debit: Number(payroll.totalNet), // تقليل مستحقات الموظفين
              credit: 0,
              description: `صرف مستحقات الموظفين - ${payroll.payrollNumber}`,
            },
            {
              accountId: paymentAccount.id,
              debit: 0,
              credit: Number(payroll.totalNet), // صرف من النقدية
              description: `صرف رواتب - ${payroll.payrollNumber}`,
            },
          ],
        });
      } catch (error) {
        // Log error but don't fail the payment
        console.error('Failed to create accounting entry for payroll payment:', error);
      }

      return updated;
    }),

  delete: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrPayrollRun.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Payroll run not found',
        });
      }

      if (existing.status === 'paid') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cannot delete paid payroll',
        });
      }

      // Delete payroll details first
      await ctx.prisma.hrPayrollDetail.deleteMany({
        where: { payrollId: input.id },
      });

      await ctx.prisma.hrPayrollRun.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

// ==================== Employee Loans Router ====================

const employeeLoansRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        employeeId: z.string().nullable().optional(),
        status: z.enum(['pending', 'approved', 'active', 'completed', 'cancelled']).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const loans = await ctx.prisma.hrEmployeeLoan.findMany({
        where: {
          businessId,
          ...(input.branchId !== undefined && input.branchId !== null && { branchId: input.branchId }),
          ...(input.employeeId !== undefined && input.employeeId !== null && { employeeId: input.employeeId }),
          ...(input.status && { status: input.status }),
        },
        include: {
          employee: {
            select: {
              id: true,
              employeeNumber: true,
              firstName: true,
              lastName: true,
              fullNameAr: true,
              fullNameEn: true,
            },
          },
          approver: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return loans;
    }),

  findOne: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const loan = await ctx.prisma.hrEmployeeLoan.findFirst({
        where: {
          id: input.id,
          businessId,
        },
        include: {
          employee: true,
          approver: true,
        },
      });

      if (!loan) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Employee loan not found',
        });
      }

      return loan;
    }),

  create: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        branchId: z.string().nullable().optional(),
        employeeId: z.string(),
        loanType: z.enum(['advance', 'loan', 'emergency']),
        amount: z.coerce.number(),
        interestRate: z.coerce.number().optional(),
        installmentAmount: z.coerce.number(),
        numberOfInstallments: z.number().int(),
        startDate: z.coerce.date(),
        endDate: z.coerce.date().nullable().optional(),
        notes: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Generate loan number
      const year = new Date().getFullYear();
      const count = await ctx.prisma.hrEmployeeLoan.count({
        where: {
          businessId,
          loanNumber: {
            startsWith: `LN-${year}-`,
          },
        },
      });
      const loanNumber = `LN-${year}-${String(count + 1).padStart(4, '0')}`;

      const interestRate = input.interestRate || 0;
      const totalAmount = input.amount * (1 + interestRate / 100);
      const remainingAmount = totalAmount;

      const loan = await ctx.prisma.hrEmployeeLoan.create({
        data: {
          businessId,
          branchId: input.branchId || null,
          loanNumber,
          employeeId: input.employeeId,
          loanType: input.loanType,
          amount: input.amount,
          interestRate,
          totalAmount,
          installmentAmount: input.installmentAmount,
          numberOfInstallments: input.numberOfInstallments,
          paidAmount: 0,
          remainingAmount,
          startDate: input.startDate,
          endDate: input.endDate || null,
          status: 'pending',
          notes: input.notes || null,
        },
        include: {
          employee: true,
        },
      });

      return loan;
    }),

  approve: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
        approvedBy: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const loan = await ctx.prisma.hrEmployeeLoan.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!loan) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Employee loan not found',
        });
      }

      if (loan.status !== 'pending') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Loan is not pending',
        });
      }

      const updated = await ctx.prisma.hrEmployeeLoan.update({
        where: { id: input.id },
        data: {
          status: 'approved',
          approvedBy: input.approvedBy,
          approvedAt: new Date(),
        },
        include: {
          employee: true,
        },
      });

      // Create accounting entry
      try {
        const employeeLoansAccount = await findAccount(ctx.prisma, businessId, '114'); // سلف الموظفين
        const cashAccount = await findAccount(ctx.prisma, businessId, '101'); // النقدية

        await createJournalEntry(ctx.prisma, {
          businessId,
          branchId: loan.branchId || undefined,
          entryDate: new Date(),
          description: `صرف سلفة - ${loan.loanNumber}`,
          referenceType: 'employee_loan',
          referenceId: loan.id,
          sourceSystem: 'hr',
          createdBy: input.approvedBy,
          lines: [
            {
              accountId: employeeLoansAccount.id,
              debit: Number(loan.amount),
              credit: 0,
              description: `سلفة موظف - ${loan.employeeId}`,
            },
            {
              accountId: cashAccount.id,
              debit: 0,
              credit: Number(loan.amount),
              description: `صرف سلفة - ${loan.loanNumber}`,
            },
          ],
        });
      } catch (error) {
        console.error('Failed to create accounting entry:', error);
      }

      return updated;
    }),

  delete: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrEmployeeLoan.findFirst({
        where: {
          id: input.id,
          businessId,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Employee loan not found',
        });
      }

      if (existing.status === 'active' || existing.status === 'completed') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cannot delete active or completed loan',
        });
      }

      await ctx.prisma.hrEmployeeLoan.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

// ==================== Daily Attendance Router ====================

const dailyAttendanceRouter = router({
  findAll: publicProcedure
    .input(
      z.object({
        businessId: z.string().optional(),
        employeeId: z.string().nullable().optional(),
        startDate: z.coerce.date().optional(),
        endDate: z.coerce.date().optional(),
        status: z.enum(['present', 'absent', 'late', 'early_leave', 'half_day', 'leave', 'holiday', 'weekend', 'business_trip']).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Build where clause - ALWAYS include businessId for scope isolation through employee relation
      const where: any = {
        employee: {
          businessId, // Filter through employee relation
        },
      };

      if (input.employeeId) {
        // Verify employee belongs to business
        const employee = await ctx.prisma.hrEmployee.findFirst({
          where: {
            id: input.employeeId,
            businessId,
          },
        });

        if (!employee) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Employee not found',
          });
        }

        where.employeeId = input.employeeId;
      }

      if (input.startDate && input.endDate) {
        where.attendanceDate = {
          gte: input.startDate,
          lte: input.endDate,
        };
      }

      if (input.status) {
        where.status = input.status;
      }

      const attendance = await ctx.prisma.hrDailyAttendance.findMany({
        where,
        include: {
          employee: {
            select: {
              id: true,
              employeeNumber: true,
              firstName: true,
              lastName: true,
              fullNameAr: true,
              fullNameEn: true,
            },
          },
          schedule: true,
        },
        orderBy: { attendanceDate: 'desc' },
      });

      return attendance;
    }),

  findOne: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const attendance = await ctx.prisma.hrDailyAttendance.findFirst({
        where: { 
          id: input.id,
          employee: {
            businessId, // Verify through employee relation
          },
        },
        include: {
          employee: true,
          schedule: true,
        },
      });

      if (!attendance) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Attendance record not found',
        });
      }

      return attendance;
    }),

  create: publicProcedure
    .input(
      z.object({
        employeeId: z.string(),
        attendanceDate: z.coerce.date(),
        firstPunchIn: z.coerce.date().nullable().optional(),
        lastPunchOut: z.coerce.date().nullable().optional(),
        scheduleId: z.string().nullable().optional(),
        status: z.enum(['present', 'absent', 'late', 'early_leave', 'half_day', 'leave', 'holiday', 'weekend', 'business_trip']).optional(),
        notes: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      // Verify employee exists and belongs to business
      const employee = await ctx.prisma.hrEmployee.findFirst({
        where: { 
          id: input.employeeId,
          businessId,
        },
        include: {
          schedules: {
            where: { isCurrent: true },
            take: 1,
          },
        },
      });

      if (!employee) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Employee not found',
        });
      }

      // Get schedule - verify it belongs to business
      let schedule = null;
      if (input.scheduleId) {
        schedule = await ctx.prisma.hrWorkSchedule.findFirst({ 
          where: { 
            id: input.scheduleId,
            businessId,
          } 
        });
      } else if (employee.schedules && employee.schedules.length > 0) {
        schedule = await ctx.prisma.hrWorkSchedule.findFirst({ 
          where: { 
            id: employee.schedules[0].scheduleId,
            businessId,
          } 
        });
      }

      let actualWorkMinutes = 0;
      let expectedWorkMinutes = 0;
      let lateMinutes = 0;
      let earlyLeaveMinutes = 0;
      let overtimeMinutes = 0;

      if (input.firstPunchIn && input.lastPunchOut && schedule) {
        // Calculate work minutes
        const diff = input.lastPunchOut.getTime() - input.firstPunchIn.getTime();
        actualWorkMinutes = Math.floor(diff / 60000);

        // Calculate expected work minutes
        if (schedule.workStartTime && schedule.workEndTime) {
          const start = new Date(schedule.workStartTime);
          const end = new Date(schedule.workEndTime);
          const expectedDiff = end.getTime() - start.getTime();
          expectedWorkMinutes = Math.floor(expectedDiff / 60000);

          // Subtract break time if exists
          if (schedule.breakStartTime && schedule.breakEndTime) {
            const breakStart = new Date(schedule.breakStartTime);
            const breakEnd = new Date(schedule.breakEndTime);
            const breakDiff = breakEnd.getTime() - breakStart.getTime();
            expectedWorkMinutes -= Math.floor(breakDiff / 60000);
          }

          // Calculate late minutes
          const punchInTime = new Date(input.firstPunchIn);
          const expectedStart = new Date(schedule.workStartTime);
          if (punchInTime > expectedStart) {
            const lateDiff = punchInTime.getTime() - expectedStart.getTime();
            lateMinutes = Math.max(0, Math.floor(lateDiff / 60000) - (schedule.lateGraceMinutes || 0));
          }

          // Calculate early leave minutes
          const punchOutTime = new Date(input.lastPunchOut);
          const expectedEnd = new Date(schedule.workEndTime);
          if (punchOutTime < expectedEnd) {
            const earlyDiff = expectedEnd.getTime() - punchOutTime.getTime();
            earlyLeaveMinutes = Math.max(0, Math.floor(earlyDiff / 60000) - (schedule.earlyLeaveGraceMinutes || 0));
          }

          // Calculate overtime
          if (punchOutTime > expectedEnd) {
            const overtimeDiff = punchOutTime.getTime() - expectedEnd.getTime();
            overtimeMinutes = Math.max(0, Math.floor(overtimeDiff / 60000) - (schedule.overtimeThresholdMinutes || 0));
          }
        }
      }

      const status = input.status || (input.firstPunchIn ? 'present' : 'absent');

      // Note: businessId is inherited from employee, so we don't need to set it here
      // but we've already verified employee belongs to business above
      const attendance = await ctx.prisma.hrDailyAttendance.upsert({
        where: {
          employeeId_attendanceDate: {
            employeeId: input.employeeId,
            attendanceDate: input.attendanceDate,
          },
        },
        create: {
          employeeId: input.employeeId,
          attendanceDate: input.attendanceDate,
          firstPunchIn: input.firstPunchIn || null,
          lastPunchOut: input.lastPunchOut || null,
          scheduleId: schedule?.id || null,
          expectedStart: schedule?.workStartTime || null,
          expectedEnd: schedule?.workEndTime || null,
          actualWorkMinutes,
          expectedWorkMinutes,
          lateMinutes,
          earlyLeaveMinutes,
          overtimeMinutes,
          status,
          notes: input.notes || null,
        },
        update: {
          firstPunchIn: input.firstPunchIn !== undefined ? input.firstPunchIn : undefined,
          lastPunchOut: input.lastPunchOut !== undefined ? input.lastPunchOut : undefined,
          scheduleId: input.scheduleId !== undefined ? input.scheduleId : undefined,
          actualWorkMinutes: actualWorkMinutes || undefined,
          expectedWorkMinutes: expectedWorkMinutes || undefined,
          lateMinutes: lateMinutes || undefined,
          earlyLeaveMinutes: earlyLeaveMinutes || undefined,
          overtimeMinutes: overtimeMinutes || undefined,
          status: input.status !== undefined ? input.status : undefined,
          notes: input.notes !== undefined ? input.notes : undefined,
        },
        include: {
          employee: true,
          schedule: true,
        },
      });

      return attendance;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
        firstPunchIn: z.coerce.date().nullable().optional(),
        lastPunchOut: z.coerce.date().nullable().optional(),
        status: z.enum(['present', 'absent', 'late', 'early_leave', 'half_day', 'leave', 'holiday', 'weekend', 'business_trip']).optional(),
        notes: z.string().nullable().optional(),
        isManuallyAdjusted: z.boolean().optional(),
        adjustedBy: z.string().optional(),
        adjustmentReason: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrDailyAttendance.findFirst({
        where: { id: input.id },
        include: {
          employee: {
            select: {
              id: true,
              businessId: true,
            },
          },
          schedule: true,
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Attendance record not found',
        });
      }

      // Verify attendance belongs to business through employee
      if (existing.employee.businessId !== businessId) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Attendance record does not belong to your business',
        });
      }

      // Recalculate if times changed
      let actualWorkMinutes = existing.actualWorkMinutes;
      let lateMinutes = existing.lateMinutes;
      let earlyLeaveMinutes = existing.earlyLeaveMinutes;
      let overtimeMinutes = existing.overtimeMinutes;

      const firstPunchIn = input.firstPunchIn !== undefined ? input.firstPunchIn : existing.firstPunchIn;
      const lastPunchOut = input.lastPunchOut !== undefined ? input.lastPunchOut : existing.lastPunchOut;
      const schedule = existing.schedule;

      if (firstPunchIn && lastPunchOut && schedule) {
        const diff = lastPunchOut.getTime() - firstPunchIn.getTime();
        actualWorkMinutes = Math.floor(diff / 60000);

        if (schedule.workStartTime && schedule.workEndTime) {
          const punchInTime = new Date(firstPunchIn);
          const expectedStart = new Date(schedule.workStartTime);
          if (punchInTime > expectedStart) {
            const lateDiff = punchInTime.getTime() - expectedStart.getTime();
            lateMinutes = Math.max(0, Math.floor(lateDiff / 60000) - (schedule.lateGraceMinutes || 0));
          }

          const punchOutTime = new Date(lastPunchOut);
          const expectedEnd = new Date(schedule.workEndTime);
          if (punchOutTime < expectedEnd) {
            const earlyDiff = expectedEnd.getTime() - punchOutTime.getTime();
            earlyLeaveMinutes = Math.max(0, Math.floor(earlyDiff / 60000) - (schedule.earlyLeaveGraceMinutes || 0));
          }

          if (punchOutTime > expectedEnd) {
            const overtimeDiff = punchOutTime.getTime() - expectedEnd.getTime();
            overtimeMinutes = Math.max(0, Math.floor(overtimeDiff / 60000) - (schedule.overtimeThresholdMinutes || 0));
          }
        }
      }

      const updated = await ctx.prisma.hrDailyAttendance.update({
        where: { id: input.id },
        data: {
          firstPunchIn: input.firstPunchIn !== undefined ? input.firstPunchIn : undefined,
          lastPunchOut: input.lastPunchOut !== undefined ? input.lastPunchOut : undefined,
          actualWorkMinutes,
          lateMinutes,
          earlyLeaveMinutes,
          overtimeMinutes,
          status: input.status !== undefined ? input.status : undefined,
          notes: input.notes !== undefined ? input.notes : undefined,
          isManuallyAdjusted: input.isManuallyAdjusted !== undefined ? input.isManuallyAdjusted : undefined,
          adjustedBy: input.adjustedBy !== undefined ? input.adjustedBy : undefined,
          adjustedAt: input.isManuallyAdjusted ? new Date() : undefined,
          adjustmentReason: input.adjustmentReason !== undefined ? input.adjustmentReason : undefined,
        },
        include: {
          employee: true,
          schedule: true,
        },
      });

      return updated;
    }),

  delete: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const businessId = await getBusinessId(ctx.prisma, ctx.user?.id);
      
      const existing = await ctx.prisma.hrDailyAttendance.findFirst({
        where: { id: input.id },
        include: {
          employee: {
            select: {
              id: true,
              businessId: true,
            },
          },
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Attendance record not found',
        });
      }

      // Verify attendance belongs to business through employee
      if (existing.employee.businessId !== businessId) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Attendance record does not belong to your business',
        });
      }

      await ctx.prisma.hrDailyAttendance.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

// ==================== Main HR Router ====================

export const hrRouter = router({
  departments: departmentsRouter,
  positions: positionsRouter,
  employees: employeesRouter,
  salaryGrades: salaryGradesRouter,
  leaveTypes: leaveTypesRouter,
  leaveRequests: leaveRequestsRouter,
  workSchedules: workSchedulesRouter,
  payrollRuns: payrollRunsRouter,
  employeeLoans: employeeLoansRouter,
  dailyAttendance: dailyAttendanceRouter,
});


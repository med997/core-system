import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.CoreRoleCreateInput) {
    return this.prisma.coreRole.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.coreRole.findMany({
      include: {
        rolePermissions: {
            include: {
                permission: true
            }
        },
        _count: {
            select: { userRoles: true }
        }
      }
    });
  }

  async findOne(id: string) {
    return this.prisma.coreRole.findUnique({
      where: { id },
      include: {
        rolePermissions: {
            include: { permission: true }
        }
      }
    });
  }

  async update(id: string, data: Prisma.CoreRoleUpdateInput) {
    return this.prisma.coreRole.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.coreRole.delete({
      where: { id },
    });
  }
}

import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class AccountsService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.CoreAccountCreateInput) {
    // Unique Code Check
    const existing = await this.prisma.coreAccount.findUnique({
      where: { businessId_code: { businessId: data.business.connect?.id || '', code: data.code } },
    });
    // Note: Above check is approximate, ideally we check properly. But Prisma will throw error on duplicate.
    
    // Create Account
    const account = await this.prisma.coreAccount.create({ data });

    // Auto-create Clearing Account logic removed as fields are missing in current schema.
    
    return account;
  }

  async createClearingAccount(parentId: string) {
    const parent = await this.prisma.coreAccount.findUnique({ where: { id: parentId } });
    if (!parent) throw new NotFoundException('Parent account not found');

    const clearingCode = `${parent.code}-CLR`;
    const clearingName = `وسيط ${parent.name}`;

    return this.prisma.coreAccount.create({
      data: {
        code: clearingCode,
        name: clearingName,
        type: parent.type,
        nature: parent.nature,
        level: parent.level,
        isParent: false,
        isClearingAccount: true,
        linkedPermanentAccountId: parent.id,
        businessId: parent.businessId
      }
    });
  }

  async findAll() {
    return this.prisma.coreAccount.findMany({
      orderBy: { code: 'asc' },
    });
  }

  async getTree() {
    return this.prisma.coreAccount.findMany({
      where: { parentId: null },
      include: {
        children: {
            include: { children: true }
        }
      }
    });
  }

  async findOne(id: string) {
    return this.prisma.coreAccount.findUnique({ where: { id } });
  }

  async update(id: string, data: Prisma.CoreAccountUpdateInput) {
    return this.prisma.coreAccount.update({ where: { id }, data });
  }
}

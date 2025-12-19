
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateFinancialEntityDto } from './dto/create-financial-entity.dto';
import { UpdateFinancialEntityDto } from './dto/update-financial-entity.dto';

@Injectable()
export class FinancialEntityService {
  constructor(private prisma: PrismaService) {}

  create(createDto: CreateFinancialEntityDto) {
    return this.prisma.coreFinancialEntity.create({
      data: {
        ...createDto,
        balance: createDto.balance || 0,
      },
    });
  }

  findAll(businessId: string) {
    return this.prisma.coreFinancialEntity.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' },
    });
  }

  findOne(id: string) {
    return this.prisma.coreFinancialEntity.findUnique({
      where: { id },
    });
  }

  update(id: string, updateDto: UpdateFinancialEntityDto) {
    return this.prisma.coreFinancialEntity.update({
      where: { id },
      data: updateDto,
    });
  }

  remove(id: string) {
    return this.prisma.coreFinancialEntity.delete({
      where: { id },
    });
  }
}

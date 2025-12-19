import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma, CoreSetting } from '@prisma/client';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.CoreSettingCreateInput) {
    return this.prisma.coreSetting.create({
      data,
    });
  }

  async findAll(category?: string) {
    const where: Prisma.CoreSettingWhereInput = {};
    if (category) {
      where.category = category;
    }
    return this.prisma.coreSetting.findMany({
      where,
    });
  }

  async findOne(key: string, businessId?: string, stationId?: string) {
    // Find absolute match if context provided, or first match
    if (businessId || stationId) {
        return this.prisma.coreSetting.findUnique({
            where: {
                businessId_stationId_key: {
                    businessId: businessId || null,
                    stationId: stationId || null,
                    key
                }
            }
        });
    }
    return this.prisma.coreSetting.findFirst({
      where: { key },
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async getValue(key: string, defaultValue: any = null): Promise<any> {
    const setting = await this.prisma.coreSetting.findFirst({
      where: { key },
      orderBy: { createdAt: 'desc' } // Simple heuristic if multiple
    });
    return setting ? setting.value : defaultValue;
  }

  async update(key: string, data: Prisma.CoreSettingUpdateInput, businessId: string | null = null, stationId: string | null = null) {
    // Update specific setting
    return this.prisma.coreSetting.update({
        where: {
            businessId_stationId_key: {
                businessId: businessId,
                stationId: stationId,
                key
            }
        },
      data,
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async upsert(key: string, value: any, category: string = 'general', businessId: string | null = null, stationId: string | null = null) {
    return this.prisma.coreSetting.upsert({
      where: {
        businessId_stationId_key: {
            businessId: businessId,
            stationId: stationId,
            key
        }
      },
      update: { value, category },
      create: { 
          key, 
          value, 
          category,
          businessId,
          stationId
      },
    });
  }

  async remove(key: string, businessId: string | null = null, stationId: string | null = null) {
    return this.prisma.coreSetting.delete({
        where: {
            businessId_stationId_key: {
                businessId: businessId,
                stationId: stationId,
                key
            }
      },
    });
  }
}

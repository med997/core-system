import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class OrganizationsService {
  constructor(private prisma: PrismaService) {}

  // --- Business Logic ---

  async findMyBusiness() {
    return this.prisma.coreBusiness.findFirst({
        orderBy: { createdAt: 'asc' },
        include: { stations: true }
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async createMyBusiness(data: any) {
     return this.prisma.coreBusiness.create({
         data: {
            name: data.name,
            email: data.email,
            phone: data.phone,
            address: data.address,
            // taxNumber: data.taxNumber
         }
     });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async updateMyBusiness(data: any) {
      const business = await this.findMyBusiness();
      if (!business) {
          throw new NotFoundException('Business profile not found');
      }
      
      return this.prisma.coreBusiness.update({
          where: { id: business.id },
          data: {
              name: data.name,
              email: data.email,
              phone: data.phone,
              address: data.address,
              taxNumber: data.taxNumber
          }
      });
  }

  // --- Station Logic ---

  async getStations() {
    // Assuming single business context for now, or fetch all
    return this.prisma.coreStation.findMany({
        orderBy: { name: 'asc' }
    });
  }

  async getStation(id: string) {
      return this.prisma.coreStation.findUnique({ where: { id } });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async createStation(data: any) {
      // Need businessId. If not provided, fetch default.
      let businessId = data.businessId;
      if (!businessId) {
          const biz = await this.findMyBusiness();
          if (biz) businessId = biz.id;
          else throw new NotFoundException('No business found to attach station to');
      }

      return this.prisma.coreStation.create({
          data: {
              name: data.name,
              type: data.type,
              location: data.location,
              hasGenerators: data.hasGenerators || false,
              hasSolar: data.hasSolar || false,
              businessId: businessId,
              settings: data.settings || {}
          }
      });
  }

  async updateStation(id: string, data: Prisma.CoreStationUpdateInput) {
      return this.prisma.coreStation.update({
          where: { id },
          data
      });
  }

  async deleteStation(id: string) {
      return this.prisma.coreStation.delete({ where: { id } });
  }
}

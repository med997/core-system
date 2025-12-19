import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma, CoreUser } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async create(data: any): Promise<CoreUser> {
    const salt = await bcrypt.genSalt(10);
    // Frontend sends 'password', backend schema uses 'passwordHash'
    const password = data.password || data.passwordHash || 'password123';
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const name = data.name || (data.firstName ? `${data.firstName} ${data.lastName}` : 'System User');

    // Prepare role creation if roleId provided
    const userRolesCreate = data.roleId 
      ? { create: [{ role: { connect: { id: data.roleId } } }] } 
      : undefined;

    return this.prisma.coreUser.create({
      data: {
        email: data.email,
        username: data.username,
        name: name,
        passwordHash: hashedPassword,
        // Relations
        business: data.businessId ? { connect: { id: data.businessId } } : undefined,
        userRoles: userRolesCreate,
        // Default boolean flags
        isActive: data.isActive !== undefined ? data.isActive : true,
        scopeType: data.scopeType || 'business',
        isOwner: data.isOwner || false
      },
      include: {
          business: true,
          userRoles: { include: { role: true } }
      }
    });
  }

  async findOne(email: string) {
    return this.prisma.coreUser.findUnique({
      where: { email },
      include: { 
          business: true, 
          userRoles: { include: { role: true } } 
      }
    });
  }

  async findAll() {
      return this.prisma.coreUser.findMany({
          include: { 
              business: true, 
              userRoles: { include: { role: true } } 
          }
      })
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async update(id: string, data: any): Promise<CoreUser> {
      const updateData: any = { ...data };
      
      if (data.password) {
          const salt = await bcrypt.genSalt(10);
          updateData.passwordHash = await bcrypt.hash(data.password, salt);
          delete updateData.password;
      }

      // Handle Role Update (Replace existing)
      if (data.roleId) {
          // First delete existing roles
          await this.prisma.coreUserRole.deleteMany({ where: { userId: id } });
          // Then add new
          await this.prisma.coreUserRole.create({
              data: { userId: id, roleId: data.roleId }
          });
          delete updateData.roleId;
      }

      if (data.businessId) {
          updateData.business = { connect: { id: data.businessId } };
          delete updateData.businessId;
      }
      
      // Remove unrelated fields
      delete updateData.id;
      delete updateData.organizationId; // Legacy
      delete updateData.firstName;
      delete updateData.lastName;

      return this.prisma.coreUser.update({
          where: { id },
          data: updateData,
          include: { 
            business: true, 
            userRoles: { include: { role: true } } 
        }
      });
  }

  async findById(id: string): Promise<CoreUser | null> {
    return this.prisma.coreUser.findUnique({
      where: { id },
      include: { 
        business: true, 
        userRoles: { include: { role: true } } 
      }
    });
  }
}

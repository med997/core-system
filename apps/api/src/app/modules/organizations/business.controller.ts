import { Controller, Get, Post, Put, Body } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';

@Controller('business')
export class BusinessController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get('my-business')
  async getMyBusiness() {
    const business = await this.organizationsService.findMyBusiness();
    // Frontend expects null or object, service returns null or object.
    // If null, frontend shows empty form.
    return business;
  }

  @Post('my-business')
  createMyBusiness(@Body() data: any) {
     return this.organizationsService.createMyBusiness(data);
  }

  @Put('my-business')
  updateMyBusiness(@Body() data: any) {
      return this.organizationsService.updateMyBusiness(data);
  }
}

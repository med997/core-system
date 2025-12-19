import { Controller, Get, Post, Body, Patch, Param, Delete, Put } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';

@Controller('stations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get()
  findAll() {
    return this.organizationsService.getStations();
  }

  @Post()
  create(@Body() data: any) {
    return this.organizationsService.createStation(data);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.organizationsService.getStation(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.organizationsService.updateStation(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.organizationsService.deleteStation(id);
  }
}

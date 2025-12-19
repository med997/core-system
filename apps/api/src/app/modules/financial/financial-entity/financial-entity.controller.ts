
import { Controller, Get, Post, Body, Patch, Param, Delete, Headers, UseGuards } from '@nestjs/common';
import { FinancialEntityService } from './financial-entity.service';
import { CreateFinancialEntityDto } from './dto/create-financial-entity.dto';
import { UpdateFinancialEntityDto } from './dto/update-financial-entity.dto';

@Controller('financial/entities')
export class FinancialEntityController {
  constructor(private readonly financialEntityService: FinancialEntityService) {}

  @Post()
  create(@Body() createDto: CreateFinancialEntityDto) {
    return this.financialEntityService.create(createDto);
  }

  @Get()
  findAll(@Headers('x-business-id') businessId: string) {
    // Alternatively get businessId from User/Request if using Guards
    // For now assuming passed in header or derived from auth
    return this.financialEntityService.findAll(businessId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.financialEntityService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDto: UpdateFinancialEntityDto) {
    return this.financialEntityService.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.financialEntityService.remove(id);
  }
}

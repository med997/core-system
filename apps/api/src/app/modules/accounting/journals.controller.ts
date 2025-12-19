import { Controller, Get, Post, Body, Patch, Param } from '@nestjs/common';
import { JournalsService } from './journals.service';
import { Prisma } from '@prisma/client';

@Controller('accounting/journals')
export class JournalsController {
  constructor(private readonly journalsService: JournalsService) {}

  @Post()
  create(@Body() dto: Prisma.CoreJournalEntryCreateInput) {
    return this.journalsService.create(dto);
  }

  @Post(':id/post')
  post(@Param('id') id: string) {
    return this.journalsService.post(id);
  }

  @Get()
  findAll() {
    return this.journalsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.journalsService.findOne(id);
  }
}

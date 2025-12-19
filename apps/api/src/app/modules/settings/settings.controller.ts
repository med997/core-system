import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { Prisma } from '@prisma/client';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Post()
  create(@Body() createSettingDto: Prisma.CoreSettingCreateInput) {
    return this.settingsService.create(createSettingDto);
  }

  @Post('upsert')
  upsert(@Body() body: { key: string; value: string; type?: string; module?: string; description?: string }) {
    return this.settingsService.upsert(body.key, body.value, body.type, body.module, body.description);
  }

  @Get()
  findAll(@Query('module') module?: string) {
    return this.settingsService.findAll(module);
  }

  @Get(':key')
  findOne(@Param('key') key: string) {
    return this.settingsService.findOne(key);
  }

  @Patch(':key')
  update(@Param('key') key: string, @Body() updateSettingDto: Prisma.CoreSettingUpdateInput) {
    return this.settingsService.update(key, updateSettingDto);
  }

  @Delete(':key')
  remove(@Param('key') key: string) {
    return this.settingsService.remove(key);
  }
}

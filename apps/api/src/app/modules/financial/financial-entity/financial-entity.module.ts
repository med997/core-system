
import { Module } from '@nestjs/common';
import { FinancialEntityService } from './financial-entity.service';
import { FinancialEntityController } from './financial-entity.controller';
import { PrismaModule } from '../../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [FinancialEntityController],
  providers: [FinancialEntityService],
  exports: [FinancialEntityService],
})
export class FinancialEntityModule {}

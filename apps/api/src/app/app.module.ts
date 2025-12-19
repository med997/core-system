import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { PrismaModule } from './prisma/prisma.module';
import { SettingsModule } from './modules/settings/settings.module';
import { AccountingModule } from './modules/accounting/accounting.module';
import { ReconciliationModule } from './modules/reconciliation/reconciliation.module';

import { RolesModule } from './modules/roles/roles.module';
import { FinancialEntityModule } from './modules/financial/financial-entity/financial-entity.module';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    AuthModule,
    AccountingModule,
    ReconciliationModule,
    SettingsModule,
    OrganizationsModule,
    OrganizationsModule,
    RolesModule,
    FinancialEntityModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

import { router } from '../trpc';
import { authRouter } from './auth.router';
import { usersRouter } from './users.router';
import { organizationsRouter } from './organizations.router';
import { rolesRouter } from './roles.router';
import { accountingRouter } from './accounting.router';
import { journalEntriesRouter } from './journal-entries.router';
import { financialReportsRouter } from './financial-reports.router';
import { financialAnalysisRouter } from './financial-analysis.router';
import { settingsRouter } from './settings.router';
import { reconciliationRouter } from './reconciliation.router';
import { reconciliationReportsRouter } from './reconciliation-reports.router';
import { collectionCashRouter } from './collection-cash.router';
import { financialCustodyRouter } from './financial-custody.router';
import { paymentOrdersRouter } from './payment-orders.router';
import { openingBalanceRouter } from './opening-balance.router';
import { serviceCatalogRouter } from './service-catalog.router';
import { organizationRouter } from './organization.router';
import { dataMigrationRouter } from './data-migration.router';
import { financialEntityRouter } from './financial-entity.router';
import { inventoryRouter } from './inventory.router';
import { permissionsRouter } from './permissions.router';
import { assetsRouter } from './assets.router';
import { hrRouter } from './hr.router';
import { fieldRouter } from './field.router';
import { billingRouter } from './billing.router';

export const appRouter = router({
  auth: authRouter,
  users: usersRouter,
  organizations: organizationsRouter,
  roles: rolesRouter,
  permissions: permissionsRouter,
  accounting: accountingRouter,
  journalEntries: journalEntriesRouter,
  financialReports: financialReportsRouter,
  financialAnalysis: financialAnalysisRouter,
  settings: settingsRouter,
  reconciliation: reconciliationRouter,
  reconciliationReports: reconciliationReportsRouter,
  collectionCash: collectionCashRouter,
  financialCustody: financialCustodyRouter,
  paymentOrders: paymentOrdersRouter,
  openingBalance: openingBalanceRouter,
  serviceCatalog: serviceCatalogRouter,
  organization: organizationRouter,
  dataMigration: dataMigrationRouter,
  financialEntity: financialEntityRouter,
  inventory: inventoryRouter,
  assets: assetsRouter,
  hr: hrRouter,
  field: fieldRouter,
  billing: billingRouter,
});

export type AppRouter = typeof appRouter;


# Billing System Refactoring Plan

## Critical Issues Identified

1. ❌ Missing billing cycles management
2. ❌ Missing most forms (Customer, Invoice, Payment, Debt, Disconnection, Meter Reading, Tariff)
3. ❌ Missing translations
4. ❌ Bad sidebar order
5. ❌ No automatic invoice generation from billing cycles and meter readings
6. ❌ Incomplete accounting integration
7. ❌ Missing seed data
8. ❌ Not following design patterns
9. ❌ Routing errors
10. ❌ Placeholder components need full implementation

## Implementation Priority

### Phase 1: Core Infrastructure (CRITICAL)
1. Add billing cycles router and management
2. Implement automatic invoice generation
3. Fix routing errors
4. Add missing translations

### Phase 2: Forms & UI (HIGH PRIORITY)
1. Create proper forms following accounting patterns
2. Fix sidebar order
3. Complete placeholder components

### Phase 3: Integration & Data (MEDIUM PRIORITY)
1. Verify accounting integration
2. Add comprehensive seed data
3. Test all features

## Design Patterns to Follow

### Forms Pattern (from Accounting System)
- Use `p-dialog` for forms
- Use `[style]="{ width: '90vw', maxWidth: '800px' }"` for dialogs
- Use `space-y-6` for spacing
- Use section headers: `<h3 class="text-lg font-semibold text-surface-900 mb-4 pb-2 border-b border-surface-200">`
- Use `grid grid-cols-2 gap-4` for form fields
- Use `p-button` (not `button pButton`) in footer templates
- Labels: `class="block text-sm font-medium text-surface-700 mb-2"`
- Inputs: `class="w-full"` with `[name]` attribute

### Component Pattern
- Use `bg-surface-0 border border-surface-200 rounded-xl shadow-sm p-4` for main container
- Use `ScreenInfoDialogComponent` for help
- Use `ToastModule` for notifications
- Use `ConfirmDialogModule` for delete confirmations
- Always include `ChangeDetectorRef` and call `detectChanges()` after async operations

### Translation Pattern
- All text must use `'KEY' | translate`
- Keys follow pattern: `BILLING.MODULE.SECTION.KEY`
- Add to both `ar.json` and `en.json`

## Billing Cycles Implementation

### Workflow States
Billing cycles have a workflow with 3 phases:
1. **Reading Phase** - Collect meter readings (status: `reading`)
   - Meter readings can be created and must be approved
   - Approved readings can generate "preInvoices" (draft invoices)
   - Multiple preInvoices can be created for same customer in same period
2. **Billing Phase** - Generate invoices from approved readings (status: `billing`)
   - Convert preInvoices to final invoices
   - Can generate multiple invoices per customer in same period
   - Invoices must be approved before being issued
3. **Close Phase** - Close the billing cycle (status: `closed`)
   - Finalize all invoices
   - No more changes allowed

### Approval Workflow
- **Meter Readings**: Must be approved before they can be used for billing
- **PreInvoices**: Draft invoices created from approved readings (status: `pre_invoice`)
- **Invoices**: Must be approved before being issued (status: `draft` → `approved` → `issued`)

### Router Endpoints Needed
- `findAll` - List all billing cycles
- `findOne` - Get single billing cycle
- `create` - Create new billing cycle
- `update` - Update billing cycle
- `moveToBilling` - Move from reading phase to billing phase
- `close` - Close billing cycle
- `generatePreInvoices` - Generate preInvoices from approved readings (reading phase)
- `generateInvoices` - Generate invoices from preInvoices or approved readings (billing phase)
- `approveReading` - Approve a meter reading
- `approveInvoice` - Approve an invoice

### Automatic Invoice Generation Logic

#### PreInvoice Generation (Reading Phase)
1. Get billing cycle in "reading" status
2. Get all approved meter readings for the cycle
3. For each approved reading:
   - Get previous meter reading (from last invoice or previous cycle)
   - Calculate consumption
   - Apply tariff
   - Create preInvoice (status: `pre_invoice`)
   - Multiple preInvoices can be created for same customer

#### Invoice Generation (Billing Phase)
1. Get billing cycle in "billing" status
2. Option A: Convert preInvoices to invoices
   - Get all preInvoices for the cycle
   - Convert each preInvoice to invoice (status: `draft`)
   - Requires approval before being issued
3. Option B: Generate directly from approved readings
   - Get all approved meter readings for the cycle
   - Generate invoices (status: `draft`)
   - Requires approval before being issued
4. For each invoice:
   - Create accounting journal entry (after approval)
   - Send notification

## Forms to Create

1. **Customer Form** - Create/Edit customer with all fields
2. **Invoice Form** - Create/Edit invoice manually
3. **Payment Form** - Record payment
4. **Debt Form** - Create payment plan
5. **Disconnection Form** - Create disconnection order
6. **Meter Reading Form** - Record meter reading
7. **Tariff Form** - Create/Edit tariff with tiers
8. **Billing Cycle Form** - Create/Edit billing cycle

## Sidebar Order (Logical)

1. Customers
2. New Subscription
3. Subsidies
4. Billing Cycles (NEW)
5. Invoices
6. Payments
7. Debts
8. Disconnections
9. POS
10. Meter Readings (submenu)
11. Tariffs (submenu)
12. Recurring Billing (submenu)
13. Reports (submenu)
14. AR Aging (submenu)

## Translation Keys Needed

- All form labels and placeholders
- All button labels
- All table headers
- All error messages
- All success messages
- All validation messages

## Seed Data Needed

- Billing cycles (monthly, quarterly)
- Sample tariffs with tiers
- Sample customers
- Sample meter readings
- Sample invoices
- Sample payments


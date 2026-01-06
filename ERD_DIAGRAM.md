# Entity Relationship Diagram (ERD) - Core System

This document contains the Entity Relationship Diagrams for the Core System, organized by major modules.

## Table of Contents
1. [Core System & Organization](#1-core-system--organization)
2. [Accounting System](#2-accounting-system)
3. [Assets & Maintenance](#3-assets--maintenance)
4. [Billing & Customers](#4-billing--customers)
5. [Collection & Cash Management](#5-collection--cash-management)
6. [Financial Custody](#6-financial-custody)
7. [Payment Orders](#7-payment-orders)
8. [Inventory System](#8-inventory-system)
9. [Human Resources](#9-human-resources)
10. [Field Operations](#10-field-operations)
11. [Projects](#11-projects)
12. [Complete System Overview](#12-complete-system-overview)

---

## 1. Core System & Organization

```mermaid
erDiagram
    CoreBusiness ||--o{ CoreBranch : "has"
    CoreBusiness ||--o{ CoreStation : "has"
    CoreBusiness ||--o{ CoreUser : "has"
    CoreBusiness ||--o{ CoreRole : "has"
    CoreBusiness ||--o{ CoreAccount : "has"
    CoreBusiness ||--o{ CoreCostCenter : "has"
    
    CoreBranch ||--o{ CoreStation : "has"
    CoreBranch ||--o{ CoreCostCenter : "has"
    CoreBranch ||--o{ CoreUser : "managed_by"
    
    CoreUser ||--o{ CoreUserRole : "has"
    CoreUser ||--o{ CoreSession : "has"
    CoreUser ||--o{ CoreUserScope : "has"
    
    CoreRole ||--o{ CoreUserRole : "assigned_to"
    CoreRole ||--o{ CoreRolePermission : "has"
    CoreRole ||--o{ CoreUserScope : "has"
    
    CorePermission ||--o{ CoreRolePermission : "granted_to"
    
    CoreBusiness {
        uuid id PK
        string code UK
        string name
        string nameAr
        string nameEn
        string country
        boolean isActive
    }
    
    CoreBranch {
        uuid id PK
        uuid businessId FK
        uuid managerId FK
        string code
        string nameAr
        string nameEn
        boolean isActive
    }
    
    CoreStation {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        string name
        string type
        string location
        boolean isActive
    }
    
    CoreUser {
        uuid id PK
        uuid businessId FK
        string email UK
        string username UK
        string name
        boolean isOwner
        boolean isActive
    }
    
    CoreRole {
        uuid id PK
        uuid businessId FK
        string code UK
        string name
        boolean isSystem
    }
    
    CorePermission {
        uuid id PK
        string module
        string action
        string code UK
    }
    
    CoreUserRole {
        uuid userId PK,FK
        uuid roleId PK,FK
    }
    
    CoreRolePermission {
        uuid roleId PK,FK
        uuid permissionId PK,FK
    }
    
    CoreUserScope {
        uuid id PK
        uuid userId FK
        uuid roleId FK
        string scopeType
        json scopeIds
    }
    
    CoreSession {
        uuid id PK
        uuid userId FK
        string token UK
        datetime expiresAt
    }
```

---

## 2. Accounting System

```mermaid
erDiagram
    CoreBusiness ||--o{ CoreAccount : "has"
    CoreBusiness ||--o{ CoreJournalEntry : "has"
    CoreBusiness ||--o{ CoreCostCenter : "has"
    CoreBusiness ||--o{ CoreOpeningBalanceEntry : "has"
    
    CoreAccount ||--o{ CoreAccount : "parent_child"
    CoreAccount ||--o{ CoreJournalLine : "used_in"
    CoreAccount ||--o{ CoreOpeningBalanceDetail : "has"
    CoreAccount ||--o{ DailyTransaction : "debit"
    CoreAccount ||--o{ DailyTransaction : "credit"
    
    CoreJournalEntry ||--o{ CoreJournalLine : "contains"
    CoreJournalEntry ||--o{ CoreStation : "posted_at"
    CoreJournalEntry ||--o{ CoreCollectorSubmission : "linked_to"
    CoreJournalEntry ||--o{ CoreCashDeposit : "linked_to"
    CoreJournalEntry ||--o{ CoreFinancialCustody : "issue_journal"
    CoreJournalEntry ||--o{ CoreFinancialCustody : "settlement_journal"
    CoreJournalEntry ||--o{ CorePaymentOrder : "linked_to"
    
    CoreJournalLine ||--o{ CoreAccount : "debits"
    CoreJournalLine ||--o{ CoreAccount : "credits"
    CoreJournalLine ||--o{ CoreCostCenter : "allocated_to"
    
    CoreCostCenter ||--o{ CoreJournalLine : "used_in"
    CoreCostCenter ||--o{ CoreBranch : "belongs_to"
    CoreCostCenter ||--o{ HrDepartment : "linked_to"
    
    DailyTransaction ||--o{ CoreAccount : "debit_account"
    DailyTransaction ||--o{ CoreAccount : "credit_account"
    DailyTransaction ||--o{ FlexibleReconciliationGroup : "reconciled_in"
    DailyTransaction ||--o{ ReconciliationBasket : "in_basket"
    
    FlexibleReconciliationGroup ||--o{ DailyTransaction : "contains"
    ReconciliationBasket ||--o{ DailyTransaction : "contains"
    ReconciliationBasket ||--o{ CoreUser : "created_by"
    
    CoreOpeningBalanceEntry ||--o{ CoreOpeningBalanceDetail : "contains"
    CoreOpeningBalanceEntry ||--o{ CoreUser : "prepared_by"
    CoreOpeningBalanceEntry ||--o{ CoreUser : "approved_by"
    CoreOpeningBalanceEntry ||--o{ CoreUser : "posted_by"
    CoreOpeningBalanceEntry ||--o{ CoreJournalEntry : "creates"
    
    CoreAccount {
        uuid id PK
        uuid businessId FK
        uuid parentId FK
        string code
        string name
        string type
        string nature
        int level
        boolean isParent
        boolean isClearingAccount
    }
    
    CoreJournalEntry {
        uuid id PK
        uuid businessId FK
        uuid stationId FK
        string entryNumber UK
        date entryDate
        decimal totalDebit
        decimal totalCredit
        string status
        uuid createdBy FK
        uuid postedBy FK
    }
    
    CoreJournalLine {
        uuid id PK
        uuid journalEntryId FK
        uuid accountId FK
        uuid costCenterId FK
        decimal debit
        decimal credit
        string description
    }
    
    CoreCostCenter {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid stationId FK
        uuid parentId FK
        string code
        string name
        string type
    }
    
    DailyTransaction {
        uuid id PK
        date transactionDate
        decimal amount
        uuid debitClearingAccountId FK
        uuid creditClearingAccountId FK
        string reconciliationStatus
        uuid reconciliationId FK
    }
    
    CoreOpeningBalanceEntry {
        uuid id PK
        uuid businessId FK
        date entryDate
        string status
        uuid preparedBy FK
        uuid approvedBy FK
        uuid postedBy FK
    }
    
    CoreOpeningBalanceDetail {
        uuid id PK
        uuid entryId FK
        uuid accountId FK
        decimal debit
        decimal credit
    }
```

---

## 3. Assets & Maintenance

```mermaid
erDiagram
    CoreBusiness ||--o{ CoreAsset : "owns"
    CoreBusiness ||--o{ CoreGenerator : "has"
    CoreBusiness ||--o{ CoreSolarStation : "has"
    CoreBusiness ||--o{ CoreTechnician : "employs"
    CoreBusiness ||--o{ CoreContractor : "contracts"
    CoreBusiness ||--o{ CoreSparePart : "stocks"
    CoreBusiness ||--o{ CoreMaintenancePlan : "has"
    CoreBusiness ||--o{ CoreMaintenanceRequest : "has"
    CoreBusiness ||--o{ CoreWorkOrder : "has"
    
    CoreStation ||--o{ CoreGenerator : "contains"
    CoreStation ||--o{ CoreTransformer : "contains"
    CoreStation ||--o{ CoreControlPanel : "contains"
    CoreStation ||--o{ CoreSolarStation : "linked_to"
    CoreStation ||--o{ CoreDistributionBox : "has"
    CoreStation ||--o{ CoreMaintenanceRequest : "at"
    CoreStation ||--o{ CoreWorkOrder : "at"
    CoreStation ||--o{ CoreAsset : "located_at"
    
    CoreGenerator ||--o{ CoreGeneratorComponent : "has"
    CoreGenerator ||--o{ CoreGeneratorReading : "has_readings"
    
    CoreSolarStation ||--o{ CoreSolarPanel : "has"
    CoreSolarStation ||--o{ CoreInverter : "has"
    CoreSolarStation ||--o{ CoreCable : "has"
    
    CoreMaintenancePlan ||--o{ CoreMaintenanceRequest : "generates"
    CoreMaintenanceRequest ||--o{ CoreWorkOrder : "creates"
    
    CoreWorkOrder ||--o{ CoreTechnician : "assigned_to"
    CoreWorkOrder ||--o{ CoreContractor : "assigned_to"
    
    CoreAsset {
        uuid id PK
        uuid businessId FK
        uuid stationId FK
        string code
        string name
        string category
        string status
        decimal purchaseValue
        date purchaseDate
    }
    
    CoreGenerator {
        uuid id PK
        uuid businessId FK
        uuid stationId FK
        string code
        string name
        string type
        decimal capacity
        string status
    }
    
    CoreGeneratorComponent {
        uuid id PK
        uuid generatorId FK
        string componentType
        string serialNumber
        string status
    }
    
    CoreSolarStation {
        uuid id PK
        uuid businessId FK
        uuid stationId FK
        string code
        string name
        decimal capacity
        string status
    }
    
    CoreMaintenancePlan {
        uuid id PK
        uuid businessId FK
        uuid assetId FK
        string name
        string frequency
        string status
    }
    
    CoreMaintenanceRequest {
        uuid id PK
        uuid businessId FK
        uuid stationId FK
        uuid assetId FK
        uuid planId FK
        string requestNumber
        string priority
        string status
    }
    
    CoreWorkOrder {
        uuid id PK
        uuid businessId FK
        uuid stationId FK
        uuid requestId FK
        uuid technicianId FK
        uuid contractorId FK
        string workOrderNumber
        string status
        date scheduledDate
        date completedDate
    }
    
    CoreTechnician {
        uuid id PK
        uuid businessId FK
        string code
        string name
        string specialization
        boolean isActive
    }
    
    CoreContractor {
        uuid id PK
        uuid businessId FK
        string code
        string name
        string contactInfo
        boolean isActive
    }
```

---

## 4. Billing & Customers

```mermaid
erDiagram
    CoreBusiness ||--o{ CoreCustomer : "has"
    CoreBusiness ||--o{ CoreMeter : "has"
    CoreBusiness ||--o{ CoreTariff : "has"
    CoreBusiness ||--o{ CoreFinancialEntity : "has"
    CoreBusiness ||--o{ CoreServiceCatalog : "has"
    
    CoreStation ||--o{ CoreMeter : "located_at"
    CoreStation ||--o{ CoreStationServicePricing : "has_pricing"
    
    CoreCustomer ||--o{ CoreCustomerContact : "has"
    CoreCustomer ||--o{ CoreCustomerAddress : "has"
    CoreCustomer ||--o{ CoreCustomerComponent : "has"
    CoreCustomer ||--o{ CoreMeter : "owns"
    CoreCustomer ||--o{ CoreSubscriptionRequest : "requests"
    
    CoreCustomerComponent ||--o{ CoreComponentHistory : "has_history"
    
    CoreMeter ||--o{ CoreTariff : "uses"
    CoreMeter ||--o{ inv_meter_status_tracking : "tracked"
    
    CoreServiceCatalog ||--o{ CoreStationServicePricing : "priced_at"
    CoreServiceCatalog ||--o{ CoreAccount : "revenue_account"
    CoreServiceCatalog ||--o{ CoreAccount : "expense_account"
    
    CoreSubsidyProgram ||--o{ CoreSubsidyQuota : "has_quotas"
    CoreSubscriptionRequest ||--o{ CoreSubsidyProgram : "for_program"
    
    CoreCustomer {
        uuid id PK
        uuid businessId FK
        string customerNumber UK
        string name
        string nameAr
        string customerType
        string status
        string taxNumber
    }
    
    CoreCustomerContact {
        uuid id PK
        uuid customerId FK
        string contactType
        string value
        boolean isPrimary
    }
    
    CoreCustomerAddress {
        uuid id PK
        uuid customerId FK
        string addressType
        string address
        string city
        string region
    }
    
    CoreCustomerComponent {
        uuid id PK
        uuid customerId FK
        string componentType
        string serialNumber
        string status
        date installationDate
    }
    
    CoreMeter {
        uuid id PK
        uuid businessId FK
        uuid stationId FK
        uuid customerId FK
        uuid tariffId FK
        string meterNumber UK
        string meterType
        string status
        decimal lastReading
    }
    
    CoreTariff {
        uuid id PK
        uuid businessId FK
        string code
        string name
        decimal rate
        string unit
        boolean isActive
    }
    
    CoreServiceCatalog {
        uuid id PK
        uuid businessId FK
        string code
        string name
        string serviceType
        uuid revenueAccountId FK
        uuid expenseAccountId FK
    }
    
    CoreStationServicePricing {
        uuid id PK
        uuid stationId FK
        uuid serviceId FK
        decimal price
        date effectiveDate
    }
    
    CoreSubsidyProgram {
        uuid id PK
        uuid businessId FK
        string code
        string name
        date startDate
        date endDate
        boolean isActive
    }
    
    CoreSubscriptionRequest {
        uuid id PK
        uuid customerId FK
        uuid programId FK
        string requestNumber
        string status
        date requestDate
    }
```

---

## 5. Collection & Cash Management

```mermaid
erDiagram
    CoreBusiness ||--o{ CoreCollector : "has"
    CoreBusiness ||--o{ CoreCollectorSubmission : "receives"
    CoreBusiness ||--o{ CoreCashDeposit : "has"
    
    CoreUser ||--o{ CoreCollector : "is"
    CoreUser ||--o{ CoreCollectorSubmission : "received_by"
    CoreUser ||--o{ CoreCashDeposit : "deposited_by"
    CoreUser ||--o{ CoreCashDeposit : "confirmed_by"
    
    CoreStation ||--o{ CoreCollectorSubmission : "collected_at"
    CoreStation ||--o{ CoreCashDeposit : "deposited_at"
    
    CoreCollector ||--o{ CoreCollectorSubmission : "submits"
    
    CoreCollectorSubmission ||--o{ CoreCollectorSubmissionDetail : "contains"
    CoreCollectorSubmission ||--o{ CoreJournalEntry : "creates"
    CoreCollectorSubmission ||--o{ CoreStation : "at"
    
    CoreCashDeposit ||--o{ CoreJournalEntry : "creates"
    CoreCashDeposit ||--o{ CoreAccount : "to_account"
    CoreCashDeposit ||--o{ CoreStation : "at"
    
    CoreCollector {
        uuid id PK
        uuid businessId FK
        uuid userId FK
        string code
        string name
        boolean isActive
    }
    
    CoreCollectorSubmission {
        uuid id PK
        uuid businessId FK
        uuid collectorId FK
        uuid stationId FK
        uuid receiverId FK
        uuid journalEntryId FK
        string submissionNumber UK
        date submissionDate
        decimal totalAmount
        string status
    }
    
    CoreCollectorSubmissionDetail {
        uuid id PK
        uuid submissionId FK
        string paymentMethod
        decimal amount
        string referenceNumber
    }
    
    CoreCashDeposit {
        uuid id PK
        uuid businessId FK
        uuid stationId FK
        uuid accountId FK
        uuid depositorId FK
        uuid confirmerId FK
        uuid journalEntryId FK
        string depositNumber UK
        date depositDate
        decimal amount
        string status
    }
```

---

## 6. Financial Custody

```mermaid
erDiagram
    CoreBusiness ||--o{ CoreFinancialCustody : "has"
    
    CoreUser ||--o{ CoreFinancialCustody : "created_by"
    CoreUser ||--o{ CoreFinancialCustody : "approved_by"
    CoreUser ||--o{ CoreFinancialCustody : "issued_to"
    CoreUser ||--o{ CoreFinancialCustody : "settled_by"
    CoreUser ||--o{ CoreCustodySettlementDocument : "verified_by"
    
    CoreJournalEntry ||--o{ CoreFinancialCustody : "issue_journal"
    CoreJournalEntry ||--o{ CoreFinancialCustody : "settlement_journal"
    
    CoreFinancialCustody ||--o{ CoreCustodySettlementDocument : "has_documents"
    
    CoreFinancialCustody {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid creatorId FK
        uuid approverId FK
        uuid issuerId FK
        uuid settlerId FK
        uuid issueJournalId FK
        uuid settlementJournalId FK
        string custodyNumber UK
        date issueDate
        date settlementDate
        decimal amount
        string status
        string purpose
    }
    
    CoreCustodySettlementDocument {
        uuid id PK
        uuid custodyId FK
        uuid verifierId FK
        string documentType
        string documentNumber
        decimal amount
        date documentDate
        string status
    }
```

---

## 7. Payment Orders

```mermaid
erDiagram
    CoreBusiness ||--o{ CorePaymentOrder : "has"
    
    CoreUser ||--o{ CorePaymentOrder : "created_by"
    CoreUser ||--o{ CorePaymentOrder : "approved_by"
    CoreUser ||--o{ CorePaymentOrder : "paid_by"
    
    CoreStation ||--o{ CorePaymentOrder : "at"
    
    CoreJournalEntry ||--o{ CorePaymentOrder : "creates"
    
    CorePaymentOrder {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid stationId FK
        uuid creatorId FK
        uuid approverId FK
        uuid payerId FK
        uuid journalEntryId FK
        string orderNumber UK
        date orderDate
        date paymentDate
        decimal amount
        string status
        string paymentMethod
        string beneficiary
        string purpose
    }
```

---

## 8. Inventory System

```mermaid
erDiagram
    CoreBusiness ||--o{ inv_items : "has"
    CoreBusiness ||--o{ inv_categories : "has"
    CoreBusiness ||--o{ inv_units : "has"
    CoreBusiness ||--o{ inv_warehouses : "has"
    CoreBusiness ||--o{ inv_suppliers : "has"
    CoreBusiness ||--o{ inv_purchase_requests : "has"
    CoreBusiness ||--o{ inv_purchase_orders : "has"
    CoreBusiness ||--o{ inv_goods_received_notes : "has"
    CoreBusiness ||--o{ inv_purchase_invoices : "has"
    
    CoreBranch ||--o{ inv_warehouses : "has"
    CoreStation ||--o{ inv_warehouses : "at"
    
    inv_categories ||--o{ inv_items : "categorizes"
    inv_units ||--o{ inv_items : "measures"
    
    inv_warehouses ||--o{ inv_storage_locations : "has"
    inv_warehouses ||--o{ inv_inventory : "stores"
    
    inv_items ||--o{ inv_inventory : "is"
    inv_items ||--o{ inv_inventory_movements : "moves"
    inv_items ||--o{ inv_purchase_request_items : "requested"
    inv_items ||--o{ inv_purchase_order_items : "ordered"
    inv_items ||--o{ inv_grn_items : "received"
    inv_items ||--o{ inv_stock_count_items : "counted"
    inv_items ||--o{ inv_inventory_adjustments : "adjusted"
    
    inv_suppliers ||--o{ inv_supplier_contacts : "has"
    inv_suppliers ||--o{ inv_supplier_bank_accounts : "has"
    inv_suppliers ||--o{ inv_supplier_categories : "categorized"
    inv_suppliers ||--o{ inv_supplier_quotations : "quotes"
    inv_suppliers ||--o{ inv_purchase_orders : "supplies"
    inv_suppliers ||--o{ inv_purchase_invoices : "invoices"
    inv_suppliers ||--o{ inv_supplier_payments : "paid"
    inv_suppliers ||--o{ inv_supplier_ratings : "rated"
    inv_suppliers ||--o{ inv_supplier_incidents : "incidents"
    
    inv_purchase_requests ||--o{ inv_purchase_request_items : "contains"
    inv_purchase_requests ||--o{ inv_purchase_request_workflow : "workflow"
    
    inv_purchase_orders ||--o{ inv_purchase_order_items : "contains"
    inv_purchase_orders ||--o{ inv_purchase_order_terms : "has_terms"
    inv_purchase_orders ||--o{ inv_purchase_order_sends : "sent"
    
    inv_goods_received_notes ||--o{ inv_grn_items : "contains"
    inv_goods_received_notes ||--o{ inv_grn_quality_checks : "checked"
    inv_goods_received_notes ||--o{ inv_grn_attachments : "attached"
    
    inv_purchase_invoices ||--o{ inv_purchase_matches : "matched"
    inv_purchase_matches ||--o{ inv_purchase_match_items : "contains"
    
    inv_stock_counts ||--o{ inv_stock_count_items : "contains"
    
    inv_payment_vouchers ||--o{ inv_payment_voucher_items : "contains"
    
    inv_items {
        uuid id PK
        uuid businessId FK
        uuid categoryId FK
        uuid unitId FK
        string code UK
        string name
        string description
        boolean isActive
    }
    
    inv_categories {
        uuid id PK
        uuid businessId FK
        uuid parentId FK
        string code
        string name
    }
    
    inv_warehouses {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid stationId FK
        string code
        string name
        string location
        boolean isActive
    }
    
    inv_inventory {
        uuid id PK
        uuid itemId FK
        uuid warehouseId FK
        uuid locationId FK
        decimal quantity
        decimal reservedQuantity
        decimal availableQuantity
    }
    
    inv_suppliers {
        uuid id PK
        uuid businessId FK
        string code UK
        string name
        string contactInfo
        boolean isActive
    }
    
    inv_purchase_requests {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        string requestNumber UK
        date requestDate
        string status
        string priority
    }
    
    inv_purchase_orders {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid supplierId FK
        string orderNumber UK
        date orderDate
        date expectedDate
        string status
        decimal totalAmount
    }
    
    inv_goods_received_notes {
        uuid id PK
        uuid businessId FK
        uuid purchaseOrderId FK
        uuid warehouseId FK
        string grnNumber UK
        date receivedDate
        string status
    }
    
    inv_purchase_invoices {
        uuid id PK
        uuid businessId FK
        uuid supplierId FK
        string invoiceNumber UK
        date invoiceDate
        date dueDate
        decimal totalAmount
        string status
    }
    
    inv_payment_vouchers {
        uuid id PK
        uuid businessId FK
        uuid supplierId FK
        string voucherNumber UK
        date voucherDate
        decimal amount
        string status
    }
```

---

## 9. Human Resources

```mermaid
erDiagram
    CoreBusiness ||--o{ HrDepartment : "has"
    CoreBusiness ||--o{ HrPosition : "has"
    CoreBusiness ||--o{ HrEmployee : "employs"
    CoreBusiness ||--o{ HrSalaryGrade : "has"
    CoreBusiness ||--o{ HrPayrollRun : "runs"
    CoreBusiness ||--o{ HrLeaveType : "defines"
    CoreBusiness ||--o{ HrWorkSchedule : "has"
    CoreBusiness ||--o{ HrEmployeeLoan : "has"
    CoreBusiness ||--o{ HrLeaveRequest : "has"
    
    CoreBranch ||--o{ HrDepartment : "has"
    CoreBranch ||--o{ HrPosition : "has"
    CoreBranch ||--o{ HrEmployee : "employs"
    CoreBranch ||--o{ HrSalaryGrade : "has"
    CoreBranch ||--o{ HrLeaveType : "has"
    CoreBranch ||--o{ HrWorkSchedule : "has"
    CoreBranch ||--o{ HrPayrollRun : "runs"
    
    CoreStation ||--o{ HrEmployee : "employs"
    CoreStation ||--o{ HrEmploymentDetail : "at"
    
    CoreUser ||--o{ HrEmployee : "linked_to"
    CoreUser ||--o{ HrPayrollRun : "calculated_by"
    CoreUser ||--o{ HrPayrollRun : "approved_by"
    CoreUser ||--o{ HrEmployeeLoan : "approved_by"
    CoreUser ||--o{ HrLeaveRequest : "approved_by"
    CoreUser ||--o{ HrEmployeeSchedule : "created_by"
    CoreUser ||--o{ HrDailyAttendance : "adjusted_by"
    
    CoreCostCenter ||--o{ HrDepartment : "linked_to"
    
    HrDepartment ||--o{ HrPosition : "has"
    HrDepartment ||--o{ HrEmployee : "belongs_to"
    HrDepartment ||--o{ CoreCostCenter : "linked_to"
    
    HrPosition ||--o{ HrEmployee : "held_by"
    
    HrEmployee ||--o{ HrEmploymentDetail : "has"
    HrEmployee ||--o{ HrSalaryDetail : "has"
    HrEmployee ||--o{ HrPayrollDetail : "in_payroll"
    HrEmployee ||--o{ HrEmployeeLoan : "borrows"
    HrEmployee ||--o{ HrLeaveBalance : "has"
    HrEmployee ||--o{ HrLeaveRequest : "requests"
    HrEmployee ||--o{ HrEmployeeSchedule : "scheduled"
    HrEmployee ||--o{ HrDailyAttendance : "records"
    
    HrSalaryGrade ||--o{ HrSalaryDetail : "defines"
    
    HrPayrollRun ||--o{ HrPayrollDetail : "contains"
    HrPayrollRun ||--o{ CoreUser : "calculated_by"
    HrPayrollRun ||--o{ CoreUser : "approved_by"
    
    HrLeaveType ||--o{ HrLeaveBalance : "for_type"
    HrLeaveType ||--o{ HrLeaveRequest : "requested"
    
    HrWorkSchedule ||--o{ HrEmployeeSchedule : "applied_to"
    
    HrDepartment {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid costCenterId FK
        string code
        string name
        uuid parentId FK
        boolean isActive
    }
    
    HrPosition {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid departmentId FK
        string code
        string name
        string description
        boolean isActive
    }
    
    HrEmployee {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid stationId FK
        uuid departmentId FK
        uuid positionId FK
        uuid userId FK
        string employeeNumber UK
        string name
        string nameAr
        date hireDate
        string status
    }
    
    HrEmploymentDetail {
        uuid id PK
        uuid employeeId FK
        uuid stationId FK
        date startDate
        date endDate
        string employmentType
        string status
    }
    
    HrSalaryGrade {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        string code
        string name
        decimal baseSalary
        boolean isActive
    }
    
    HrSalaryDetail {
        uuid id PK
        uuid employeeId FK
        uuid gradeId FK
        decimal baseSalary
        decimal allowances
        decimal deductions
        date effectiveDate
    }
    
    HrPayrollRun {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid calculatorId FK
        uuid approverId FK
        string runNumber UK
        date payPeriodStart
        date payPeriodEnd
        date payDate
        string status
        decimal totalAmount
    }
    
    HrPayrollDetail {
        uuid id PK
        uuid payrollRunId FK
        uuid employeeId FK
        decimal grossSalary
        decimal deductions
        decimal netSalary
        string status
    }
    
    HrEmployeeLoan {
        uuid id PK
        uuid businessId FK
        uuid employeeId FK
        uuid approverId FK
        string loanNumber UK
        date loanDate
        decimal amount
        decimal interestRate
        decimal totalAmount
        string status
    }
    
    HrLeaveType {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        string code
        string name
        int maxDays
        boolean isActive
    }
    
    HrLeaveBalance {
        uuid id PK
        uuid employeeId FK
        uuid leaveTypeId FK
        int balance
        int used
        int remaining
    }
    
    HrLeaveRequest {
        uuid id PK
        uuid businessId FK
        uuid employeeId FK
        uuid leaveTypeId FK
        uuid approverId FK
        string requestNumber UK
        date startDate
        date endDate
        int days
        string status
    }
    
    HrWorkSchedule {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        string code
        string name
        json schedule
        boolean isActive
    }
    
    HrEmployeeSchedule {
        uuid id PK
        uuid employeeId FK
        uuid scheduleId FK
        uuid creatorId FK
        date effectiveDate
        date endDate
    }
    
    HrDailyAttendance {
        uuid id PK
        uuid employeeId FK
        uuid adjusterId FK
        date attendanceDate
        time checkIn
        time checkOut
        decimal hoursWorked
        string status
    }
```

---

## 10. Field Operations

```mermaid
erDiagram
    CoreBusiness ||--o{ FieldOperation : "has"
    CoreBusiness ||--o{ FieldTeam : "has"
    CoreBusiness ||--o{ FieldWorker : "has"
    CoreBusiness ||--o{ FieldPlan : "has"
    CoreBusiness ||--o{ FieldSchedule : "has"
    CoreBusiness ||--o{ FieldMaterialRequest : "has"
    CoreBusiness ||--o{ FieldEquipment : "has"
    CoreBusiness ||--o{ FieldInspection : "has"
    
    CoreBranch ||--o{ FieldOperation : "at"
    CoreBranch ||--o{ FieldTeam : "at"
    CoreBranch ||--o{ FieldWorker : "at"
    CoreBranch ||--o{ FieldPlan : "at"
    CoreBranch ||--o{ FieldMaterialRequest : "at"
    CoreBranch ||--o{ FieldEquipment : "at"
    
    CoreStation ||--o{ FieldOperation : "at"
    CoreStation ||--o{ FieldTeam : "at"
    CoreStation ||--o{ FieldPlan : "at"
    CoreStation ||--o{ FieldMaterialRequest : "at"
    CoreStation ||--o{ FieldEquipment : "at"
    
    CoreUser ||--o{ FieldOperation : "created_by"
    CoreUser ||--o{ FieldOperationStatusLog : "changed_by"
    CoreUser ||--o{ FieldInstallationDetail : "technician"
    CoreUser ||--o{ FieldTeam : "leader"
    CoreUser ||--o{ FieldWorkerIncentive : "approved_by"
    CoreUser ||--o{ FieldWorker : "linked_to"
    CoreUser ||--o{ FieldComponentReplacementRequest : "technician"
    CoreUser ||--o{ FieldPlan : "created_by"
    CoreUser ||--o{ FieldInspection : "inspector"
    CoreUser ||--o{ FieldOperationApproval : "approver"
    CoreUser ||--o{ FieldMaterialRequest : "requested_by"
    CoreUser ||--o{ FieldMaterialRequest : "approved_by"
    CoreUser ||--o{ FieldMaterialRequest : "issued_by"
    
    FieldOperation ||--o{ FieldOperationStatusLog : "has_status_changes"
    FieldOperation ||--o{ FieldInstallationDetail : "has_installations"
    FieldOperation ||--o{ FieldComponentReplacementRequest : "has_replacements"
    FieldOperation ||--o{ FieldOperationApproval : "requires_approval"
    
    FieldInstallationDetail ||--o{ FieldInstallationPhoto : "has_photos"
    
    FieldPlan ||--o{ FieldPlanOperation : "contains"
    FieldPlanOperation ||--o{ FieldOperation : "creates"
    
    FieldSchedule ||--o{ FieldOperation : "schedules"
    
    FieldTeam ||--o{ FieldTeamMember : "has_members"
    FieldTeamMember ||--o{ FieldWorker : "is"
    
    FieldWorker ||--o{ FieldWorkerLocationLog : "tracks_location"
    FieldWorker ||--o{ FieldWorkerPerformance : "has_performance"
    FieldWorker ||--o{ FieldWorkerIncentive : "receives"
    FieldWorker ||--o{ FieldTeamMember : "member_of"
    
    FieldMaterialRequest ||--o{ FieldMaterialRequestItem : "contains"
    
    FieldEquipment ||--o{ FieldEquipmentMovement : "moves"
    
    FieldInspection ||--o{ FieldInspectionItem : "contains"
    FieldInspection ||--o{ FieldInspectionChecklist : "uses"
    
    FieldOperation {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid stationId FK
        uuid planOperationId FK
        uuid scheduleId FK
        uuid creatorId FK
        string operationNumber UK
        string operationType
        string status
        date scheduledDate
        date completedDate
    }
    
    FieldOperationStatusLog {
        uuid id PK
        uuid operationId FK
        uuid changedById FK
        string oldStatus
        string newStatus
        datetime changedAt
        string notes
    }
    
    FieldInstallationDetail {
        uuid id PK
        uuid operationId FK
        uuid technicianId FK
        string componentType
        string serialNumber
        date installationDate
        string status
    }
    
    FieldTeam {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid stationId FK
        uuid leaderId FK
        string code
        string name
        string teamType
        boolean isActive
    }
    
    FieldTeamMember {
        uuid id PK
        uuid teamId FK
        uuid workerId FK
        date joinDate
        date leaveDate
        string role
        boolean isActive
    }
    
    FieldWorker {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid userId FK
        string workerNumber UK
        string name
        string nameAr
        string workerType
        string status
    }
    
    FieldPlan {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid stationId FK
        uuid creatorId FK
        string planNumber UK
        string name
        date startDate
        date endDate
        string status
    }
    
    FieldPlanOperation {
        uuid id PK
        uuid planId FK
        uuid operationId FK
        int sequence
        date scheduledDate
    }
    
    FieldSchedule {
        uuid id PK
        uuid businessId FK
        date scheduleDate
        string status
    }
    
    FieldMaterialRequest {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid stationId FK
        uuid requesterId FK
        uuid approverId FK
        uuid issuerId FK
        string requestNumber UK
        date requestDate
        string status
        string priority
    }
    
    FieldMaterialRequestItem {
        uuid id PK
        uuid requestId FK
        uuid itemId FK
        decimal quantity
        decimal issuedQuantity
        string unit
    }
    
    FieldEquipment {
        uuid id PK
        uuid businessId FK
        uuid branchId FK
        uuid stationId FK
        string code
        string name
        string equipmentType
        string status
        string location
    }
    
    FieldEquipmentMovement {
        uuid id PK
        uuid equipmentId FK
        date movementDate
        string fromLocation
        string toLocation
        string reason
    }
    
    FieldInspection {
        uuid id PK
        uuid businessId FK
        uuid inspectorId FK
        string inspectionNumber UK
        date inspectionDate
        string inspectionType
        string status
    }
    
    FieldInspectionItem {
        uuid id PK
        uuid inspectionId FK
        string itemName
        string condition
        string notes
    }
    
    FieldInspectionChecklist {
        uuid id PK
        uuid businessId FK
        string code
        string name
        json checklistItems
        boolean isActive
    }
```

---

## 11. Projects

```mermaid
erDiagram
    CoreBusiness ||--o{ CoreProject : "has"
    CoreBusiness ||--o{ CoreFinancialEntity : "funds"
    
    CoreStation ||--o{ CoreProject : "at"
    
    CoreUser ||--o{ CoreProject : "managed_by"
    
    CoreProject ||--o{ CoreProjectPlan : "has_plan"
    CoreProject ||--o{ CoreProjectTask : "has_tasks"
    CoreProject ||--o{ CoreProjectMilestone : "has_milestones"
    CoreProject ||--o{ CoreCriticalPath : "has_critical_path"
    CoreProject ||--o{ CoreProjectBaseline : "has_baselines"
    
    CoreProjectPlan ||--o{ CoreProjectTask : "contains"
    
    CoreProjectTask ||--o{ CoreProjectTask : "depends_on"
    CoreProjectTask ||--o{ CoreCriticalPath : "in_path"
    
    CoreProject {
        uuid id PK
        uuid businessId FK
        uuid stationId FK
        uuid managerId FK
        uuid financialEntityId FK
        string projectNumber UK
        string name
        string description
        date startDate
        date endDate
        string status
        decimal budget
    }
    
    CoreProjectPlan {
        uuid id PK
        uuid projectId FK
        string planName
        date planDate
        string version
    }
    
    CoreProjectTask {
        uuid id PK
        uuid projectId FK
        uuid planId FK
        uuid parentTaskId FK
        string taskNumber
        string name
        string description
        date startDate
        date endDate
        int duration
        string status
        decimal budget
    }
    
    CoreProjectMilestone {
        uuid id PK
        uuid projectId FK
        string name
        date targetDate
        date actualDate
        string status
    }
    
    CoreCriticalPath {
        uuid id PK
        uuid projectId FK
        uuid taskId FK
        int sequence
        boolean isCritical
    }
    
    CoreProjectBaseline {
        uuid id PK
        uuid projectId FK
        string baselineName
        date baselineDate
        json baselineData
    }
    
    CoreFinancialEntity {
        uuid id PK
        uuid businessId FK
        string code
        string name
        string entityType
        boolean isActive
    }
```

---

## 12. Complete System Overview

```mermaid
erDiagram
    CoreBusiness ||--o{ CoreBranch : "has"
    CoreBusiness ||--o{ CoreStation : "has"
    CoreBusiness ||--o{ CoreUser : "has"
    CoreBusiness ||--o{ CoreAccount : "has"
    CoreBusiness ||--o{ CoreCostCenter : "has"
    CoreBusiness ||--o{ CoreAsset : "owns"
    CoreBusiness ||--o{ CoreCustomer : "has"
    CoreBusiness ||--o{ CoreCollector : "has"
    CoreBusiness ||--o{ CoreFinancialCustody : "has"
    CoreBusiness ||--o{ CorePaymentOrder : "has"
    CoreBusiness ||--o{ inv_items : "stocks"
    CoreBusiness ||--o{ HrEmployee : "employs"
    CoreBusiness ||--o{ FieldOperation : "has"
    CoreBusiness ||--o{ CoreProject : "has"
    
    CoreBranch ||--o{ CoreStation : "has"
    CoreBranch ||--o{ CoreCostCenter : "has"
    CoreBranch ||--o{ inv_warehouses : "has"
    CoreBranch ||--o{ HrDepartment : "has"
    CoreBranch ||--o{ FieldOperation : "at"
    
    CoreStation ||--o{ CoreGenerator : "contains"
    CoreStation ||--o{ CoreMeter : "has"
    CoreStation ||--o{ CoreCollectorSubmission : "receives"
    CoreStation ||--o{ CoreCashDeposit : "deposits"
    CoreStation ||--o{ CorePaymentOrder : "pays"
    CoreStation ||--o{ inv_warehouses : "stores"
    CoreStation ||--o{ HrEmployee : "employs"
    CoreStation ||--o{ FieldOperation : "at"
    
    CoreUser ||--o{ CoreUserRole : "has"
    CoreUser ||--o{ CoreSession : "has"
    CoreUser ||--o{ CoreCollector : "is"
    CoreUser ||--o{ HrEmployee : "linked_to"
    CoreUser ||--o{ FieldWorker : "linked_to"
    
    CoreAccount ||--o{ CoreJournalLine : "used_in"
    CoreAccount ||--o{ DailyTransaction : "in_transactions"
    
    CoreJournalEntry ||--o{ CoreJournalLine : "contains"
    CoreJournalEntry ||--o{ CoreCollectorSubmission : "creates"
    CoreJournalEntry ||--o{ CoreCashDeposit : "creates"
    CoreJournalEntry ||--o{ CoreFinancialCustody : "issues"
    CoreJournalEntry ||--o{ CorePaymentOrder : "pays"
    
    CoreCustomer ||--o{ CoreMeter : "owns"
    CoreCustomer ||--o{ CoreSubscriptionRequest : "requests"
    
    HrEmployee ||--o{ HrPayrollDetail : "in_payroll"
    HrEmployee ||--o{ HrLeaveRequest : "requests"
    HrEmployee ||--o{ HrDailyAttendance : "records"
    
    HrPayrollRun ||--o{ HrPayrollDetail : "contains"
    
    FieldOperation ||--o{ FieldInstallationDetail : "has_installations"
    FieldOperation ||--o{ FieldOperationApproval : "requires_approval"
    
    FieldTeam ||--o{ FieldTeamMember : "has_members"
    FieldTeamMember ||--o{ FieldWorker : "is"
    
    FieldMaterialRequest ||--o{ FieldMaterialRequestItem : "contains"
    FieldMaterialRequestItem ||--o{ inv_items : "requests"
    
    inv_purchase_orders ||--o{ inv_purchase_order_items : "contains"
    inv_purchase_order_items ||--o{ inv_items : "orders"
    
    inv_goods_received_notes ||--o{ inv_grn_items : "contains"
    inv_grn_items ||--o{ inv_items : "receives"
    
    inv_inventory ||--o{ inv_items : "is"
    inv_inventory ||--o{ inv_warehouses : "stored_at"
    
    CoreProject ||--o{ CoreProjectTask : "has_tasks"
    CoreProjectTask ||--o{ CoreCriticalPath : "in_path"
```

---

## Key Relationships Summary

### Multi-Tenancy Structure
- **CoreBusiness** is the root tenant entity
- **CoreBranch** provides branch-level organization
- **CoreStation** provides station-level organization
- Most entities are scoped to `businessId` (and optionally `branchId`)

### Accounting Integration
- **CoreJournalEntry** integrates with:
  - Collection (CollectorSubmission, CashDeposit)
  - Financial Custody (issue and settlement)
  - Payment Orders
  - Opening Balances
  - HR Payroll (via integration)

### User & Security
- **CoreUser** → **CoreUserRole** → **CoreRole** → **CoreRolePermission** → **CorePermission**
- **CoreUserScope** provides fine-grained access control
- Users can be linked to Employees and Workers

### Cross-Module Integration
- **HR Employees** can be linked to **CoreUser**
- **Field Workers** can be linked to **CoreUser**
- **Inventory** items can be requested in **Field Material Requests**
- **Accounting** entries are created for financial transactions across modules

---

## Notes

1. **All entities** (except system tables) include `businessId` for multi-tenancy
2. **Many entities** include optional `branchId` for branch-level scoping
3. **Journal Entries** are the central accounting integration point
4. **Users** can have multiple roles and scopes for fine-grained access control
5. **Status fields** are used throughout for workflow management
6. **Audit fields** (`createdAt`, `updatedAt`, `createdBy`, etc.) are present in most entities

---

*Generated from Prisma Schema - 146 Models Total*



# Core System - Workflow Diagram

This document provides comprehensive workflow diagrams for the Core System platform.

## System Architecture Overview

```mermaid
graph TB
    subgraph "Frontend Layer"
        WEB[Angular Web App]
        AUTH_UI[Authentication UI]
        DASHBOARD[Dashboard]
    end

    subgraph "API Layer"
        TRPC[tRPC Server]
        ROUTERS[API Routers]
        MIDDLEWARE[Middleware & Guards]
    end

    subgraph "Business Logic Layer"
        AUTH[Auth System]
        ORG[Organization Management]
        ACCT[Accounting System]
        HR[HR System]
        INV[Inventory System]
        ASSETS[Assets System]
        FIELD[Field Operations]
        BILLING[Billing System]
        FIN[Financial Management]
    end

    subgraph "Data Layer"
        PRISMA[Prisma ORM]
        POSTGRES[(PostgreSQL Database)]
    end

    subgraph "Integration Layer"
        ACCT_INT[Accounting Integration]
        TENANT[Tenant Isolation]
        AUDIT[Audit System]
    end

    WEB --> TRPC
    AUTH_UI --> AUTH
    DASHBOARD --> ROUTERS
    TRPC --> ROUTERS
    ROUTERS --> MIDDLEWARE
    MIDDLEWARE --> AUTH
    MIDDLEWARE --> TENANT
    
    AUTH --> ORG
    ORG --> ACCT
    ORG --> HR
    ORG --> INV
    ORG --> ASSETS
    ORG --> FIELD
    ORG --> BILLING
    ORG --> FIN
    
    ACCT --> ACCT_INT
    HR --> ACCT_INT
    INV --> ACCT_INT
    FIN --> ACCT_INT
    
    ACCT_INT --> AUDIT
    TENANT --> AUDIT
    
    ACCT --> PRISMA
    HR --> PRISMA
    INV --> PRISMA
    ASSETS --> PRISMA
    FIELD --> PRISMA
    BILLING --> PRISMA
    FIN --> PRISMA
    
    PRISMA --> POSTGRES
```

## Authentication & Authorization Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant AuthRouter
    participant Database
    participant Session

    User->>Frontend: Login (username/password)
    Frontend->>AuthRouter: auth.login()
    AuthRouter->>Database: Verify credentials
    Database-->>AuthRouter: User data + roles
    AuthRouter->>Database: Get permissions
    Database-->>AuthRouter: Permissions list
    AuthRouter->>Session: Create session token
    Session-->>AuthRouter: JWT token
    AuthRouter-->>Frontend: Token + user data
    Frontend->>Frontend: Store token
    Frontend->>User: Redirect to dashboard
    
    Note over User,Session: All subsequent requests include token
    User->>Frontend: Access protected route
    Frontend->>AuthRouter: Request with token
    AuthRouter->>AuthRouter: Verify token
    AuthRouter->>Database: Check permissions
    Database-->>AuthRouter: Permission status
    AuthRouter-->>Frontend: Allow/Deny access
```

## Tenant Isolation Flow (Business & Branch Scope)

```mermaid
flowchart TD
    START[API Request] --> GET_BUSINESS[Get BusinessId from User]
    GET_BUSINESS --> CHECK_INPUT{Input has<br/>businessId?}
    CHECK_INPUT -->|Yes| USE_INPUT[Use Input businessId]
    CHECK_INPUT -->|No| GET_FROM_USER[Get from User Context]
    USE_INPUT --> VERIFY[Verify User has access]
    GET_FROM_USER --> VERIFY
    VERIFY --> CHECK_MODEL{Model has<br/>businessId?}
    CHECK_MODEL -->|Yes| DIRECT_FILTER[Filter by businessId directly]
    CHECK_MODEL -->|No| RELATION_FILTER[Filter through relation]
    DIRECT_FILTER --> EXECUTE[Execute Query]
    RELATION_FILTER --> EXECUTE
    EXECUTE --> CHECK_BRANCH{Branch filter<br/>provided?}
    CHECK_BRANCH -->|Yes| ADD_BRANCH[Add branchId filter]
    CHECK_BRANCH -->|No| RETURN[Return Results]
    ADD_BRANCH --> RETURN
    RETURN --> AUDIT_LOG[Log to Audit System]
```

## Payroll Workflow (with Accounting Integration)

```mermaid
flowchart TD
    START[Create Payroll Run] --> CALCULATE[Calculate Salaries]
    CALCULATE --> DEDUCTIONS[Apply Deductions]
    DEDUCTIONS --> NET[Calculate Net Pay]
    NET --> SAVE[Save Payroll Run]
    SAVE --> STATUS_PENDING[Status: Pending]
    STATUS_PENDING --> APPROVE{Approve?}
    APPROVE -->|Yes| APPROVE_ACTION[Approve Payroll]
    APPROVE_ACTION --> CREATE_JE1[Create Journal Entry]
    CREATE_JE1 --> DEBIT_EXPENSE[Debit: Salary Expense 510<br/>Allowances Expense 511]
    DEBIT_EXPENSE --> CREDIT_PAYABLES[Credit: Employee Payables 210<br/>Social Insurance 211]
    CREDIT_PAYABLES --> STATUS_APPROVED[Status: Approved]
    STATUS_APPROVED --> PAY{Pay?}
    PAY -->|Yes| PAY_ACTION[Pay Payroll]
    PAY_ACTION --> CREATE_JE2[Create Journal Entry]
    CREATE_JE2 --> DEBIT_PAYABLES[Debit: Employee Payables 210]
    DEBIT_PAYABLES --> CREDIT_CASH[Credit: Cash 101 or Bank 102]
    CREDIT_CASH --> STATUS_PAID[Status: Paid]
    STATUS_PAID --> END[Complete]
    APPROVE -->|No| REJECT[Reject Payroll]
    PAY -->|No| WAIT[Wait for Payment]
```

## Inventory Purchase Workflow (with Accounting Integration)

```mermaid
flowchart TD
    START[Create Purchase Request] --> REVIEW[Review Request]
    REVIEW --> APPROVE_PR{Approve?}
    APPROVE_PR -->|No| REJECT_PR[Reject Request]
    APPROVE_PR -->|Yes| CREATE_PO[Create Purchase Order]
    CREATE_PO --> SEND_SUPPLIER[Send to Supplier]
    SEND_SUPPLIER --> RECEIVE_GOODS[Receive Goods]
    RECEIVE_GOODS --> CREATE_GRN[Create GRN]
    CREATE_GRN --> QUALITY_CHECK{Quality<br/>Check?}
    QUALITY_CHECK -->|Fail| REJECT_GOODS[Reject Goods]
    QUALITY_CHECK -->|Pass| ACCEPT_GOODS[Accept Goods]
    ACCEPT_GOODS --> UPDATE_INVENTORY[Update Inventory]
    UPDATE_INVENTORY --> CREATE_INVOICE[Create Purchase Invoice]
    CREATE_INVOICE --> THREE_WAY[Three-Way Matching]
    THREE_WAY --> MATCH_OK{Match OK?}
    MATCH_OK -->|No| INVESTIGATE[Investigate Discrepancy]
    MATCH_OK -->|Yes| CREATE_PAYMENT[Create Payment Voucher]
    CREATE_PAYMENT --> PAY_VOUCHER{Pay?}
    PAY_VOUCHER -->|Yes| PAY_ACTION[Pay Voucher]
    PAY_ACTION --> CREATE_JE[Create Journal Entry]
    CREATE_JE --> DEBIT_SUPPLIER[Debit: Supplier Account 210]
    DEBIT_SUPPLIER --> CREDIT_CASH[Credit: Cash 101 or Bank 102]
    CREDIT_CASH --> COMPLETE[Complete]
    PAY_VOUCHER -->|No| WAIT_PAYMENT[Wait for Payment]
```

## Field Operations Workflow

```mermaid
flowchart TD
    START[Create Operation] --> ASSIGN_TEAM[Assign Team]
    ASSIGN_TEAM --> ASSIGN_WORKERS[Assign Workers]
    ASSIGN_WORKERS --> ASSIGN_EQUIPMENT[Assign Equipment]
    ASSIGN_EQUIPMENT --> MATERIAL_REQUEST{Need<br/>Materials?}
    MATERIAL_REQUEST -->|Yes| CREATE_MR[Create Material Request]
    CREATE_MR --> APPROVE_MR{Approve MR?}
    APPROVE_MR -->|Yes| ISSUE_MATERIALS[Issue Materials from Inventory]
    APPROVE_MR -->|No| REJECT_MR[Reject Material Request]
    ISSUE_MATERIALS --> EXECUTE[Execute Operation]
    MATERIAL_REQUEST -->|No| EXECUTE
    EXECUTE --> INSPECTION[Create Inspection]
    INSPECTION --> INSPECT_RESULT{Inspection<br/>Result?}
    INSPECT_RESULT -->|Pass| COMPLETE_OP[Complete Operation]
    INSPECT_RESULT -->|Fail| REWORK[Rework Required]
    REWORK --> EXECUTE
    COMPLETE_OP --> UPDATE_EQUIPMENT[Update Equipment Status]
    UPDATE_EQUIPMENT --> END[End]
```

## Billing & Collection Workflow

```mermaid
flowchart TD
    START[Create Customer] --> SUBSCRIPTION[Create Subscription]
    SUBSCRIPTION --> METER_READING[Record Meter Reading]
    METER_READING --> CALCULATE[Calculate Consumption]
    CALCULATE --> GENERATE_INVOICE[Generate Invoice]
    GENERATE_INVOICE --> APPLY_SUBSIDY{Apply<br/>Subsidy?}
    APPLY_SUBSIDY -->|Yes| CALCULATE_SUBSIDY[Calculate Subsidy]
    APPLY_SUBSIDY -->|No| FINAL_AMOUNT[Final Amount]
    CALCULATE_SUBSIDY --> FINAL_AMOUNT
    FINAL_AMOUNT --> SEND_INVOICE[Send Invoice]
    SEND_INVOICE --> PAYMENT{Payment<br/>Received?}
    PAYMENT -->|Yes| RECORD_PAYMENT[Record Payment]
    RECORD_PAYMENT --> UPDATE_ACCOUNTING[Update Accounting]
    UPDATE_ACCOUNTING --> CREATE_JE[Create Journal Entry]
    CREATE_JE --> DEBIT_CASH[Debit: Cash/Bank]
    DEBIT_CASH --> CREDIT_REVENUE[Credit: Revenue Account]
    CREDIT_REVENUE --> RECONCILE[Reconcile Transaction]
    RECONCILE --> COMPLETE[Complete]
    PAYMENT -->|No| REMINDER[Send Reminder]
    REMINDER --> PAYMENT
```

## Accounting Integration Pattern

```mermaid
flowchart TD
    START[Financial Transaction] --> IDENTIFY{Transaction<br/>Type?}
    IDENTIFY -->|Payroll Approval| PAYROLL_JE[Create Payroll JE]
    IDENTIFY -->|Payroll Payment| PAYMENT_JE[Create Payment JE]
    IDENTIFY -->|Inventory Payment| INVENTORY_JE[Create Inventory JE]
    IDENTIFY -->|Payment Order| PO_JE[Create PO JE]
    IDENTIFY -->|Employee Loan| LOAN_JE[Create Loan JE]
    
    PAYROLL_JE --> GET_ACCOUNTS[Get Account Codes]
    PAYMENT_JE --> GET_ACCOUNTS
    INVENTORY_JE --> GET_ACCOUNTS
    PO_JE --> GET_ACCOUNTS
    LOAN_JE --> GET_ACCOUNTS
    
    GET_ACCOUNTS --> FIND_ACCOUNTS[Find Accounts by Code]
    FIND_ACCOUNTS --> VALIDATE{Accounts<br/>Found?}
    VALIDATE -->|No| LOG_ERROR[Log Error]
    VALIDATE -->|Yes| CREATE_ENTRY[Create Journal Entry]
    CREATE_ENTRY --> BALANCE_CHECK{Debit =<br/>Credit?}
    BALANCE_CHECK -->|No| ERROR[Error: Unbalanced]
    BALANCE_CHECK -->|Yes| SAVE_JE[Save Journal Entry]
    SAVE_JE --> LINK_REFERENCE[Link to Source Record]
    LINK_REFERENCE --> AUDIT_LOG[Log to Audit]
    AUDIT_LOG --> COMPLETE[Complete]
    LOG_ERROR --> COMPLETE
    ERROR --> COMPLETE
```

## Data Flow: Create Operation with Tenant Isolation

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant Middleware
    participant Router
    participant Prisma
    participant Database
    participant Accounting

    User->>Frontend: Create Record
    Frontend->>API: POST /trpc/module.create
    API->>Middleware: Validate Token
    Middleware->>Middleware: Extract User Context
    Middleware->>Router: Forward Request
    Router->>Router: Get BusinessId from User
    Router->>Prisma: Create with businessId
    Prisma->>Database: INSERT with businessId
    Database-->>Prisma: Created Record
    Prisma-->>Router: Record Data
    
    alt Financial Transaction
        Router->>Accounting: Create Journal Entry
        Accounting->>Prisma: Create Journal Entry
        Prisma->>Database: INSERT Journal Entry
        Database-->>Prisma: Journal Entry
        Prisma-->>Accounting: Entry Created
        Accounting-->>Router: Success
    end
    
    Router-->>Frontend: Success Response
    Frontend-->>User: Show Success Message
```

## System Modules & Dependencies

```mermaid
graph LR
    subgraph "Core Modules"
        AUTH[Authentication]
        ORG[Organization]
        PERM[Permissions]
        SETTINGS[Settings]
    end

    subgraph "Financial Modules"
        ACCT[Accounting]
        JE[Journal Entries]
        RECON[Reconciliation]
        PO[Payment Orders]
        FC[Financial Custody]
        CC[Collection Cash]
    end

    subgraph "Business Modules"
        HR[HR System]
        INV[Inventory]
        ASSETS[Assets]
        FIELD[Field Operations]
        BILLING[Billing]
    end

    subgraph "Support Modules"
        REPORTS[Reports]
        AUDIT[Audit]
        MIGRATION[Data Migration]
    end

    AUTH --> ORG
    AUTH --> PERM
    ORG --> ACCT
    ORG --> HR
    ORG --> INV
    ORG --> ASSETS
    ORG --> FIELD
    ORG --> BILLING
    
    ACCT --> JE
    ACCT --> RECON
    ACCT --> REPORTS
    
    HR --> ACCT
    INV --> ACCT
    PO --> ACCT
    BILLING --> ACCT
    
    HR --> AUDIT
    INV --> AUDIT
    ACCT --> AUDIT
    
    SETTINGS --> ORG
    PERM --> ORG
```

## Key Workflow Summary

### 1. **User Management Flow**
- User Registration → Role Assignment → Permission Configuration → Access Control

### 2. **Financial Transaction Flow**
- Transaction Creation → Business Validation → Accounting Entry → Audit Log

### 3. **Multi-Tenant Data Flow**
- Request → BusinessId Extraction → Tenant Validation → Data Filtering → Response

### 4. **Approval Workflows**
- Create → Submit → Review → Approve/Reject → Execute → Complete

### 5. **Inventory Management Flow**
- Request → Approval → Purchase → Receipt → Quality Check → Payment → Accounting

### 6. **HR Management Flow**
- Employee Management → Attendance → Payroll Calculation → Approval → Payment → Accounting

### 7. **Field Operations Flow**
- Operation Creation → Team Assignment → Material Request → Execution → Inspection → Completion

### 8. **Billing Flow**
- Customer Registration → Subscription → Meter Reading → Invoice Generation → Payment → Accounting

## Integration Points

1. **Accounting Integration**: All financial transactions automatically create journal entries
2. **Tenant Isolation**: All queries filter by businessId and optionally branchId
3. **Audit Trail**: All create/update/delete operations are logged
4. **Permission System**: All operations check user permissions
5. **Multi-language**: All UI text uses i18n translation keys

## Error Handling Flow

```mermaid
flowchart TD
    START[Operation] --> TRY[Try Block]
    TRY --> VALIDATE[Validate Input]
    VALIDATE --> CHECK_PERM{Has<br/>Permission?}
    CHECK_PERM -->|No| FORBIDDEN[403 Forbidden]
    CHECK_PERM -->|Yes| CHECK_TENANT{Valid<br/>Tenant?}
    CHECK_TENANT -->|No| FORBIDDEN
    CHECK_TENANT -->|Yes| EXECUTE[Execute Operation]
    EXECUTE --> SUCCESS{Success?}
    SUCCESS -->|Yes| RETURN[Return Result]
    SUCCESS -->|No| CATCH[Catch Error]
    CATCH --> LOG[Log Error]
    LOG --> CHECK_TYPE{Error<br/>Type?}
    CHECK_TYPE -->|Validation| BAD_REQUEST[400 Bad Request]
    CHECK_TYPE -->|Not Found| NOT_FOUND[404 Not Found]
    CHECK_TYPE -->|Database| INTERNAL[500 Internal Error]
    CHECK_TYPE -->|Business Logic| BUSINESS_ERROR[Business Error]
    BAD_REQUEST --> USER_MESSAGE[Show User Message]
    NOT_FOUND --> USER_MESSAGE
    INTERNAL --> USER_MESSAGE
    BUSINESS_ERROR --> USER_MESSAGE
    FORBIDDEN --> USER_MESSAGE
    USER_MESSAGE --> END[End]
    RETURN --> END
```

---

**Note**: This diagram represents the current architecture of the Core System. All modules follow the same patterns:
- Tenant isolation (businessId/branchId)
- Accounting integration for financial transactions
- Audit logging
- Permission-based access control
- i18n translation support


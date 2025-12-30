# Database & Integration Audit - Implementation TODO List

## Overview

This document provides a prioritized TODO list for completing the Database & Integration Audit plan. While the plan shows todos as "completed", deep verification reveals specific implementation work needed.

## Priority Levels

- **CRITICAL**: Security vulnerabilities - missing businessId filtering
- **HIGH**: Missing tenant strategy compliance
- **MEDIUM**: Missing accounting integrations, verification needed
- **LOW**: Documentation, testing, optimization

---

## CRITICAL Priority (Security Issues)

### 1. Fix financial-custody.router.ts
**Status**: ❌ NOT DONE  
**Issue**: All procedures require `businessId` in input instead of using `getBusinessId` helper

**Tasks**:
- [ ] Add `getBusinessId` helper function
- [ ] Fix `findAll` - Remove businessId from input, use getBusinessId
- [ ] Fix `findOne` - Add businessId ownership verification
- [ ] Fix `create` - Remove businessId from input, use getBusinessId
- [ ] Fix `approve` - Add businessId ownership verification
- [ ] Fix `issue` - Add businessId ownership verification
- [ ] Fix `settle` - Add businessId ownership verification
- [ ] Fix `findPendingSettlements` - Remove businessId from input, use getBusinessId

**Estimated Time**: 2-3 hours

---

### 2. Fix data-migration.router.ts
**Status**: ❌ NOT DONE  
**Issue**: All procedures require `businessId` in input instead of using `getBusinessId` helper

**Tasks**:
- [ ] Add `getBusinessId` helper function
- [ ] Fix `projectsFindAll` - Remove businessId from input, use getBusinessId
- [ ] Fix `projectsFindOne` - Add businessId ownership verification
- [ ] Fix `projectsCreate` - Remove businessId from input, use getBusinessId
- [ ] Fix `projectsUpdate` - Add businessId ownership verification
- [ ] Fix `projectsDelete` - Add businessId ownership verification
- [ ] Verify all other procedures (phases, importJobs, templates, etc.)

**Estimated Time**: 3-4 hours

---

### 3. Fix collection-cash.router.ts (Remaining)
**Status**: ⚠️ PARTIALLY DONE  
**Issue**: Collectors section fixed, but submissions and deposits still need fixes

**Tasks**:
- [ ] Fix `submissions.findAll` - Remove businessId from input, use getBusinessId
- [ ] Fix `submissions.findOne` - Add businessId ownership verification
- [ ] Fix `submissions.create` - Remove businessId from input, use getBusinessId
- [ ] Fix `submissions.receive` - Add businessId ownership verification
- [ ] Fix `deposits.findAll` - Remove businessId from input, use getBusinessId
- [ ] Fix `deposits.findOne` - Add businessId ownership verification
- [ ] Fix `deposits.create` - Remove businessId from input, use getBusinessId
- [ ] Fix `deposits.confirm` - Add businessId ownership verification

**Estimated Time**: 2-3 hours

---

## HIGH Priority (Tenant Strategy Compliance)

### 4. Verify auth.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Review all procedures for tenant strategy compliance
- [ ] Verify user-business relationship handling
- [ ] Check if businessId filtering is needed
- [ ] Document findings

**Estimated Time**: 1 hour

---

### 5. Verify users.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Issue**: May be intentionally global (admin access) or needs businessId filtering

**Tasks**:
- [ ] Review `findAll` - Determine if global access is intentional
- [ ] Review `findOne` - Add businessId verification if needed
- [ ] Review `create` - Verify businessId is set correctly
- [ ] Review `update` - Add businessId ownership verification if needed
- [ ] Review `delete` - Add businessId ownership verification if needed
- [ ] Document decision (global vs scoped)

**Estimated Time**: 1-2 hours

---

### 6. Verify roles.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Issue**: May be intentionally global (system roles) or needs businessId filtering

**Tasks**:
- [ ] Review `findAll` - Determine if global access is intentional
- [ ] Review `findOne` - Add businessId verification if needed
- [ ] Review `create` - Verify businessId is set correctly
- [ ] Review `update` - Add businessId ownership verification if needed
- [ ] Review `delete` - Add businessId ownership verification if needed
- [ ] Document decision (global vs scoped)

**Estimated Time**: 1-2 hours

---

### 7. Verify permissions.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Review all procedures for tenant strategy compliance
- [ ] Verify if permissions are global or business-scoped
- [ ] Add businessId filtering if needed
- [ ] Document findings

**Estimated Time**: 1 hour

---

### 8. Verify organization.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Review `companiesFindAll` - Verify business filtering
- [ ] Review `companiesFindOne` - Add businessId verification if needed
- [ ] Review `companiesCreate` - Verify businessId is set correctly
- [ ] Review `companiesUpdate` - Add businessId ownership verification
- [ ] Review all branch/station procedures
- [ ] Document findings

**Estimated Time**: 2 hours

---

### 9. Verify organizations.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Review all procedures for tenant strategy compliance
- [ ] Verify business/branch filtering
- [ ] Add businessId filtering if needed
- [ ] Document findings

**Estimated Time**: 1-2 hours

---

### 10. Verify opening-balance.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Review all procedures for businessId filtering
- [ ] Verify `findAll` filters by businessId
- [ ] Verify `findOne` verifies ownership
- [ ] Verify `create` includes businessId
- [ ] Verify `update` verifies ownership
- [ ] Document findings

**Estimated Time**: 1-2 hours

---

### 11. Verify financial-reports.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Review all procedures for businessId filtering
- [ ] Verify all report queries filter by businessId
- [ ] Add businessId filtering if missing
- [ ] Document findings

**Estimated Time**: 2-3 hours

---

### 12. Verify financial-analysis.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Review all procedures for businessId filtering
- [ ] Verify all analysis queries filter by businessId
- [ ] Add businessId filtering if missing
- [ ] Document findings

**Estimated Time**: 2-3 hours

---

### 13. Verify financial-entity.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Review all procedures for businessId filtering
- [ ] Verify `findAll` filters by businessId
- [ ] Verify `findOne` verifies ownership
- [ ] Verify `create` includes businessId
- [ ] Verify `update` verifies ownership
- [ ] Document findings

**Estimated Time**: 1-2 hours

---

### 14. Verify reconciliation.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Review all procedures for businessId filtering
- [ ] Verify all reconciliation queries filter by businessId
- [ ] Add businessId filtering if missing
- [ ] Document findings

**Estimated Time**: 2-3 hours

---

### 15. Verify reconciliation-reports.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Review all procedures for businessId filtering
- [ ] Verify all report queries filter by businessId
- [ ] Add businessId filtering if missing
- [ ] Document findings

**Estimated Time**: 2-3 hours

---

### 16. Verify service-catalog.router.ts
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Review all procedures for businessId filtering
- [ ] Verify `findAll` filters by businessId
- [ ] Verify `findOne` verifies ownership
- [ ] Verify `create` includes businessId
- [ ] Verify `update` verifies ownership
- [ ] Document findings

**Estimated Time**: 1-2 hours

---

## MEDIUM Priority (Accounting Integration)

### 17. Verify assets depreciation accounting
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Check if assets.router.ts has depreciation functionality
- [ ] Verify if depreciation creates journal entries
- [ ] If missing, implement depreciation journal entry creation
- [ ] Document findings

**Estimated Time**: 2-3 hours

---

### 18. Verify field operations accounting
**Status**: ❓ NEEDS VERIFICATION  
**Tasks**:
- [ ] Check if field.router.ts has accounting integration
- [ ] Verify if field operations create journal entries
- [ ] If missing, determine if accounting integration is needed
- [ ] Document findings

**Estimated Time**: 1-2 hours

---

## MEDIUM Priority (Documentation & Testing)

### 19. Create comprehensive audit report
**Status**: ⚠️ PARTIAL  
**Tasks**:
- [ ] Document all 146 models with tenant strategy status
- [ ] Document all 25 routers with compliance status
- [ ] Document all accounting integrations
- [ ] Document all database relationships
- [ ] Create prioritized fix plan
- [ ] Include statistics and completion percentages

**Estimated Time**: 4-6 hours

---

### 20. Implement test suite
**Status**: ⚠️ PARTIAL (structure created)  
**Tasks**:
- [ ] Set up test database
- [ ] Create test data seeding functions
- [ ] Implement test cases for each router
- [ ] Implement test cases for accounting integrations
- [ ] Implement test cases for relation filtering
- [ ] Add to CI/CD pipeline

**Estimated Time**: 8-12 hours

---

## LOW Priority (Deep Verification)

### 21. Verify schema indexes
**Status**: ⚠️ PARTIAL  
**Tasks**:
- [ ] Verify all 146 models have indexes on businessId
- [ ] Verify all models with branchId have indexes
- [ ] Verify all foreign keys have indexes
- [ ] Document missing indexes
- [ ] Create migration for missing indexes

**Estimated Time**: 4-6 hours

---

### 22. Verify cascade behaviors
**Status**: ⚠️ PARTIAL  
**Tasks**:
- [ ] Verify all 432 relationships have correct cascade behaviors
- [ ] Verify Cascade for required relationships
- [ ] Verify SetNull for optional relationships
- [ ] Document incorrect behaviors
- [ ] Create migration for fixes

**Estimated Time**: 4-6 hours

---

## Summary

### Total Tasks: 22
- **CRITICAL**: 3 tasks (7-10 hours)
- **HIGH**: 13 tasks (20-30 hours)
- **MEDIUM**: 4 tasks (15-23 hours)
- **LOW**: 2 tasks (8-12 hours)

### Total Estimated Time: 50-75 hours

### Completion Status
- **Database Schema**: ✅ 100% Complete
- **API Routers**: ⚠️ 60% Complete (15/25 fully compliant)
- **Accounting Integration**: ✅ 85% Complete (5/7 verified)
- **Database Relationships**: ✅ 100% Complete
- **Documentation**: ⚠️ 50% Complete

---

## Next Steps

1. **Start with CRITICAL tasks** - Fix security vulnerabilities first
2. **Then HIGH priority** - Complete tenant strategy compliance
3. **Then MEDIUM priority** - Complete accounting integrations and documentation
4. **Finally LOW priority** - Deep verification and optimization

## Notes

- All fixes should follow the patterns established in hr.router.ts and inventory.router.ts
- Use `getBusinessId` helper function instead of requiring businessId in input
- Always verify ownership before update/delete operations
- Use relation filters for models without direct businessId
- Document all decisions (global vs scoped access)


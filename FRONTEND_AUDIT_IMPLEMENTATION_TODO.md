# Frontend Audit Implementation TODO

## Date: 2024-12-19

## Priority Levels
- **CRITICAL**: Security/Data issues, broken functionality
- **HIGH**: Missing features, incomplete forms, API mismatches
- **MEDIUM**: Translation issues, UI improvements
- **LOW**: Code cleanup, documentation

---

## CRITICAL Priority

### 1. API Compatibility Issues
**Issue**: Some components pass `businessId` in API calls, but backend now expects it from context.

**Affected Components** (Need to remove businessId from input):
- [ ] `purchase-requests.component.ts` - Line 216: `businessId: this.currentBusinessId || undefined`
- [ ] `purchase-orders.component.ts` - Line 196: `businessId: this.currentBusinessId || undefined`
- [ ] Check all other components for similar patterns

**Action**: Remove `businessId` from all API call inputs. Backend will get it from user context.

---

## HIGH Priority

### 2. Component Existence Verification
- [ ] Verify all 100+ components exist and are properly created
- [ ] Check for missing component files
- [ ] Verify all routes have corresponding components

### 3. Form Completion Verification
- [ ] Verify all form components have all required fields
- [ ] Check form validation is implemented
- [ ] Verify form submission works correctly
- [ ] Check error handling in forms

### 4. Dropdown/Select Data Loading
**Common dropdowns to verify**:
- [ ] Branches dropdown - Load from `organization.getUserAllowedBranches`
- [ ] Stations dropdown - Load from `organizations.getStations`
- [ ] Departments dropdown - Load from `hr.departments.findAll`
- [ ] Positions dropdown - Load from `hr.positions.findAll`
- [ ] Accounts dropdown - Load from `accounting.accounts.findAll`
- [ ] Cost Centers dropdown - Load from `accounting.costCenters.findAll`
- [ ] Warehouses dropdown - Load from `inventory.warehouses.findAll`
- [ ] Categories dropdown - Load from `inventory.categories.findAll`
- [ ] Suppliers dropdown - Load from `inventory.suppliers.findAll`
- [ ] Items dropdown - Load from `inventory.items.findAll`
- [ ] Units dropdown - Load from `inventory.units.findAll`

**For each dropdown, verify**:
- [ ] Data loads on component init
- [ ] Loading state is shown
- [ ] Error handling is implemented
- [ ] Placeholder is translated
- [ ] Filter/search works if needed

### 5. Translation Keys Verification
- [ ] Scan all components for hardcoded text
- [ ] Verify all translation keys exist in `ar.json`
- [ ] Verify all translation keys exist in `en.json`
- [ ] Check for missing translation keys
- [ ] Verify translation key naming convention (MODULE.SECTION.KEY)

### 6. Screen/Route Accessibility
- [ ] Test all routes in `app.routes.ts`
- [ ] Verify no 404 errors
- [ ] Check component loads data on init
- [ ] Verify ChangeDetectorRef is used for async operations

---

## MEDIUM Priority

### 7. Component Structure Improvements
- [ ] Verify ChangeDetectorRef usage in all components with async operations
- [ ] Check error handling patterns
- [ ] Verify loading states
- [ ] Check component lifecycle hooks

### 8. UI/UX Improvements
- [ ] Verify consistent styling
- [ ] Check responsive design
- [ ] Verify accessibility features
- [ ] Check form field labels and placeholders

---

## LOW Priority

### 9. Code Quality
- [ ] Remove TODO comments
- [ ] Code cleanup
- [ ] Documentation improvements

---

## Implementation Strategy

### Phase 1: Critical Issues (Start Here)
1. Fix API compatibility (remove businessId from inputs)
2. Verify all components exist
3. Fix broken routes/components

### Phase 2: High Priority
1. Complete form verification
2. Fix dropdown data loading
3. Fix translation keys
4. Test all screens

### Phase 3: Medium/Low Priority
1. UI/UX improvements
2. Code cleanup
3. Documentation

---

## Testing Checklist

For each component:
- [ ] Component loads without errors
- [ ] Data loads correctly (if applicable)
- [ ] Forms submit correctly (if applicable)
- [ ] Forms validate correctly (if applicable)
- [ ] Dropdowns populate correctly (if applicable)
- [ ] Translations work correctly
- [ ] Error messages display correctly
- [ ] Loading states display correctly
- [ ] Navigation works correctly

---

## Notes

- Backend API changes: All routers now get `businessId` from context, not from input
- Translation files are large (3000+ lines) - need systematic verification
- Many components use tRPC client - need to verify all calls match backend
- Some components may have incomplete forms - need to verify all fields

---

## Estimated Time

- **Critical**: 4-6 hours
- **High**: 8-12 hours
- **Medium**: 4-6 hours
- **Low**: 2-4 hours
- **Total**: 18-28 hours


#!/usr/bin/env ts-node

/**
 * Script to verify tenant strategy compliance in API routers
 * Checks for:
 * - getBusinessId usage
 * - businessId in input schemas (should not be required)
 * - businessId filtering in queries
 * - Ownership verification in mutations
 */

import * as fs from 'fs';
import * as path from 'path';
import * as glob from 'glob';

interface VerificationResult {
  router: string;
  hasGetBusinessId: boolean;
  businessIdInInputs: string[];
  missingBusinessIdFilter: string[];
  missingOwnershipVerification: string[];
  issues: string[];
}

const routersPath = path.join(__dirname, '../apps/api/src/app/trpc/routers');
const routerFiles = glob.sync('*.router.ts', { cwd: routersPath });

const results: VerificationResult[] = [];

routerFiles.forEach((file) => {
  const filePath = path.join(routersPath, file);
  const content = fs.readFileSync(filePath, 'utf-8');
  const routerName = file.replace('.router.ts', '');

  const result: VerificationResult = {
    router: routerName,
    hasGetBusinessId: false,
    businessIdInInputs: [],
    missingBusinessIdFilter: [],
    missingOwnershipVerification: [],
    issues: [],
  };

  // Check for getBusinessId helper
  if (content.includes('getBusinessId') || content.includes('async function getBusinessId')) {
    result.hasGetBusinessId = true;
  } else {
    result.issues.push('Missing getBusinessId helper function');
  }

  // Check for businessId in input schemas (should not be required)
  const inputRegex = /\.input\s*\(\s*[^)]*businessId[^)]*\)/gs;
  const inputMatches = content.match(inputRegex);
  if (inputMatches) {
    inputMatches.forEach((match) => {
      // Check if it's required (not optional)
      if (!match.includes('optional()') && !match.includes('.optional')) {
        result.businessIdInInputs.push(match.substring(0, 100));
        result.issues.push('businessId is required in input schema (should be derived from user context)');
      }
    });
  }

  // Check for findAll queries without businessId filter
  const findAllRegex = /findAll[^}]*\.query[^}]*\{[^}]*await[^}]*\.findMany[^}]*where:\s*\{[^}]*\}/gs;
  const findAllMatches = content.match(findAllRegex);
  if (findAllMatches) {
    findAllMatches.forEach((match) => {
      if (!match.includes('businessId') && !match.includes('getBusinessId')) {
        result.missingBusinessIdFilter.push('findAll query');
        result.issues.push('findAll query missing businessId filter');
      }
    });
  }

  // Check for update/delete mutations without ownership verification
  const updateRegex = /\.update[^}]*where:\s*\{[^}]*id:[^}]*\}/gs;
  const updateMatches = content.match(updateRegex);
  if (updateMatches) {
    updateMatches.forEach((match) => {
      if (!match.includes('businessId') && !match.includes('getBusinessId')) {
        result.missingOwnershipVerification.push('update');
        result.issues.push('Update mutation missing businessId ownership verification');
      }
    });
  }

  const deleteRegex = /\.delete[^}]*where:\s*\{[^}]*id:[^}]*\}/gs;
  const deleteMatches = content.match(deleteRegex);
  if (deleteMatches) {
    deleteMatches.forEach((match) => {
      if (!match.includes('businessId') && !match.includes('getBusinessId')) {
        result.missingOwnershipVerification.push('delete');
        result.issues.push('Delete mutation missing businessId ownership verification');
      }
    });
  }

  results.push(result);
});

// Generate report
const report: string[] = [];
report.push('# API Tenant Strategy Verification Report');
report.push('');
report.push(`Generated: ${new Date().toISOString()}`);
report.push('');
report.push('## Summary');
report.push('');

const compliant = results.filter((r) => r.issues.length === 0).length;
const nonCompliant = results.filter((r) => r.issues.length > 0).length;

report.push(`- **Total Routers**: ${results.length}`);
report.push(`- **Compliant**: ${compliant}`);
report.push(`- **Non-Compliant**: ${nonCompliant}`);
report.push('');

report.push('## Results');
report.push('');

results.forEach((result) => {
  report.push(`### ${result.router}.router.ts`);
  report.push('');
  
  if (result.issues.length === 0) {
    report.push('✅ **Fully Compliant**');
  } else {
    report.push('⚠️ **Issues Found**:');
    result.issues.forEach((issue) => {
      report.push(`- ${issue}`);
    });
  }
  
  report.push('');
  report.push(`- Has getBusinessId: ${result.hasGetBusinessId ? '✅' : '❌'}`);
  report.push(`- businessId in inputs: ${result.businessIdInInputs.length > 0 ? '⚠️' : '✅'}`);
  report.push(`- Missing businessId filters: ${result.missingBusinessIdFilter.length}`);
  report.push(`- Missing ownership verification: ${result.missingOwnershipVerification.length}`);
  report.push('');
});

// Write report
const reportPath = path.join(__dirname, '../TENANT_STRATEGY_API_VERIFICATION_AUTO.md');
fs.writeFileSync(reportPath, report.join('\n'));
console.log(`✅ Report generated: ${reportPath}`);
console.log(`📊 Analyzed ${results.length} routers`);
console.log(`✅ Compliant: ${compliant}`);
console.log(`⚠️ Non-Compliant: ${nonCompliant}`);


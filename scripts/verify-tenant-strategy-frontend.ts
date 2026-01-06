#!/usr/bin/env ts-node

/**
 * Script to verify tenant strategy compliance in frontend components
 * Checks for:
 * - Hardcoded businessId/branchId values
 * - businessId/branchId in tRPC calls
 * - ContextService usage
 */

import * as fs from 'fs';
import * as path from 'path';
import * as glob from 'glob';

interface VerificationResult {
  component: string;
  hasContextService: boolean;
  hardcodedBusinessId: string[];
  businessIdInApiCalls: string[];
  issues: string[];
}

const componentsPath = path.join(__dirname, '../apps/web/src/app/features');
const componentFiles = glob.sync('**/*.component.ts', { cwd: componentsPath });

const results: VerificationResult[] = [];

componentFiles.forEach((file) => {
  const filePath = path.join(componentsPath, file);
  const content = fs.readFileSync(filePath, 'utf-8');
  const componentName = path.basename(file, '.component.ts');

  const result: VerificationResult = {
    component: componentName,
    hasContextService: false,
    hardcodedBusinessId: [],
    businessIdInApiCalls: [],
    issues: [],
  };

  // Check for ContextService usage
  if (content.includes('ContextService') || content.includes('contextService')) {
    result.hasContextService = true;
  }

  // Check for hardcoded businessId (UUID pattern)
  const hardcodedRegex = /businessId\s*[:=]\s*['"]([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})['"]/gi;
  const hardcodedMatches = content.match(hardcodedRegex);
  if (hardcodedMatches) {
    hardcodedMatches.forEach((match) => {
      result.hardcodedBusinessId.push(match);
      result.issues.push(`Hardcoded businessId found: ${match.substring(0, 50)}`);
    });
  }

  // Check for businessId in tRPC calls
  const trpcCallRegex = /\.client\.\w+\.\w+\.(query|mutate)\([^)]*businessId[^)]*\)/gs;
  const trpcMatches = content.match(trpcCallRegex);
  if (trpcMatches) {
    trpcMatches.forEach((match) => {
      // Check if it's from ContextService (acceptable)
      const beforeMatch = content.substring(
        Math.max(0, content.indexOf(match) - 200),
        content.indexOf(match)
      );
      
      if (!beforeMatch.includes('ContextService') && !beforeMatch.includes('contextService')) {
        result.businessIdInApiCalls.push(match.substring(0, 100));
        result.issues.push('businessId passed to API call (backend should derive it)');
      }
    });
  }

  // Check for hardcoded branchId (UUID pattern)
  const hardcodedBranchRegex = /branchId\s*[:=]\s*['"]([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})['"]/gi;
  const hardcodedBranchMatches = content.match(hardcodedBranchRegex);
  if (hardcodedBranchMatches) {
    hardcodedBranchMatches.forEach((match) => {
      result.issues.push(`Hardcoded branchId found: ${match.substring(0, 50)}`);
    });
  }

  if (result.issues.length > 0) {
    results.push(result);
  }
});

// Generate report
const report: string[] = [];
report.push('# Frontend Tenant Strategy Verification Report');
report.push('');
report.push(`Generated: ${new Date().toISOString()}`);
report.push('');
report.push('## Summary');
report.push('');

const withIssues = results.length;
const totalChecked = componentFiles.length;

report.push(`- **Total Components Checked**: ${totalChecked}`);
report.push(`- **Components with Issues**: ${withIssues}`);
report.push(`- **Components without Issues**: ${totalChecked - withIssues}`);
report.push('');

if (withIssues > 0) {
  report.push('## Components with Issues');
  report.push('');

  results.forEach((result) => {
    report.push(`### ${result.component}`);
    report.push('');
    report.push(`- Has ContextService: ${result.hasContextService ? '✅' : '❌'}`);
    report.push(`- Hardcoded businessId: ${result.hardcodedBusinessId.length > 0 ? '⚠️' : '✅'}`);
    report.push(`- businessId in API calls: ${result.businessIdInApiCalls.length > 0 ? '⚠️' : '✅'}`);
    report.push('');
    
    if (result.issues.length > 0) {
      report.push('**Issues**:');
      result.issues.forEach((issue) => {
        report.push(`- ${issue}`);
      });
      report.push('');
    }
  });
} else {
  report.push('✅ **All components are compliant!**');
  report.push('');
}

// Write report
const reportPath = path.join(__dirname, '../TENANT_STRATEGY_FRONTEND_VERIFICATION_AUTO.md');
fs.writeFileSync(reportPath, report.join('\n'));
console.log(`✅ Report generated: ${reportPath}`);
console.log(`📊 Analyzed ${totalChecked} components`);
console.log(`⚠️ Components with issues: ${withIssues}`);


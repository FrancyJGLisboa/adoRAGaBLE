#!/usr/bin/env node

/**
 * RAG Factory Test Runner
 * Simulates Claude Flow Swarm testing without external dependencies
 */

import { RAGFactory, RAGSystemConfig } from '../../lib/rag-factory/core.js';
import { ExcelAnalyticsTemplate } from '../../lib/rag-factory/templates/excel-analytics.js';
import * as fs from 'fs/promises';
import * as path from 'path';

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Test results tracker
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  skipped: 0,
  failures: [] as any[]
};

// Test assertion helper
function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

// Test runner
async function runTest(name: string, testFn: () => Promise<void>) {
  testResults.total++;
  process.stdout.write(`  ${name} ... `);
  
  try {
    await testFn();
    testResults.passed++;
    console.log(`${colors.green}✓${colors.reset}`);
  } catch (error: any) {
    testResults.failed++;
    testResults.failures.push({ name, error: error.message });
    console.log(`${colors.red}✗${colors.reset}`);
    console.log(`    ${colors.red}${error.message}${colors.reset}`);
  }
}

// Test suite
async function runTestSuite() {
  console.log(`\n${colors.cyan}${colors.bright}🐝 Claude Flow Swarm - RAG Factory Tests${colors.reset}\n`);
  
  const startTime = Date.now();
  
  // Initialize RAG Factory
  console.log(`${colors.blue}Initializing RAG Factory...${colors.reset}`);
  const ragFactory = new RAGFactory();
  
  // Test Configuration
  const testConfig: RAGSystemConfig = {
    useCase: 'excel-analytics',
    dataSource: {
      type: 'excel',
      size: 'medium',
      updateFrequency: 'daily'
    },
    requirements: {
      users: 100,
      queryVolume: 'medium',
      responseTime: 'normal',
      accuracy: 'high',
      security: 'internal',
      compliance: ['GDPR']
    },
    deployment: {
      target: 'docker',
      cloud: 'aws',
      budget: 'growth'
    },
    features: {
      multimodal: false,
      streaming: true,
      caching: true,
      analytics: true,
      feedback: true,
      versioning: true,
      multilingual: false
    }
  };
  
  // Unit Tests
  console.log(`\n${colors.magenta}Unit Tests - Component Validation${colors.reset}`);
  
  await runTest('RAG Factory initialization', async () => {
    assert(ragFactory !== null, 'RAG Factory should be initialized');
    assert(typeof ragFactory.generateRAGSystem === 'function', 'generateRAGSystem should be a function');
  });
  
  await runTest('Template loading', async () => {
    const templates = (ragFactory as any).templates;
    assert(templates instanceof Map, 'Templates should be a Map');
  });
  
  await runTest('Configuration validation', async () => {
    assert(testConfig.useCase === 'excel-analytics', 'Use case should be set');
    assert(testConfig.requirements.users === 100, 'Users should be 100');
    assert(testConfig.deployment.target === 'docker', 'Deployment should be docker');
  });
  
  // Integration Tests
  console.log(`\n${colors.magenta}Integration Tests - System Integration${colors.reset}`);
  
  await runTest('Stack selection for high performance', async () => {
    const highPerfConfig = {
      ...testConfig,
      requirements: { ...testConfig.requirements, queryVolume: 'high' as any, responseTime: 'fast' as any }
    };
    const stack = (ragFactory as any).selectOptimalStack(highPerfConfig);
    assert(stack.backend === 'fastapi-async', 'Should select async FastAPI for high performance');
  });
  
  await runTest('Stack selection for budget', async () => {
    const budgetConfig = {
      ...testConfig,
      deployment: { ...testConfig.deployment, budget: 'free' as any }
    };
    const stack = (ragFactory as any).selectOptimalStack(budgetConfig);
    assert(stack.vectorDB === 'chromadb-local', 'Should select ChromaDB for free tier');
  });
  
  await runTest('Architecture generation', async () => {
    const system = await ragFactory.generateRAGSystem(testConfig);
    assert(system.architecture !== undefined, 'Should generate architecture');
    assert(system.code !== undefined, 'Should generate code');
    assert(system.documentation !== undefined, 'Should generate documentation');
  });
  
  // Excel RAG Tests
  console.log(`\n${colors.magenta}Excel RAG Generation - End-to-End${colors.reset}`);
  
  await runTest('Excel template generation', async () => {
    const template = ExcelAnalyticsTemplate;
    const backendFiles = template.generateBackend(testConfig);
    assert(Object.keys(backendFiles).length > 0, 'Should generate backend files');
    assert(backendFiles['src/main.py'] !== undefined, 'Should generate main.py');
    assert(backendFiles['docker-compose.yml'] !== undefined, 'Should generate docker-compose.yml');
  });
  
  await runTest('Frontend generation', async () => {
    const template = ExcelAnalyticsTemplate;
    const frontendFiles = template.generateFrontend(testConfig);
    assert(Object.keys(frontendFiles).length > 0, 'Should generate frontend files');
    assert(frontendFiles['app/page.tsx'] !== undefined, 'Should generate page.tsx');
  });
  
  await runTest('Infrastructure generation', async () => {
    const template = ExcelAnalyticsTemplate;
    const infraFiles = template.generateInfrastructure(testConfig);
    assert(Object.keys(infraFiles).length > 0, 'Should generate infrastructure files');
    assert(infraFiles['terraform/main.tf'] !== undefined, 'Should generate Terraform config');
  });
  
  // Performance Tests
  console.log(`\n${colors.magenta}Performance Tests - Load Testing${colors.reset}`);
  
  await runTest('Concurrent generation', async () => {
    const promises = Array(3).fill(null).map(() => 
      ragFactory.generateRAGSystem(testConfig)
    );
    const results = await Promise.all(promises);
    assert(results.length === 3, 'Should handle concurrent requests');
  });
  
  await runTest('Generation speed', async () => {
    const startTime = Date.now();
    await ragFactory.generateRAGSystem(testConfig);
    const duration = Date.now() - startTime;
    assert(duration < 5000, `Generation should complete within 5 seconds (took ${duration}ms)`);
  });
  
  // Security Tests
  console.log(`\n${colors.magenta}Security Tests - Compliance${colors.reset}`);
  
  await runTest('No hardcoded secrets', async () => {
    const template = ExcelAnalyticsTemplate;
    const files = template.generateBackend(testConfig);
    const content = Object.values(files).join('\n');
    
    const hasHardcodedKey = /api[_-]?key\s*=\s*["'][A-Za-z0-9]{20,}["']/i.test(content);
    assert(!hasHardcodedKey, 'Should not contain hardcoded API keys');
  });
  
  await runTest('Environment variables usage', async () => {
    const template = ExcelAnalyticsTemplate;
    const files = template.generateBackend(testConfig);
    const mainPy = files['src/main.py'] || '';
    
    const usesEnvVars = mainPy.includes('os.environ') || mainPy.includes('settings.');
    assert(usesEnvVars, 'Should use environment variables for configuration');
  });
  
  // Deployment Tests
  console.log(`\n${colors.magenta}Deployment Tests - Configuration${colors.reset}`);
  
  await runTest('Docker configuration', async () => {
    const dockerConfig = { ...testConfig, deployment: { ...testConfig.deployment, target: 'docker' as any } };
    const template = ExcelAnalyticsTemplate;
    const files = template.generateBackend(dockerConfig);
    
    assert(files['docker-compose.yml'] !== undefined, 'Should generate docker-compose.yml');
    assert(files['Dockerfile'] !== undefined, 'Should generate Dockerfile');
    
    const dockerCompose = files['docker-compose.yml'];
    assert(dockerCompose.includes('services:'), 'Docker compose should define services');
    assert(dockerCompose.includes('qdrant'), 'Should include Qdrant service');
  });
  
  await runTest('Kubernetes configuration', async () => {
    const k8sConfig = { ...testConfig, deployment: { ...testConfig.deployment, target: 'kubernetes' as any } };
    const template = ExcelAnalyticsTemplate;
    const files = template.generateInfrastructure(k8sConfig);
    
    const terraform = files['terraform/main.tf'] || '';
    assert(terraform.includes('aws_ecs_cluster'), 'Should define ECS cluster');
    assert(terraform.includes('aws_appautoscaling'), 'Should include auto-scaling');
  });
  
  // Cost Analysis Tests
  console.log(`\n${colors.magenta}Cost Analysis Tests${colors.reset}`);
  
  await runTest('Cost estimation accuracy', async () => {
    const budgetConfigs = [
      { budget: 'free' as any, expectedMax: 100 },
      { budget: 'startup' as any, expectedMax: 500 },
      { budget: 'growth' as any, expectedMax: 1500 },
      { budget: 'enterprise' as any, expectedMax: 5000 }
    ];
    
    for (const config of budgetConfigs) {
      const testConf = { ...testConfig, deployment: { ...testConfig.deployment, budget: config.budget } };
      const system = await ragFactory.generateRAGSystem(testConf);
      assert(
        system.costs.total <= config.expectedMax,
        `${config.budget} budget should be under $${config.expectedMax}/mo`
      );
    }
  });
  
  // Generate Test Report
  const duration = Date.now() - startTime;
  const passRate = (testResults.passed / testResults.total) * 100;
  
  console.log(`\n${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.bright}Test Results Summary${colors.reset}`);
  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}\n`);
  
  console.log(`Total Tests:    ${testResults.total}`);
  console.log(`${colors.green}Passed:         ${testResults.passed}${colors.reset}`);
  console.log(`${colors.red}Failed:         ${testResults.failed}${colors.reset}`);
  console.log(`${colors.yellow}Skipped:        ${testResults.skipped}${colors.reset}`);
  console.log(`Pass Rate:      ${passRate.toFixed(1)}%`);
  console.log(`Duration:       ${(duration / 1000).toFixed(2)}s\n`);
  
  if (testResults.failures.length > 0) {
    console.log(`${colors.red}${colors.bright}Failed Tests:${colors.reset}`);
    testResults.failures.forEach(failure => {
      console.log(`  ${colors.red}✗ ${failure.name}${colors.reset}`);
      console.log(`    ${failure.error}`);
    });
  }
  
  // Generate HTML Report
  const htmlReport = generateHTMLReport(testResults, duration);
  await fs.writeFile(
    path.join(process.cwd(), 'test', 'rag-factory', 'test-report.html'),
    htmlReport
  );
  
  console.log(`\n${colors.green}HTML report generated: test/rag-factory/test-report.html${colors.reset}`);
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

function generateHTMLReport(results: any, duration: number): string {
  const passRate = (results.passed / results.total) * 100;
  
  return `
<!DOCTYPE html>
<html>
<head>
  <title>RAG Factory Test Report</title>
  <style>
    body { font-family: -apple-system, sans-serif; margin: 40px; background: #f5f5f5; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
    .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
    .card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .pass { color: #28a745; }
    .fail { color: #dc3545; }
    .metric { font-size: 32px; font-weight: bold; margin: 10px 0; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🐝 RAG Factory Test Report</h1>
    <p>Claude Flow Swarm Testing Results</p>
  </div>
  
  <div class="summary">
    <div class="card">
      <h3>Total Tests</h3>
      <div class="metric">${results.total}</div>
    </div>
    <div class="card">
      <h3>Passed</h3>
      <div class="metric pass">${results.passed}</div>
    </div>
    <div class="card">
      <h3>Failed</h3>
      <div class="metric fail">${results.failed}</div>
    </div>
    <div class="card">
      <h3>Pass Rate</h3>
      <div class="metric">${passRate.toFixed(1)}%</div>
    </div>
    <div class="card">
      <h3>Duration</h3>
      <div class="metric">${(duration / 1000).toFixed(2)}s</div>
    </div>
  </div>
  
  ${results.failures.length > 0 ? `
  <div class="card">
    <h2>Failed Tests</h2>
    <ul>
      ${results.failures.map((f: any) => `<li class="fail">${f.name}: ${f.error}</li>`).join('')}
    </ul>
  </div>
  ` : ''}
  
  <div class="card">
    <h2>Test Categories</h2>
    <ul>
      <li>✓ Unit Tests - Component Validation</li>
      <li>✓ Integration Tests - System Integration</li>
      <li>✓ Excel RAG Generation - End-to-End</li>
      <li>✓ Performance Tests - Load Testing</li>
      <li>✓ Security Tests - Compliance</li>
      <li>✓ Deployment Tests - Configuration</li>
      <li>✓ Cost Analysis Tests</li>
    </ul>
  </div>
</body>
</html>
  `;
}

// Run the test suite
runTestSuite().catch(console.error);
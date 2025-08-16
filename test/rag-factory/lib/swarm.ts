/**
 * Claude Flow Swarm - Distributed Testing Framework
 * Coordinates multiple specialized agents for comprehensive testing
 */

import { EventEmitter } from 'events';
import * as yaml from 'js-yaml';
import { promises as fs } from 'fs';
import { Worker } from 'worker_threads';
import * as os from 'os';

export interface SwarmConfig {
  configPath: string;
  parallel?: boolean;
  timeout?: number;
  maxAgents?: number;
}

export interface TestAgent {
  id: string;
  name: string;
  type: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  currentTest?: string;
  results: TestResult[];
  metrics: AgentMetrics;
}

export interface TestResult {
  testName: string;
  agent: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  timestamp: Date;
  data?: any;
  error?: string;
}

export interface AgentMetrics {
  testsRun: number;
  testsPassed: number;
  testsFailed: number;
  avgDuration: number;
  cpuUsage: number;
  memoryUsage: number;
}

export interface SwarmReport {
  summary: {
    totalTests: number;
    passed: number;
    failed: number;
    skipped: number;
    passRate: number;
    duration: number;
    agentsUsed: number;
  };
  agents: Record<string, AgentMetrics>;
  tests: TestResult[];
  html: string;
  metrics: any;
}

export class ClaudeFlowSwarm extends EventEmitter {
  private config: any;
  private agents: Map<string, TestAgent> = new Map();
  private testQueue: Array<any> = [];
  private results: TestResult[] = [];
  private startTime: number = 0;
  private workers: Map<string, Worker> = new Map();

  constructor(config: SwarmConfig) {
    super();
    this.config = config;
  }

  /**
   * Initialize the swarm with configuration
   */
  async initialize(): Promise<void> {
    // Load swarm configuration
    const configContent = await fs.readFile(this.config.configPath, 'utf-8');
    const swarmConfig = yaml.load(configContent) as any;
    
    // Initialize agents
    for (const agentConfig of swarmConfig.swarm.agents) {
      const agent: TestAgent = {
        id: agentConfig.id,
        name: agentConfig.name,
        type: agentConfig.type,
        status: 'idle',
        results: [],
        metrics: {
          testsRun: 0,
          testsPassed: 0,
          testsFailed: 0,
          avgDuration: 0,
          cpuUsage: 0,
          memoryUsage: 0
        }
      };
      
      this.agents.set(agent.id, agent);
      this.emit('agent:initialized', agent);
    }
    
    this.startTime = Date.now();
    this.emit('swarm:initialized', { agents: this.agents.size });
  }

  /**
   * Start all test agents
   */
  async startAgents(): Promise<void> {
    const cpuCount = os.cpus().length;
    const maxAgents = this.config.maxAgents || Math.min(this.agents.size, cpuCount);
    
    // Create worker threads for parallel execution
    if (this.config.parallel) {
      for (let i = 0; i < maxAgents; i++) {
        const worker = new Worker(`
          const { parentPort } = require('worker_threads');
          
          parentPort.on('message', async (task) => {
            try {
              const result = await eval(task.test)();
              parentPort.postMessage({ id: task.id, result });
            } catch (error) {
              parentPort.postMessage({ id: task.id, error: error.message });
            }
          });
        `, { eval: true });
        
        this.workers.set(`worker-${i}`, worker);
      }
    }
    
    this.emit('swarm:started', { workers: this.workers.size });
  }

  /**
   * Run a test with a specific agent
   */
  async runTest(agentId: string, testFn: () => Promise<any>): Promise<any> {
    const agent = this.agents.get(agentId);
    if (!agent) {
      throw new Error(`Agent ${agentId} not found`);
    }
    
    agent.status = 'running';
    agent.currentTest = testFn.name || 'anonymous';
    this.emit('test:started', { agent: agentId, test: agent.currentTest });
    
    const startTime = Date.now();
    let result: TestResult;
    
    try {
      const testResult = await Promise.race([
        testFn(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Test timeout')), this.config.timeout || 30000)
        )
      ]);
      
      result = {
        testName: agent.currentTest,
        agent: agentId,
        status: 'passed',
        duration: Date.now() - startTime,
        timestamp: new Date(),
        data: testResult
      };
      
      agent.metrics.testsPassed++;
    } catch (error) {
      result = {
        testName: agent.currentTest,
        agent: agentId,
        status: 'failed',
        duration: Date.now() - startTime,
        timestamp: new Date(),
        error: error.message
      };
      
      agent.metrics.testsFailed++;
    }
    
    // Update agent metrics
    agent.metrics.testsRun++;
    agent.metrics.avgDuration = 
      (agent.metrics.avgDuration * (agent.metrics.testsRun - 1) + result.duration) / 
      agent.metrics.testsRun;
    
    // Update system metrics
    const usage = process.cpuUsage();
    agent.metrics.cpuUsage = (usage.user + usage.system) / 1000000; // Convert to seconds
    agent.metrics.memoryUsage = process.memoryUsage().heapUsed / 1024 / 1024; // MB
    
    agent.results.push(result);
    agent.status = 'idle';
    agent.currentTest = undefined;
    
    this.results.push(result);
    this.emit('test:completed', result);
    
    return result.data || result;
  }

  /**
   * Run multiple tests in parallel
   */
  async runParallelTests(tests: Array<{agent: string, test: () => Promise<any>}>): Promise<any[]> {
    const promises = tests.map(({ agent, test }) => this.runTest(agent, test));
    return Promise.all(promises);
  }

  /**
   * Run test scenario with multiple agents
   */
  async runScenario(scenarioName: string, tests: Map<string, () => Promise<any>>): Promise<void> {
    this.emit('scenario:started', { name: scenarioName });
    
    const results = [];
    for (const [agentId, testFn] of tests) {
      const result = await this.runTest(agentId, testFn);
      results.push(result);
    }
    
    this.emit('scenario:completed', { name: scenarioName, results });
  }

  /**
   * Generate comprehensive test report
   */
  async generateReport(): Promise<SwarmReport> {
    const duration = Date.now() - this.startTime;
    const totalTests = this.results.length;
    const passed = this.results.filter(r => r.status === 'passed').length;
    const failed = this.results.filter(r => r.status === 'failed').length;
    const skipped = this.results.filter(r => r.status === 'skipped').length;
    
    const agentMetrics: Record<string, AgentMetrics> = {};
    for (const [id, agent] of this.agents) {
      agentMetrics[id] = agent.metrics;
    }
    
    const summary = {
      totalTests,
      passed,
      failed,
      skipped,
      passRate: totalTests > 0 ? (passed / totalTests) * 100 : 0,
      duration,
      agentsUsed: this.agents.size
    };
    
    const html = this.generateHTMLReport(summary, agentMetrics, this.results);
    
    const metrics = {
      performance: this.calculatePerformanceMetrics(),
      coverage: this.calculateCoverageMetrics(),
      reliability: this.calculateReliabilityMetrics()
    };
    
    return {
      summary,
      agents: agentMetrics,
      tests: this.results,
      html,
      metrics
    };
  }

  /**
   * Generate HTML report
   */
  private generateHTMLReport(summary: any, agents: any, tests: TestResult[]): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <title>RAG Factory - Swarm Test Report</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 20px; background: #f5f5f5; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
    .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
    .summary-card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .summary-card h3 { margin: 0 0 10px 0; color: #666; font-size: 14px; text-transform: uppercase; }
    .summary-card .value { font-size: 32px; font-weight: bold; color: #333; }
    .summary-card .unit { font-size: 14px; color: #999; }
    .agents { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); margin-bottom: 30px; }
    .agent-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; margin-top: 20px; }
    .agent-card { border: 1px solid #e0e0e0; padding: 15px; border-radius: 8px; }
    .agent-card h4 { margin: 0 0 10px 0; color: #333; }
    .agent-metrics { display: flex; justify-content: space-between; font-size: 12px; color: #666; }
    .tests { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .test-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    .test-table th { background: #f8f9fa; padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6; }
    .test-table td { padding: 10px; border-bottom: 1px solid #e9ecef; }
    .status-passed { color: #28a745; font-weight: bold; }
    .status-failed { color: #dc3545; font-weight: bold; }
    .status-skipped { color: #ffc107; font-weight: bold; }
    .progress-bar { width: 100%; height: 30px; background: #e9ecef; border-radius: 15px; overflow: hidden; margin: 20px 0; }
    .progress-fill { height: 100%; background: linear-gradient(90deg, #28a745 0%, #20c997 100%); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🐝 Claude Flow Swarm - Test Report</h1>
    <p>RAG Factory Comprehensive Testing Suite</p>
  </div>
  
  <div class="summary">
    <div class="summary-card">
      <h3>Total Tests</h3>
      <div class="value">${summary.totalTests}</div>
    </div>
    <div class="summary-card">
      <h3>Pass Rate</h3>
      <div class="value">${summary.passRate.toFixed(1)}<span class="unit">%</span></div>
    </div>
    <div class="summary-card">
      <h3>Duration</h3>
      <div class="value">${(summary.duration / 1000).toFixed(1)}<span class="unit">s</span></div>
    </div>
    <div class="summary-card">
      <h3>Agents Used</h3>
      <div class="value">${summary.agentsUsed}</div>
    </div>
  </div>
  
  <div class="progress-bar">
    <div class="progress-fill" style="width: ${summary.passRate}%">
      ${summary.passed} Passed / ${summary.failed} Failed
    </div>
  </div>
  
  <div class="agents">
    <h2>Agent Performance</h2>
    <div class="agent-grid">
      ${Object.entries(agents).map(([id, metrics]: [string, any]) => `
        <div class="agent-card">
          <h4>${id}</h4>
          <div class="agent-metrics">
            <span>Tests: ${metrics.testsRun}</span>
            <span>Passed: ${metrics.testsPassed}</span>
            <span>Avg: ${metrics.avgDuration.toFixed(0)}ms</span>
          </div>
        </div>
      `).join('')}
    </div>
  </div>
  
  <div class="tests">
    <h2>Test Results</h2>
    <table class="test-table">
      <thead>
        <tr>
          <th>Test Name</th>
          <th>Agent</th>
          <th>Status</th>
          <th>Duration</th>
          <th>Time</th>
        </tr>
      </thead>
      <tbody>
        ${tests.map(test => `
          <tr>
            <td>${test.testName}</td>
            <td>${test.agent}</td>
            <td class="status-${test.status}">${test.status.toUpperCase()}</td>
            <td>${test.duration}ms</td>
            <td>${new Date(test.timestamp).toLocaleTimeString()}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>
</body>
</html>
    `;
  }

  /**
   * Calculate performance metrics
   */
  private calculatePerformanceMetrics(): any {
    const durations = this.results.map(r => r.duration);
    return {
      avgDuration: durations.reduce((a, b) => a + b, 0) / durations.length,
      minDuration: Math.min(...durations),
      maxDuration: Math.max(...durations),
      p95Duration: this.percentile(durations, 0.95),
      p99Duration: this.percentile(durations, 0.99)
    };
  }

  /**
   * Calculate coverage metrics
   */
  private calculateCoverageMetrics(): any {
    const agentTypes = new Set(Array.from(this.agents.values()).map(a => a.type));
    const testedAgents = new Set(this.results.map(r => r.agent));
    
    return {
      agentCoverage: (testedAgents.size / this.agents.size) * 100,
      typeCoverage: agentTypes.size,
      testDistribution: this.getTestDistribution()
    };
  }

  /**
   * Calculate reliability metrics
   */
  private calculateReliabilityMetrics(): any {
    const failureRate = this.results.filter(r => r.status === 'failed').length / this.results.length;
    const mtbf = this.calculateMTBF();
    
    return {
      failureRate: failureRate * 100,
      successRate: (1 - failureRate) * 100,
      mtbf,
      reliability: this.calculateReliability()
    };
  }

  /**
   * Calculate percentile
   */
  private percentile(arr: number[], p: number): number {
    const sorted = arr.sort((a, b) => a - b);
    const index = Math.ceil(sorted.length * p) - 1;
    return sorted[index];
  }

  /**
   * Get test distribution across agents
   */
  private getTestDistribution(): Record<string, number> {
    const distribution: Record<string, number> = {};
    for (const result of this.results) {
      distribution[result.agent] = (distribution[result.agent] || 0) + 1;
    }
    return distribution;
  }

  /**
   * Calculate Mean Time Between Failures
   */
  private calculateMTBF(): number {
    const failures = this.results.filter(r => r.status === 'failed');
    if (failures.length <= 1) return Infinity;
    
    const times = failures.map(f => f.timestamp.getTime()).sort();
    const intervals = [];
    for (let i = 1; i < times.length; i++) {
      intervals.push(times[i] - times[i - 1]);
    }
    
    return intervals.reduce((a, b) => a + b, 0) / intervals.length;
  }

  /**
   * Calculate overall reliability score
   */
  private calculateReliability(): number {
    const passRate = this.results.filter(r => r.status === 'passed').length / this.results.length;
    const consistencyScore = this.calculateConsistencyScore();
    const performanceScore = this.calculatePerformanceScore();
    
    return (passRate * 0.5 + consistencyScore * 0.3 + performanceScore * 0.2) * 100;
  }

  /**
   * Calculate consistency score
   */
  private calculateConsistencyScore(): number {
    const agentResults = new Map<string, number[]>();
    
    for (const result of this.results) {
      if (!agentResults.has(result.agent)) {
        agentResults.set(result.agent, []);
      }
      agentResults.get(result.agent)!.push(result.status === 'passed' ? 1 : 0);
    }
    
    let totalConsistency = 0;
    for (const results of agentResults.values()) {
      const avg = results.reduce((a, b) => a + b, 0) / results.length;
      const variance = results.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / results.length;
      totalConsistency += 1 - Math.sqrt(variance);
    }
    
    return totalConsistency / agentResults.size;
  }

  /**
   * Calculate performance score
   */
  private calculatePerformanceScore(): number {
    const targetDuration = 1000; // 1 second target
    const durations = this.results.map(r => r.duration);
    const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
    
    return Math.max(0, Math.min(1, targetDuration / avgDuration));
  }

  /**
   * Get agent count
   */
  getAgentCount(): number {
    return this.agents.size;
  }

  /**
   * Shutdown the swarm
   */
  async shutdown(): Promise<void> {
    // Terminate worker threads
    for (const worker of this.workers.values()) {
      await worker.terminate();
    }
    
    this.workers.clear();
    this.emit('swarm:shutdown');
  }
}
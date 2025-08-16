/**
 * Automated Health Monitoring and Self-Healing
 * Ensures system reliability for non-technical users
 */

export interface HealthCheck {
  name: string;
  status: 'healthy' | 'warning' | 'critical' | 'unknown';
  message: string;
  lastChecked: Date;
  responseTime: number;
  autoHealAttempted?: boolean;
  userMessage?: string;
}

export interface SystemHealth {
  overall: 'healthy' | 'degraded' | 'down';
  score: number; // 0-100
  checks: HealthCheck[];
  recommendations: string[];
  userImpact: string;
}

export class HealthMonitor {
  private checkInterval = 30000; // 30 seconds
  private healingAttempts = new Map<string, number>();
  private maxHealingAttempts = 3;
  private userNotificationCallback?: (message: string, severity: 'info' | 'warning' | 'error') => void;

  constructor(notificationCallback?: (message: string, severity: 'info' | 'warning' | 'error') => void) {
    this.userNotificationCallback = notificationCallback;
    this.startMonitoring();
  }

  /**
   * Start continuous health monitoring
   */
  private startMonitoring(): void {
    setInterval(async () => {
      const health = await this.performHealthCheck();
      await this.handleHealthIssues(health);
    }, this.checkInterval);

    // Initial check
    setTimeout(() => this.performHealthCheck(), 1000);
  }

  /**
   * Perform comprehensive health check
   */
  async performHealthCheck(): Promise<SystemHealth> {
    const checks: HealthCheck[] = [];

    // Check API endpoints
    checks.push(await this.checkAPIHealth());
    
    // Check file upload functionality
    checks.push(await this.checkFileUploadHealth());
    
    // Check vector database
    checks.push(await this.checkVectorDBHealth());
    
    // Check generation capabilities
    checks.push(await this.checkGenerationHealth());
    
    // Check deployment system
    checks.push(await this.checkDeploymentHealth());
    
    // Check external dependencies
    checks.push(await this.checkExternalDependencies());

    // Calculate overall health
    const healthyCount = checks.filter(c => c.status === 'healthy').length;
    const warningCount = checks.filter(c => c.status === 'warning').length;
    const criticalCount = checks.filter(c => c.status === 'critical').length;

    let overall: 'healthy' | 'degraded' | 'down';
    let score: number;
    let userImpact: string;

    if (criticalCount > 0) {
      overall = 'down';
      score = Math.max(0, 100 - (criticalCount * 40) - (warningCount * 20));
      userImpact = 'Some features may not work properly. We\'re fixing this automatically.';
    } else if (warningCount > 0) {
      overall = 'degraded';
      score = Math.max(50, 100 - (warningCount * 15));
      userImpact = 'Everything is working, but some responses might be slightly slower.';
    } else {
      overall = 'healthy';
      score = 100;
      userImpact = 'All systems working perfectly!';
    }

    const recommendations = this.generateRecommendations(checks);

    return {
      overall,
      score,
      checks,
      recommendations,
      userImpact
    };
  }

  /**
   * Check API health
   */
  private async checkAPIHealth(): Promise<HealthCheck> {
    const startTime = Date.now();
    
    try {
      const response = await fetch('/api/health', {
        method: 'GET',
        timeout: 5000
      });
      
      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        return {
          name: 'API Service',
          status: responseTime > 2000 ? 'warning' : 'healthy',
          message: responseTime > 2000 ? 'API responding slowly' : 'API responding normally',
          lastChecked: new Date(),
          responseTime,
          userMessage: responseTime > 2000 ? 'Responses might be a bit slow' : 'Everything working smoothly'
        };
      } else {
        return {
          name: 'API Service',
          status: 'critical',
          message: `API returned ${response.status}`,
          lastChecked: new Date(),
          responseTime,
          userMessage: 'Having trouble connecting. We\'re fixing this now.'
        };
      }
    } catch (error) {
      return {
        name: 'API Service',
        status: 'critical',
        message: `API unreachable: ${error.message}`,
        lastChecked: new Date(),
        responseTime: Date.now() - startTime,
        userMessage: 'Service temporarily unavailable. Trying to reconnect...'
      };
    }
  }

  /**
   * Check file upload functionality
   */
  private async checkFileUploadHealth(): Promise<HealthCheck> {
    const startTime = Date.now();
    
    try {
      // Create a small test file
      const testFile = new Blob(['test data'], { type: 'text/plain' });
      const formData = new FormData();
      formData.append('file', testFile, 'health-check.txt');
      
      const response = await fetch('/api/upload-health-check', {
        method: 'POST',
        body: formData,
        timeout: 10000
      });
      
      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        return {
          name: 'File Upload',
          status: 'healthy',
          message: 'File uploads working normally',
          lastChecked: new Date(),
          responseTime,
          userMessage: 'File uploads working perfectly'
        };
      } else {
        return {
          name: 'File Upload',
          status: 'warning',
          message: 'File upload service degraded',
          lastChecked: new Date(),
          responseTime,
          userMessage: 'File uploads might take longer than usual'
        };
      }
    } catch (error) {
      return {
        name: 'File Upload',
        status: 'critical',
        message: `Upload service error: ${error.message}`,
        lastChecked: new Date(),
        responseTime: Date.now() - startTime,
        userMessage: 'File uploads temporarily unavailable. Please try again in a few minutes.'
      };
    }
  }

  /**
   * Check vector database health
   */
  private async checkVectorDBHealth(): Promise<HealthCheck> {
    const startTime = Date.now();
    
    try {
      const response = await fetch('/api/vector-db-health', {
        timeout: 5000
      });
      
      const responseTime = Date.now() - startTime;
      const data = await response.json();
      
      if (data.status === 'healthy') {
        return {
          name: 'Search Database',
          status: 'healthy',
          message: `Database healthy with ${data.documents || 0} documents`,
          lastChecked: new Date(),
          responseTime,
          userMessage: 'Search working perfectly'
        };
      } else {
        return {
          name: 'Search Database',
          status: 'warning',
          message: 'Database performance degraded',
          lastChecked: new Date(),
          responseTime,
          userMessage: 'Searches might be slower than usual'
        };
      }
    } catch (error) {
      return {
        name: 'Search Database',
        status: 'critical',
        message: `Database unreachable: ${error.message}`,
        lastChecked: new Date(),
        responseTime: Date.now() - startTime,
        userMessage: 'Search temporarily unavailable. We\'re working on it!'
      };
    }
  }

  /**
   * Check system generation capabilities
   */
  private async checkGenerationHealth(): Promise<HealthCheck> {
    const startTime = Date.now();
    
    try {
      // Test basic generation with minimal config
      const testConfig = {
        useCase: 'test',
        requirements: { users: 1, queryVolume: 'low' },
        deployment: { target: 'test' }
      };
      
      const response = await fetch('/api/rag-factory/test-generation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testConfig),
        timeout: 15000
      });
      
      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        return {
          name: 'System Generation',
          status: responseTime > 10000 ? 'warning' : 'healthy',
          message: 'Generation system working',
          lastChecked: new Date(),
          responseTime,
          userMessage: responseTime > 10000 ? 
            'System generation might take a bit longer' : 
            'Ready to create your system instantly'
        };
      } else {
        return {
          name: 'System Generation',
          status: 'critical',
          message: 'Generation system error',
          lastChecked: new Date(),
          responseTime,
          userMessage: 'Cannot create new systems right now. We\'re fixing this.'
        };
      }
    } catch (error) {
      return {
        name: 'System Generation',
        status: 'critical',
        message: `Generation error: ${error.message}`,
        lastChecked: new Date(),
        responseTime: Date.now() - startTime,
        userMessage: 'System generation temporarily unavailable'
      };
    }
  }

  /**
   * Check deployment system health
   */
  private async checkDeploymentHealth(): Promise<HealthCheck> {
    const startTime = Date.now();
    
    try {
      const response = await fetch('/api/deployment-health');
      const responseTime = Date.now() - startTime;
      const data = await response.json();
      
      if (data.docker && data.cloud) {
        return {
          name: 'Deployment System',
          status: 'healthy',
          message: 'All deployment options available',
          lastChecked: new Date(),
          responseTime,
          userMessage: 'Ready to deploy your system anywhere'
        };
      } else {
        return {
          name: 'Deployment System',
          status: 'warning',
          message: 'Some deployment options limited',
          lastChecked: new Date(),
          responseTime,
          userMessage: 'Deployment available but might take longer'
        };
      }
    } catch (error) {
      return {
        name: 'Deployment System',
        status: 'critical',
        message: `Deployment system error: ${error.message}`,
        lastChecked: new Date(),
        responseTime: Date.now() - startTime,
        userMessage: 'Cannot deploy systems right now. Generated systems can be downloaded.'
      };
    }
  }

  /**
   * Check external dependencies
   */
  private async checkExternalDependencies(): Promise<HealthCheck> {
    const startTime = Date.now();
    
    try {
      // Check AI providers, cloud services, etc.
      const checks = await Promise.allSettled([
        this.checkAIProviders(),
        this.checkCloudServices(),
        this.checkCDNStatus()
      ]);
      
      const responseTime = Date.now() - startTime;
      const failures = checks.filter(c => c.status === 'rejected').length;
      
      if (failures === 0) {
        return {
          name: 'External Services',
          status: 'healthy',
          message: 'All external services operational',
          lastChecked: new Date(),
          responseTime,
          userMessage: 'All systems connected and working'
        };
      } else if (failures <= 1) {
        return {
          name: 'External Services',
          status: 'warning',
          message: `${failures} external service(s) degraded`,
          lastChecked: new Date(),
          responseTime,
          userMessage: 'Some features might work slower than usual'
        };
      } else {
        return {
          name: 'External Services',
          status: 'critical',
          message: `${failures} external services down`,
          lastChecked: new Date(),
          responseTime,
          userMessage: 'Limited functionality due to external service issues'
        };
      }
    } catch (error) {
      return {
        name: 'External Services',
        status: 'critical',
        message: `External service check failed: ${error.message}`,
        lastChecked: new Date(),
        responseTime: Date.now() - startTime,
        userMessage: 'Connectivity issues detected. Working on resolution.'
      };
    }
  }

  /**
   * Handle health issues with automatic healing
   */
  private async handleHealthIssues(health: SystemHealth): Promise<void> {
    for (const check of health.checks) {
      if (check.status === 'critical' || check.status === 'warning') {
        await this.attemptHealing(check);
      }
    }

    // Notify user of overall system status
    if (health.overall === 'down') {
      this.notifyUser('Some systems are temporarily unavailable. We\'re working on it!', 'error');
    } else if (health.overall === 'degraded') {
      this.notifyUser('Everything is working, but some features might be slower.', 'warning');
    }
  }

  /**
   * Attempt to heal specific issues
   */
  private async attemptHealing(check: HealthCheck): Promise<void> {
    const attemptCount = this.healingAttempts.get(check.name) || 0;
    
    if (attemptCount >= this.maxHealingAttempts) {
      // Max attempts reached, escalate to human support
      this.escalateToSupport(check);
      return;
    }

    this.healingAttempts.set(check.name, attemptCount + 1);
    check.autoHealAttempted = true;

    try {
      switch (check.name) {
        case 'API Service':
          await this.healAPIService();
          break;
        case 'File Upload':
          await this.healFileUpload();
          break;
        case 'Search Database':
          await this.healVectorDB();
          break;
        case 'System Generation':
          await this.healGeneration();
          break;
        case 'Deployment System':
          await this.healDeployment();
          break;
        case 'External Services':
          await this.healExternalServices();
          break;
      }

      this.notifyUser(`Fixed ${check.name} automatically`, 'info');
    } catch (error) {
      console.error(`Failed to heal ${check.name}:`, error);
    }
  }

  /**
   * Healing methods for different services
   */
  private async healAPIService(): Promise<void> {
    // Restart API workers, clear cache, etc.
    await fetch('/api/admin/restart-workers', { method: 'POST' });
  }

  private async healFileUpload(): Promise<void> {
    // Clear upload queue, restart upload service
    await fetch('/api/admin/clear-upload-queue', { method: 'POST' });
  }

  private async healVectorDB(): Promise<void> {
    // Reconnect to vector database, clear cache
    await fetch('/api/admin/reconnect-vectordb', { method: 'POST' });
  }

  private async healGeneration(): Promise<void> {
    // Clear generation cache, restart workers
    await fetch('/api/admin/restart-generation', { method: 'POST' });
  }

  private async healDeployment(): Promise<void> {
    // Restart deployment services
    await fetch('/api/admin/restart-deployment', { method: 'POST' });
  }

  private async healExternalServices(): Promise<void> {
    // Refresh external service connections
    await fetch('/api/admin/refresh-external', { method: 'POST' });
  }

  /**
   * Generate user-friendly recommendations
   */
  private generateRecommendations(checks: HealthCheck[]): string[] {
    const recommendations: string[] = [];
    
    const criticalChecks = checks.filter(c => c.status === 'critical');
    const warningChecks = checks.filter(c => c.status === 'warning');

    if (criticalChecks.length > 0) {
      recommendations.push('Some features are temporarily unavailable. We\'re working on fixes.');
      recommendations.push('You can still browse and plan your system. Full functionality will return shortly.');
    }

    if (warningChecks.length > 0) {
      recommendations.push('Performance may be slower than usual. All features are available.');
    }

    if (checks.some(c => c.name === 'File Upload' && c.status !== 'healthy')) {
      recommendations.push('Try uploading smaller files if you experience issues.');
    }

    if (recommendations.length === 0) {
      recommendations.push('All systems running smoothly! Perfect time to create your RAG system.');
    }

    return recommendations;
  }

  /**
   * Escalate to human support
   */
  private escalateToSupport(check: HealthCheck): void {
    const supportData = {
      issue: check.name,
      status: check.status,
      message: check.message,
      attempts: this.healingAttempts.get(check.name),
      timestamp: new Date().toISOString()
    };

    // Send to support system
    fetch('/api/support/escalate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(supportData)
    });

    this.notifyUser('Our team has been notified and will fix this quickly.', 'info');
  }

  /**
   * Notify user with friendly message
   */
  private notifyUser(message: string, severity: 'info' | 'warning' | 'error'): void {
    if (this.userNotificationCallback) {
      this.userNotificationCallback(message, severity);
    }
  }

  /**
   * Helper methods for external service checks
   */
  private async checkAIProviders(): Promise<void> {
    const response = await fetch('/api/health/ai-providers');
    if (!response.ok) throw new Error('AI providers unavailable');
  }

  private async checkCloudServices(): Promise<void> {
    const response = await fetch('/api/health/cloud-services');
    if (!response.ok) throw new Error('Cloud services unavailable');
  }

  private async checkCDNStatus(): Promise<void> {
    const response = await fetch('/api/health/cdn');
    if (!response.ok) throw new Error('CDN unavailable');
  }

  /**
   * Get current system health
   */
  async getCurrentHealth(): Promise<SystemHealth> {
    return this.performHealthCheck();
  }

  /**
   * Force a healing attempt for a specific service
   */
  async forceHeal(serviceName: string): Promise<boolean> {
    const check = { name: serviceName } as HealthCheck;
    try {
      await this.attemptHealing(check);
      return true;
    } catch {
      return false;
    }
  }
}
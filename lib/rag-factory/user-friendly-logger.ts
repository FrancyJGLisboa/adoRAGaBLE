/**
 * User-Friendly Logging and Debugging System
 * Provides clear insights without technical jargon for non-technical users
 */

export interface UserLog {
  id: string;
  timestamp: Date;
  level: 'info' | 'success' | 'warning' | 'error';
  userMessage: string;
  technicalMessage: string;
  context: string;
  actionSuggested?: string;
  resolved?: boolean;
  supportCode?: string;
}

export interface SystemInsight {
  category: 'performance' | 'usage' | 'errors' | 'optimization';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  recommendation: string;
  metrics?: any;
}

export interface DebugSession {
  id: string;
  startTime: Date;
  userAction: string;
  logs: UserLog[];
  outcome: 'success' | 'error' | 'abandoned';
  diagnostics: SystemDiagnostic[];
}

export interface SystemDiagnostic {
  component: string;
  status: 'healthy' | 'warning' | 'error';
  userFriendlyStatus: string;
  details: any;
  lastChecked: Date;
}

export class UserFriendlyLogger {
  private logs: UserLog[] = [];
  private maxLogs = 1000;
  private currentSession: DebugSession | null = null;
  private onLogCallback?: (log: UserLog) => void;
  private onInsightCallback?: (insight: SystemInsight) => void;

  constructor(
    onLog?: (log: UserLog) => void,
    onInsight?: (insight: SystemInsight) => void
  ) {
    this.onLogCallback = onLog;
    this.onInsightCallback = onInsight;
    this.startDiagnosticMonitoring();
  }

  /**
   * Log events with user-friendly messages
   */
  log(
    level: 'info' | 'success' | 'warning' | 'error',
    userMessage: string,
    technicalMessage: string,
    context: string,
    actionSuggested?: string
  ): UserLog {
    const log: UserLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2)}`,
      timestamp: new Date(),
      level,
      userMessage: this.enhanceUserMessage(userMessage, level),
      technicalMessage,
      context,
      actionSuggested,
      resolved: false,
      supportCode: level === 'error' ? this.generateSupportCode() : undefined
    };

    this.logs.push(log);
    this.cleanupOldLogs();
    
    // Add to current debug session
    if (this.currentSession) {
      this.currentSession.logs.push(log);
    }

    // Trigger callback
    this.onLogCallback?.(log);

    // Generate insights if needed
    this.generateInsights(log);

    return log;
  }

  /**
   * Start a debug session for user actions
   */
  startDebugSession(userAction: string): string {
    const sessionId = `session_${Date.now()}`;
    
    this.currentSession = {
      id: sessionId,
      startTime: new Date(),
      userAction,
      logs: [],
      outcome: 'success',
      diagnostics: []
    };

    this.log('info', 
      `Starting: ${userAction}`, 
      `Debug session started for: ${userAction}`,
      'debug_session'
    );

    return sessionId;
  }

  /**
   * End debug session with outcome
   */
  endDebugSession(outcome: 'success' | 'error' | 'abandoned', summary?: string): void {
    if (!this.currentSession) return;

    this.currentSession.outcome = outcome;
    
    const duration = Date.now() - this.currentSession.startTime.getTime();
    const errorCount = this.currentSession.logs.filter(l => l.level === 'error').length;
    
    let userMessage = '';
    switch (outcome) {
      case 'success':
        userMessage = `✅ ${this.currentSession.userAction} completed successfully in ${this.formatDuration(duration)}`;
        break;
      case 'error':
        userMessage = `❌ ${this.currentSession.userAction} failed. ${errorCount} issue(s) encountered.`;
        break;
      case 'abandoned':
        userMessage = `⏸️ ${this.currentSession.userAction} was cancelled.`;
        break;
    }

    this.log('info', userMessage, summary || 'Debug session ended', 'debug_session');
    
    // Generate session insights
    this.generateSessionInsights(this.currentSession);
    
    this.currentSession = null;
  }

  /**
   * Log file upload progress and issues
   */
  logFileUpload(fileName: string, size: number, status: 'start' | 'progress' | 'success' | 'error', details?: any): void {
    switch (status) {
      case 'start':
        this.log('info', 
          `Uploading "${fileName}" (${this.formatFileSize(size)})`,
          `File upload started: ${fileName}, size: ${size} bytes`,
          'file_upload'
        );
        break;
      
      case 'progress':
        if (details?.percent) {
          this.log('info',
            `Upload ${details.percent}% complete`,
            `Upload progress: ${details.percent}% for ${fileName}`,
            'file_upload'
          );
        }
        break;
      
      case 'success':
        this.log('success',
          `"${fileName}" uploaded successfully! Ready to process.`,
          `File upload completed: ${fileName}`,
          'file_upload'
        );
        break;
      
      case 'error':
        this.log('error',
          `Upload failed for "${fileName}". ${this.getUploadErrorHelp(details?.error)}`,
          `File upload error: ${details?.error?.message || 'Unknown error'}`,
          'file_upload',
          'Try uploading a smaller file or contact support'
        );
        break;
    }
  }

  /**
   * Log RAG system generation progress
   */
  logSystemGeneration(step: string, status: 'start' | 'progress' | 'success' | 'error', details?: any): void {
    const stepMessages = {
      'analyze': 'Analyzing your requirements',
      'design': 'Designing your system architecture',
      'generate': 'Generating backend code',
      'frontend': 'Creating user interface',
      'deploy': 'Setting up cloud infrastructure',
      'test': 'Testing everything works'
    };

    const userStep = stepMessages[step] || step;

    switch (status) {
      case 'start':
        this.log('info',
          `${userStep}...`,
          `System generation step started: ${step}`,
          'system_generation'
        );
        break;
      
      case 'progress':
        this.log('info',
          `${userStep} - ${details?.progress || 'in progress'}`,
          `Generation progress: ${step} - ${details?.progress || 'unknown'}`,
          'system_generation'
        );
        break;
      
      case 'success':
        this.log('success',
          `✅ ${userStep} completed`,
          `Generation step completed: ${step}`,
          'system_generation'
        );
        break;
      
      case 'error':
        this.log('error',
          `Problem with ${userStep.toLowerCase()}. ${this.getGenerationErrorHelp(step, details?.error)}`,
          `Generation error in ${step}: ${details?.error?.message || 'Unknown error'}`,
          'system_generation',
          'We\'re automatically trying again. If this persists, we\'ll help you manually.'
        );
        break;
    }
  }

  /**
   * Log user interactions and outcomes
   */
  logUserInteraction(interaction: string, outcome: 'success' | 'error' | 'help_needed', details?: any): void {
    switch (outcome) {
      case 'success':
        this.log('success',
          `Great! ${interaction} was successful.`,
          `User interaction successful: ${interaction}`,
          'user_interaction'
        );
        break;
      
      case 'error':
        this.log('warning',
          `Having trouble with ${interaction}. ${this.getInteractionHelp(interaction)}`,
          `User interaction issue: ${interaction} - ${details?.error?.message || 'Unknown'}`,
          'user_interaction',
          'Try refreshing the page or contact support'
        );
        break;
      
      case 'help_needed':
        this.log('info',
          `Need help with ${interaction}? Check our tutorials or contact support.`,
          `User requested help: ${interaction}`,
          'user_interaction',
          'View tutorials or contact support'
        );
        break;
    }
  }

  /**
   * Generate system diagnostics
   */
  async generateDiagnostics(): Promise<SystemDiagnostic[]> {
    const diagnostics: SystemDiagnostic[] = [];

    // Check various system components
    const components = [
      'file_upload',
      'system_generation', 
      'vector_database',
      'deployment_system',
      'user_interface'
    ];

    for (const component of components) {
      const diagnostic = await this.checkComponent(component);
      diagnostics.push(diagnostic);
    }

    return diagnostics;
  }

  /**
   * Get user dashboard with insights
   */
  getUserDashboard(): {
    recentActivity: UserLog[];
    systemHealth: string;
    insights: SystemInsight[];
    quickActions: string[];
  } {
    const recentLogs = this.logs
      .slice(-10)
      .reverse()
      .filter(log => log.level !== 'info' || log.context === 'debug_session');

    const errorCount = this.logs.filter(log => 
      log.level === 'error' && 
      !log.resolved &&
      Date.now() - log.timestamp.getTime() < 24 * 60 * 60 * 1000 // Last 24 hours
    ).length;

    const systemHealth = errorCount === 0 ? 
      'All systems running smoothly 🟢' :
      errorCount <= 2 ?
      'Minor issues detected 🟡' :
      'Multiple issues need attention 🔴';

    return {
      recentActivity: recentLogs,
      systemHealth,
      insights: this.getRecentInsights(),
      quickActions: this.getQuickActions()
    };
  }

  /**
   * Search logs with user-friendly filters
   */
  searchLogs(query: {
    level?: string;
    timeRange?: 'hour' | 'day' | 'week';
    context?: string;
    resolved?: boolean;
  }): UserLog[] {
    let filtered = this.logs;

    if (query.level) {
      filtered = filtered.filter(log => log.level === query.level);
    }

    if (query.timeRange) {
      const now = Date.now();
      const ranges = {
        hour: 60 * 60 * 1000,
        day: 24 * 60 * 60 * 1000,
        week: 7 * 24 * 60 * 60 * 1000
      };
      
      const cutoff = now - ranges[query.timeRange];
      filtered = filtered.filter(log => log.timestamp.getTime() > cutoff);
    }

    if (query.context) {
      filtered = filtered.filter(log => log.context === query.context);
    }

    if (query.resolved !== undefined) {
      filtered = filtered.filter(log => log.resolved === query.resolved);
    }

    return filtered.reverse(); // Most recent first
  }

  /**
   * Mark issue as resolved
   */
  markResolved(logId: string, resolution?: string): void {
    const log = this.logs.find(l => l.id === logId);
    if (log) {
      log.resolved = true;
      if (resolution) {
        this.log('success',
          `✅ Issue resolved: ${resolution}`,
          `Resolution for ${logId}: ${resolution}`,
          'resolution'
        );
      }
    }
  }

  /**
   * Export logs for support
   */
  exportForSupport(): {
    summary: string;
    logs: UserLog[];
    diagnostics: SystemDiagnostic[];
    supportCode: string;
  } {
    const supportCode = this.generateSupportCode();
    const recentErrors = this.logs.filter(log => 
      log.level === 'error' && 
      Date.now() - log.timestamp.getTime() < 24 * 60 * 60 * 1000
    );

    const summary = `
Support Request - ${new Date().toISOString()}
Recent errors: ${recentErrors.length}
Total logs: ${this.logs.length}
Active session: ${this.currentSession?.userAction || 'None'}
    `.trim();

    return {
      summary,
      logs: this.logs.slice(-50), // Last 50 logs
      diagnostics: [], // Would be populated by actual diagnostics
      supportCode
    };
  }

  // Private helper methods
  private enhanceUserMessage(message: string, level: string): string {
    const emojis = {
      info: 'ℹ️',
      success: '✅',
      warning: '⚠️',
      error: '❌'
    };

    return `${emojis[level]} ${message}`;
  }

  private generateSupportCode(): string {
    return `SUP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
  }

  private cleanupOldLogs(): void {
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }
  }

  private generateInsights(log: UserLog): void {
    // Generate insights based on log patterns
    if (log.level === 'error' && log.context === 'file_upload') {
      const recentUploadErrors = this.logs.filter(l => 
        l.context === 'file_upload' && 
        l.level === 'error' &&
        Date.now() - l.timestamp.getTime() < 60 * 60 * 1000 // Last hour
      ).length;

      if (recentUploadErrors >= 3) {
        this.onInsightCallback?.({
          category: 'errors',
          title: 'Frequent Upload Issues',
          description: 'Multiple file upload problems detected in the last hour',
          impact: 'medium',
          recommendation: 'Try smaller files or check your internet connection'
        });
      }
    }
  }

  private generateSessionInsights(session: DebugSession): void {
    const duration = Date.now() - session.startTime.getTime();
    const errorCount = session.logs.filter(l => l.level === 'error').length;

    if (session.outcome === 'success' && duration > 5 * 60 * 1000) {
      this.onInsightCallback?.({
        category: 'performance',
        title: 'Slow Operation Detected',
        description: `${session.userAction} took ${this.formatDuration(duration)}`,
        impact: 'low',
        recommendation: 'This is normal for complex operations, but contact support if it happens frequently'
      });
    }

    if (errorCount > 0 && session.outcome === 'success') {
      this.onInsightCallback?.({
        category: 'optimization',
        title: 'Automatic Recovery Success',
        description: `${errorCount} issue(s) were automatically resolved`,
        impact: 'low',
        recommendation: 'Our system successfully handled problems automatically'
      });
    }
  }

  private getUploadErrorHelp(error: any): string {
    if (error?.message?.includes('size')) {
      return 'Try uploading a smaller file (under 100MB).';
    }
    if (error?.message?.includes('network')) {
      return 'Check your internet connection and try again.';
    }
    if (error?.message?.includes('format')) {
      return 'Make sure you\'re uploading an Excel file (.xlsx or .xlsm).';
    }
    return 'Please try again or contact support if the problem continues.';
  }

  private getGenerationErrorHelp(step: string, error: any): string {
    const stepHelp = {
      'analyze': 'There might be an issue with your requirements. Try simplifying your configuration.',
      'design': 'The system design failed. This is usually temporary - we\'re retrying automatically.',
      'generate': 'Code generation hit a snag. We\'re working on it automatically.',
      'frontend': 'UI creation failed. This is often due to high demand - trying again.',
      'deploy': 'Deployment issue detected. We\'re checking cloud services.',
      'test': 'System testing found an issue. We\'re fixing it automatically.'
    };

    return stepHelp[step] || 'An unexpected issue occurred. We\'re working on it.';
  }

  private getInteractionHelp(interaction: string): string {
    const helpMessages = {
      'file selection': 'Make sure you\'re selecting Excel files (.xlsx, .xlsm, or .xls)',
      'configuration': 'Try the recommended settings if you\'re unsure',
      'system creation': 'This process can take a few minutes - please be patient',
      'deployment': 'Deployment usually takes 2-3 minutes to complete'
    };

    return helpMessages[interaction] || 'Please try refreshing the page.';
  }

  private async checkComponent(component: string): Promise<SystemDiagnostic> {
    // Mock implementation - would check actual component health
    return {
      component,
      status: 'healthy',
      userFriendlyStatus: 'Working perfectly',
      details: {},
      lastChecked: new Date()
    };
  }

  private getRecentInsights(): SystemInsight[] {
    // Return recent insights
    return [];
  }

  private getQuickActions(): string[] {
    return [
      'Create new RAG system',
      'Upload Excel file',
      'View tutorials',
      'Contact support'
    ];
  }

  private formatDuration(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    if (seconds < 60) return `${seconds} seconds`;
    
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''}`;
    
    const hours = Math.floor(minutes / 60);
    return `${hours} hour${hours > 1 ? 's' : ''} ${minutes % 60} minutes`;
  }

  private formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${Math.round(bytes / (1024 * 1024))} MB`;
    return `${Math.round(bytes / (1024 * 1024 * 1024))} GB`;
  }

  private startDiagnosticMonitoring(): void {
    // Start background monitoring for proactive insights
    setInterval(async () => {
      const diagnostics = await this.generateDiagnostics();
      // Process diagnostics and generate insights if needed
    }, 5 * 60 * 1000); // Every 5 minutes
  }
}
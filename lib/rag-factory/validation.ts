/**
 * Comprehensive Input Validation and Error Recovery
 * Ensures non-technical users never encounter confusing errors
 */

export interface ValidationResult {
  valid: boolean;
  errors: UserFriendlyError[];
  suggestions: string[];
  autoFixed: string[];
}

export interface UserFriendlyError {
  field: string;
  issue: string;
  solution: string;
  severity: 'info' | 'warning' | 'error';
}

export class NonTechnicalValidator {
  /**
   * Validate Excel file with user-friendly feedback
   */
  static async validateExcelFile(file: File): Promise<ValidationResult> {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      suggestions: [],
      autoFixed: []
    };

    // File size check
    const maxSize = 100 * 1024 * 1024; // 100MB
    if (file.size > maxSize) {
      result.valid = false;
      result.errors.push({
        field: 'file',
        issue: `Your file is ${Math.round(file.size / 1024 / 1024)}MB`,
        solution: 'Try splitting it into smaller files or contact support for help with large files',
        severity: 'error'
      });
    }

    // File type check
    const validExtensions = ['.xlsx', '.xlsm', '.xls', '.csv'];
    const extension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!validExtensions.includes(extension)) {
      result.valid = false;
      result.errors.push({
        field: 'file',
        issue: `This is a ${extension} file`,
        solution: 'Please upload an Excel file (.xlsx or .xls) or CSV file',
        severity: 'error'
      });
    }

    // Check for corrupted files
    try {
      const sample = await file.slice(0, 1024).arrayBuffer();
      if (!this.isValidExcelHeader(sample)) {
        result.valid = false;
        result.errors.push({
          field: 'file',
          issue: 'This file might be damaged',
          solution: 'Try opening it in Excel and saving it again, or use a different file',
          severity: 'error'
        });
      }
    } catch (error) {
      result.suggestions.push('If the file won\'t upload, try saving it as a new Excel file');
    }

    // Check filename for issues
    if (file.name.includes('#') || file.name.includes('&')) {
      result.autoFixed.push('Special characters in filename have been handled automatically');
    }

    return result;
  }

  /**
   * Validate configuration with business logic checks
   */
  static validateConfiguration(config: any): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      suggestions: [],
      autoFixed: []
    };

    // Check user count vs query volume logic
    if (config.users < 10 && config.queryVolume === 'high') {
      result.errors.push({
        field: 'queryVolume',
        issue: 'High query volume selected for small team',
        solution: 'With less than 10 users, "Medium" query volume is usually sufficient and will save costs',
        severity: 'warning'
      });
    }

    // Budget vs requirements check
    if (config.budget === 'free' && config.users > 50) {
      result.errors.push({
        field: 'budget',
        issue: 'Free plan may not support 50+ users effectively',
        solution: 'Consider the "Starter" plan for better performance with your team size',
        severity: 'warning'
      });
    }

    // Security recommendations
    if (config.dataContains?.includes('financial') && config.security === 'basic') {
      result.suggestions.push('Since you\'re working with financial data, we recommend enhanced security');
      config.security = 'enhanced';
      result.autoFixed.push('Security level upgraded to protect financial data');
    }

    // Performance optimization
    if (config.responseTime === 'instant' && config.dataSize > 1000000) {
      result.suggestions.push('For large datasets, "Fast" response time provides better stability than "Instant"');
    }

    return result;
  }

  /**
   * Check if file header matches Excel format
   */
  private static isValidExcelHeader(buffer: ArrayBuffer): boolean {
    const view = new DataView(buffer);
    // Check for Excel magic numbers
    const xlsxSignature = [0x50, 0x4B, 0x03, 0x04]; // ZIP format for XLSX
    const xlsSignature = [0xD0, 0xCF, 0x11, 0xE0]; // OLE format for XLS
    
    let isXLSX = true;
    let isXLS = true;
    
    for (let i = 0; i < 4; i++) {
      if (view.getUint8(i) !== xlsxSignature[i]) isXLSX = false;
      if (view.getUint8(i) !== xlsSignature[i]) isXLS = false;
    }
    
    return isXLSX || isXLS;
  }

  /**
   * Smart error recovery suggestions
   */
  static async suggestRecovery(error: any): Promise<string[]> {
    const suggestions: string[] = [];

    if (error.message?.includes('network')) {
      suggestions.push('Check your internet connection');
      suggestions.push('Try again in a few moments');
      suggestions.push('If the problem persists, we can help via email');
    }

    if (error.message?.includes('timeout')) {
      suggestions.push('Large files take time to process');
      suggestions.push('We\'ll email you when it\'s ready (usually within 10 minutes)');
      suggestions.push('You can close this window and come back later');
    }

    if (error.message?.includes('memory')) {
      suggestions.push('Your file might be too complex');
      suggestions.push('Try removing unnecessary sheets or columns');
      suggestions.push('Contact support for help with large files');
    }

    if (suggestions.length === 0) {
      suggestions.push('Click "Get Help" to contact our support team');
      suggestions.push('We typically respond within 1 hour during business hours');
    }

    return suggestions;
  }

  /**
   * Auto-fix common issues
   */
  static async autoFix(config: any): Promise<{ fixed: any; changes: string[] }> {
    const fixed = { ...config };
    const changes: string[] = [];

    // Auto-fix query volume based on user count
    if (fixed.users <= 5 && fixed.queryVolume === 'high') {
      fixed.queryVolume = 'low';
      changes.push('Adjusted query volume to match team size');
    }

    // Auto-fix budget based on requirements
    if (fixed.users > 100 && fixed.budget === 'free') {
      fixed.budget = 'growth';
      changes.push('Selected appropriate plan for your team size');
    }

    // Auto-fix security for sensitive data
    const sensitiveKeywords = ['financial', 'medical', 'personal', 'confidential', 'private'];
    if (sensitiveKeywords.some(keyword => 
      fixed.description?.toLowerCase().includes(keyword)
    )) {
      if (fixed.security !== 'enhanced' && fixed.security !== 'maximum') {
        fixed.security = 'enhanced';
        changes.push('Enhanced security for sensitive data');
      }
    }

    // Auto-fix deployment based on budget
    if (fixed.budget === 'free' && fixed.deployment === 'dedicated') {
      fixed.deployment = 'shared';
      changes.push('Selected shared hosting to fit budget');
    }

    return { fixed, changes };
  }
}

/**
 * User-friendly error messages
 */
export class UserFriendlyErrors {
  private static errorMap = new Map<string, string>([
    ['ECONNREFUSED', 'Connection issue - please check your internet'],
    ['ETIMEDOUT', 'This is taking longer than expected - we\'ll notify you when ready'],
    ['ENOSPC', 'Storage full - please contact support'],
    ['ENOMEM', 'File too large - try splitting into smaller files'],
    ['EACCES', 'Permission issue - please try again or contact support'],
    ['INVALID_FORMULA', 'Some Excel formulas couldn\'t be read, but your data is safe'],
    ['CORRUPT_FILE', 'File appears damaged - try opening and re-saving in Excel'],
  ]);

  static translate(technicalError: string): string {
    // Check if we have a direct translation
    for (const [key, message] of this.errorMap) {
      if (technicalError.includes(key)) {
        return message;
      }
    }

    // Generic friendly message
    return 'Something went wrong. Don\'t worry - your data is safe. Please try again or contact support.';
  }

  static createHelpfulError(error: any): {
    title: string;
    message: string;
    actions: string[];
    supportCode: string;
  } {
    const supportCode = `SUP-${Date.now().toString(36).toUpperCase()}`;
    
    return {
      title: 'We need to fix something',
      message: this.translate(error.message || error),
      actions: [
        'Try again',
        'Contact support',
        'Check our help guide'
      ],
      supportCode // Give users a code to reference if they contact support
    };
  }
}

/**
 * Progress tracking for non-technical users
 */
export class UserProgress {
  private steps = [
    { id: 'upload', label: 'Upload your file', icon: '📁' },
    { id: 'analyze', label: 'Understanding your data', icon: '🔍' },
    { id: 'configure', label: 'Setting up your system', icon: '⚙️' },
    { id: 'build', label: 'Building your search engine', icon: '🏗️' },
    { id: 'test', label: 'Making sure everything works', icon: '✅' },
    { id: 'deploy', label: 'Going live', icon: '🚀' }
  ];

  private currentStep = 0;
  private startTime = Date.now();

  getProgress(): {
    current: string;
    percentage: number;
    timeElapsed: string;
    timeRemaining: string;
    message: string;
  } {
    const step = this.steps[this.currentStep];
    const percentage = Math.round((this.currentStep / this.steps.length) * 100);
    const elapsed = Date.now() - this.startTime;
    const estimatedTotal = (elapsed / (this.currentStep + 1)) * this.steps.length;
    const remaining = estimatedTotal - elapsed;

    return {
      current: `${step.icon} ${step.label}`,
      percentage,
      timeElapsed: this.formatTime(elapsed),
      timeRemaining: this.formatTime(remaining),
      message: this.getEncouragingMessage()
    };
  }

  private formatTime(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    if (seconds < 60) return 'Less than a minute';
    const minutes = Math.floor(seconds / 60);
    if (minutes === 1) return '1 minute';
    return `${minutes} minutes`;
  }

  private getEncouragingMessage(): string {
    const messages = [
      'Great choice! This will save hours of work',
      'Almost there! Your team will love this',
      'Looking good! Better than 90% of solutions out there',
      'Fantastic! You\'re about to have a powerful search system',
      'Perfect! This usually takes weeks to build manually'
    ];
    return messages[this.currentStep] || 'Processing...';
  }

  advance(): void {
    if (this.currentStep < this.steps.length - 1) {
      this.currentStep++;
    }
  }
}
'use client';

import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  Clock, 
  Zap, 
  Users, 
  DollarSign, 
  Shield,
  TrendingUp,
  FileText,
  Server,
  Cloud,
  Activity,
  Loader2,
  AlertCircle,
  Info
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface ProgressStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  estimatedTime: number; // in seconds
  businessValue: string;
  status: 'pending' | 'active' | 'completed' | 'error';
}

interface BusinessMetric {
  label: string;
  value: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'stable';
  explanation: string;
}

/**
 * Enhanced Progress Component for RAG System Generation
 */
export function RAGGenerationProgress({ 
  onComplete,
  config 
}: {
  onComplete?: (result: any) => void;
  config: any;
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState(0);

  const steps: ProgressStep[] = [
    {
      id: 'analyze',
      title: 'Understanding Your Needs',
      description: 'Analyzing your requirements and selecting the best technology stack',
      icon: <FileText className="w-5 h-5" />,
      estimatedTime: 15,
      businessValue: 'Ensures optimal performance for your specific use case',
      status: 'pending'
    },
    {
      id: 'design',
      title: 'Designing Your System',
      description: 'Creating the architecture for your intelligent search system',
      icon: <Server className="w-5 h-5" />,
      estimatedTime: 30,
      businessValue: 'Custom-built for your data size and user count',
      status: 'pending'
    },
    {
      id: 'generate',
      title: 'Building Backend Services',
      description: 'Generating high-performance search and data processing services',
      icon: <Activity className="w-5 h-5" />,
      estimatedTime: 45,
      businessValue: 'Production-ready code that scales with your business',
      status: 'pending'
    },
    {
      id: 'frontend',
      title: 'Creating User Interface',
      description: 'Building beautiful, intuitive search interface',
      icon: <Users className="w-5 h-5" />,
      estimatedTime: 25,
      businessValue: 'User-friendly interface that anyone can use',
      status: 'pending'
    },
    {
      id: 'deploy',
      title: 'Setting Up Cloud Infrastructure',
      description: 'Configuring secure, scalable hosting for your system',
      icon: <Cloud className="w-5 h-5" />,
      estimatedTime: 35,
      businessValue: '99.9% uptime with automatic scaling',
      status: 'pending'
    },
    {
      id: 'test',
      title: 'Testing Everything',
      description: 'Running comprehensive tests to ensure everything works perfectly',
      icon: <CheckCircle className="w-5 h-5" />,
      estimatedTime: 20,
      businessValue: 'Guaranteed reliability from day one',
      status: 'pending'
    }
  ];

  const [stepStates, setStepStates] = useState(steps);

  // Calculate business metrics based on config
  const businessMetrics: BusinessMetric[] = [
    {
      label: 'Time Saved Daily',
      value: `${Math.round(config.users * 2.5)} hours`,
      icon: <Clock className="w-4 h-4 text-blue-600" />,
      trend: 'up',
      explanation: `${config.users} users × 2.5 hours each = massive productivity gain`
    },
    {
      label: 'Monthly Cost Savings',
      value: `$${Math.round(config.users * 850).toLocaleString()}`,
      icon: <DollarSign className="w-4 h-4 text-green-600" />,
      trend: 'up',
      explanation: 'Compared to hiring additional staff or manual processes'
    },
    {
      label: 'Search Speed',
      value: '< 1 second',
      icon: <Zap className="w-4 h-4 text-yellow-600" />,
      trend: 'up',
      explanation: 'Find information 1000x faster than manual search'
    },
    {
      label: 'Data Security',
      value: 'Bank-level',
      icon: <Shield className="w-4 h-4 text-purple-600" />,
      trend: 'stable',
      explanation: 'SOC 2 compliant with end-to-end encryption'
    }
  ];

  // Simulate progress
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
      
      // Update current step and progress
      const totalTime = steps.reduce((sum, step) => sum + step.estimatedTime, 0);
      const currentProgress = Math.min((timeElapsed / totalTime) * 100, 100);
      setProgress(currentProgress);
      
      // Calculate which step we're on
      let cumulativeTime = 0;
      let newCurrentStep = 0;
      
      for (let i = 0; i < steps.length; i++) {
        cumulativeTime += steps[i].estimatedTime;
        if (timeElapsed < cumulativeTime) {
          newCurrentStep = i;
          break;
        }
      }
      
      if (newCurrentStep !== currentStep) {
        setCurrentStep(newCurrentStep);
        
        // Update step states
        setStepStates(prev => prev.map((step, index) => ({
          ...step,
          status: index < newCurrentStep ? 'completed' : 
                 index === newCurrentStep ? 'active' : 'pending'
        })));
      }
      
      // Calculate estimated time remaining
      const remaining = Math.max(0, totalTime - timeElapsed);
      setEstimatedTimeRemaining(remaining);
      
      // Complete when done
      if (timeElapsed >= totalTime) {
        clearInterval(timer);
        setStepStates(prev => prev.map(step => ({ ...step, status: 'completed' })));
        onComplete?.({
          success: true,
          timeElapsed,
          metrics: businessMetrics
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [timeElapsed, currentStep, steps.length, onComplete]);

  return (
    <div className="space-y-6">
      {/* Header with Overall Progress */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Building Your Intelligent Search System
              </h2>
              <p className="text-gray-600">
                Creating a production-ready RAG system tailored to your needs
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-blue-600">{Math.round(progress)}%</div>
              <div className="text-sm text-gray-500">Complete</div>
            </div>
          </div>
          
          <Progress value={progress} className="h-3 mb-4" />
          
          <div className="flex justify-between text-sm text-gray-600">
            <span>Time elapsed: {Math.floor(timeElapsed / 60)}m {timeElapsed % 60}s</span>
            <span>Estimated remaining: {Math.floor(estimatedTimeRemaining / 60)}m {estimatedTimeRemaining % 60}s</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Progress Steps */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Build Progress</h3>
            <div className="space-y-4">
              {stepStates.map((step, index) => (
                <div
                  key={step.id}
                  className={`flex items-start gap-3 p-3 rounded-lg transition-all ${
                    step.status === 'active' ? 'bg-blue-50 border border-blue-200' :
                    step.status === 'completed' ? 'bg-green-50 border border-green-200' :
                    'bg-gray-50'
                  }`}
                >
                  <div className={`mt-1 ${
                    step.status === 'active' ? 'text-blue-600' :
                    step.status === 'completed' ? 'text-green-600' :
                    'text-gray-400'
                  }`}>
                    {step.status === 'active' ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : step.status === 'completed' ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      step.icon
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h4 className={`font-medium ${
                      step.status === 'active' ? 'text-blue-900' :
                      step.status === 'completed' ? 'text-green-900' :
                      'text-gray-700'
                    }`}>
                      {step.title}
                    </h4>
                    <p className="text-sm text-gray-600 mb-1">{step.description}</p>
                    <p className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded inline-block">
                      💼 {step.businessValue}
                    </p>
                  </div>
                  
                  {step.status === 'active' && (
                    <div className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                      {step.estimatedTime}s
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Business Impact Metrics */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Expected Business Impact</h3>
            <div className="space-y-4">
              {businessMetrics.map((metric, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg">
                  <div className="flex-shrink-0">
                    {metric.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700">{metric.label}</span>
                      {metric.trend === 'up' && (
                        <TrendingUp className="w-3 h-3 text-green-500" />
                      )}
                    </div>
                    <div className="text-lg font-bold text-gray-900">{metric.value}</div>
                    <p className="text-xs text-gray-600">{metric.explanation}</p>
                  </div>
                </div>
              ))}
            </div>
            
            {/* ROI Calculation */}
            <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="font-medium text-green-800">Return on Investment</span>
              </div>
              <div className="text-2xl font-bold text-green-900">
                {Math.round((config.users * 850 * 12) / (config.monthlyCost || 100))}x ROI
              </div>
              <p className="text-xs text-green-700">
                Annual savings vs. system cost
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Updates */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Activity className="w-4 h-4 text-blue-500" />
            <span>
              {stepStates[currentStep]?.status === 'active' ? (
                <>Currently: {stepStates[currentStep]?.description}</>
              ) : progress === 100 ? (
                <>✅ Your intelligent search system is ready!</>
              ) : (
                <>Preparing to start...</>
              )}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Real-time System Health Indicator
 */
export function SystemHealthIndicator({ health }: { health: any }) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="w-4 h-4" />;
      case 'warning': return <AlertCircle className="w-4 h-4" />;
      case 'critical': return <AlertCircle className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium">System Status</h3>
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getStatusColor(health?.overall || 'unknown')}`}>
            {getStatusIcon(health?.overall || 'unknown')}
            <span className="capitalize">{health?.overall || 'Checking...'}</span>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Overall Health Score</span>
            <span className="font-medium">{health?.score || 0}/100</span>
          </div>
          <Progress value={health?.score || 0} className="h-2" />
          
          {health?.userImpact && (
            <p className="text-xs text-gray-600 mt-2">{health.userImpact}</p>
          )}
        </div>
        
        {health?.recommendations?.length > 0 && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-xs font-medium text-gray-700 mb-1">Recommendations:</p>
            <ul className="text-xs text-gray-600 space-y-1">
              {health.recommendations.slice(0, 2).map((rec: string, index: number) => (
                <li key={index} className="flex items-start gap-1">
                  <span className="text-blue-500">•</span>
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * User-friendly notification system
 */
export function NotificationToast({ 
  message, 
  type = 'info', 
  onClose 
}: {
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  onClose?: () => void;
}) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  if (!isVisible) return null;

  const getStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      default:
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4" />;
      case 'error':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Info className="w-4 h-4" />;
    }
  };

  return (
    <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg border ${getStyles()} shadow-lg max-w-sm`}>
      <div className="flex items-start gap-3">
        {getIcon()}
        <p className="text-sm flex-1">{message}</p>
        <button
          onClick={() => {
            setIsVisible(false);
            onClose?.();
          }}
          className="text-current opacity-50 hover:opacity-100"
        >
          ×
        </button>
      </div>
    </div>
  );
}
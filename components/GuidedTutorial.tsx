'use client';

import React, { useState, useEffect } from 'react';
import { 
  HelpCircle, 
  Play, 
  Pause, 
  SkipForward, 
  CheckCircle,
  ArrowRight,
  Lightbulb,
  Users,
  DollarSign,
  Shield,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface TutorialStep {
  id: string;
  title: string;
  description: string;
  example?: string;
  tip?: string;
  businessValue?: string;
  element?: string; // CSS selector for highlighting
}

const TUTORIALS = {
  welcome: {
    title: 'Welcome to RAG Factory',
    description: 'Turn your documents into an intelligent search system in minutes',
    steps: [
      {
        id: 'what-is-rag',
        title: 'What is a smart search system?',
        description: 'Instead of manually searching through files, you can ask questions in plain English and get instant answers.',
        example: 'Ask: "What were our Q3 sales numbers?" → Get instant answer from your Excel files',
        businessValue: 'Save 15+ hours per week on document searches'
      },
      {
        id: 'how-it-works',
        title: 'How does it work?',
        description: 'Upload your Excel files, PDFs, or other documents. We\'ll build a smart search system that understands your data.',
        example: 'Upload sales reports → Ask "Which product sold best in December?" → Get detailed answer',
        businessValue: 'No technical skills needed - just upload and ask'
      },
      {
        id: 'what-makes-special',
        title: 'Why is this better than regular search?',
        description: 'Regular search looks for exact words. Our smart search understands meaning and context.',
        example: 'Find "revenue growth" even if your files say "sales increase" or "income improvement"',
        businessValue: 'Find information 10x faster than manual search'
      }
    ]
  },
  
  fileUpload: {
    title: 'Uploading Your Files',
    description: 'Let\'s get your data ready for smart search',
    steps: [
      {
        id: 'file-types',
        title: 'What files can I upload?',
        description: 'Excel files (.xlsx, .xlsm), PDFs, Word documents, and text files work perfectly.',
        tip: 'Excel files with formulas and multiple sheets work great!',
        element: '.file-upload-zone'
      },
      {
        id: 'file-preparation',
        title: 'Do I need to prepare my files?',
        description: 'Nope! Upload them as-is. We handle complex Excel formulas, multiple sheets, and mixed file types.',
        example: 'Your monthly sales report with 5 sheets and pivot tables? Perfect as-is!',
        element: '.file-preparation-section'
      },
      {
        id: 'privacy-security',
        title: 'Is my data safe?',
        description: 'Absolutely. Your files are encrypted and only you can access them. We never share your data.',
        businessValue: 'Bank-level security with SOC 2 and GDPR compliance',
        element: '.security-badge'
      }
    ]
  },

  configuration: {
    title: 'Configuring Your System',
    description: 'Let\'s set up your search system for your specific needs',
    steps: [
      {
        id: 'team-size',
        title: 'How many people will use this?',
        description: 'This helps us set up the right infrastructure for your team size.',
        example: '5 people = Basic setup | 50 people = Enhanced setup with faster responses',
        businessValue: 'Pay only for what you need',
        element: '.users-input'
      },
      {
        id: 'usage-frequency',
        title: 'How often will you search?',
        description: 'Daily searches help us optimize performance. Don\'t worry - you can always upgrade later.',
        example: 'Customer service team: High usage | Finance team: Medium usage',
        tip: 'Most teams start with "Medium" and it works perfectly',
        element: '.usage-selector'
      },
      {
        id: 'response-speed',
        title: 'How fast do you need answers?',
        description: 'Faster responses cost a bit more. "Normal" (1-2 seconds) works for most teams.',
        businessValue: 'Even "Normal" speed is 100x faster than manual search!',
        element: '.speed-selector'
      },
      {
        id: 'security-level',
        title: 'What type of data are you working with?',
        description: 'This helps us set appropriate security measures.',
        example: 'Financial data = Enhanced security | General business data = Standard security',
        element: '.security-selector'
      }
    ]
  },

  businessBenefits: {
    title: 'Understanding the Business Impact',
    description: 'See how this will transform your daily work',
    steps: [
      {
        id: 'time-savings',
        title: 'Time Savings',
        description: 'Most teams save 15-20 hours per week on document searches and data analysis.',
        example: 'Sarah from Sales: "I used to spend 2 hours finding customer data. Now it takes 30 seconds."',
        businessValue: '$2,000-5,000 value per employee per month'
      },
      {
        id: 'better-decisions',
        title: 'Better Decision Making',
        description: 'Access to information means faster, more informed decisions.',
        example: 'Quickly compare sales data across regions to decide where to focus marketing efforts',
        businessValue: 'Make data-driven decisions instead of gut-feeling decisions'
      },
      {
        id: 'team-collaboration',
        title: 'Improved Team Collaboration',
        description: 'Everyone can access the same information instantly, reducing back-and-forth emails.',
        example: 'No more "Can you send me the Q2 numbers?" emails',
        businessValue: 'Reduce information silos and improve team efficiency'
      }
    ]
  }
};

export function GuidedTutorial({ tutorialType = 'welcome', onComplete }: {
  tutorialType?: keyof typeof TUTORIALS;
  onComplete?: () => void;
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTutorial, setShowTutorial] = useState(true);
  const [userType, setUserType] = useState<string>('');

  const tutorial = TUTORIALS[tutorialType];
  const step = tutorial.steps[currentStep];
  const isLastStep = currentStep === tutorial.steps.length - 1;

  // Auto-advance when playing
  useEffect(() => {
    if (isPlaying && !isLastStep) {
      const timer = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, 8000); // 8 seconds per step
      
      return () => clearTimeout(timer);
    }
  }, [isPlaying, currentStep, isLastStep]);

  const handleNext = () => {
    if (isLastStep) {
      setShowTutorial(false);
      onComplete?.();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleSkip = () => {
    setShowTutorial(false);
    onComplete?.();
  };

  const getPersonalizedExample = (step: TutorialStep) => {
    const examples = {
      'marketing': {
        'what-is-rag': 'Ask: "Which campaigns had the best ROI last quarter?" → Get instant analysis',
        'file-types': 'Your campaign performance spreadsheets work perfectly!'
      },
      'finance': {
        'what-is-rag': 'Ask: "What\'s our budget variance by department?" → Get instant breakdown',
        'file-types': 'Financial models, budget sheets, and expense reports all work great!'
      },
      'sales': {
        'what-is-rag': 'Ask: "Who are our top customers this month?" → Get ranked list with details',
        'file-types': 'CRM exports, sales reports, and pipeline spreadsheets are perfect!'
      }
    };

    return examples[userType]?.[step.id] || step.example;
  };

  if (!showTutorial) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <CardContent className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">{tutorial.title}</h2>
              <p className="text-gray-600">{tutorial.description}</p>
            </div>
            <Button variant="ghost" onClick={handleSkip}>
              Skip Tutorial
            </Button>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-500 mb-2">
              <span>Step {currentStep + 1} of {tutorial.steps.length}</span>
              <span>{Math.round(((currentStep + 1) / tutorial.steps.length) * 100)}% complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentStep + 1) / tutorial.steps.length) * 100}%` }}
              />
            </div>
          </div>

          {/* User Type Selection (first time only) */}
          {tutorialType === 'welcome' && currentStep === 0 && !userType && (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium mb-3">What's your role? (This helps us personalize examples)</h3>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'marketing', label: 'Marketing', icon: '📊' },
                  { id: 'finance', label: 'Finance', icon: '💰' },
                  { id: 'sales', label: 'Sales', icon: '💼' },
                  { id: 'operations', label: 'Operations', icon: '⚙️' },
                  { id: 'hr', label: 'HR', icon: '👥' },
                  { id: 'other', label: 'Other', icon: '🔧' }
                ].map(role => (
                  <Button
                    key={role.id}
                    variant="outline"
                    onClick={() => setUserType(role.id)}
                    className="h-auto py-3 flex flex-col gap-1"
                  >
                    <span className="text-xl">{role.icon}</span>
                    <span className="text-sm">{role.label}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="mb-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                {isLastStep ? (
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                ) : (
                  <span className="text-blue-600 font-bold">{currentStep + 1}</span>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-gray-700 mb-4">{step.description}</p>
                
                {/* Example */}
                {step.example && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                    <div className="flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-green-800">Example:</p>
                        <p className="text-sm text-green-700">{getPersonalizedExample(step)}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tip */}
                {step.tip && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
                    <div className="flex items-start gap-2">
                      <HelpCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-yellow-800">Pro Tip:</p>
                        <p className="text-sm text-yellow-700">{step.tip}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Business Value */}
                {step.businessValue && (
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 mb-3">
                    <div className="flex items-start gap-2">
                      <DollarSign className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-purple-800">Business Value:</p>
                        <p className="text-sm text-purple-700">{step.businessValue}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsPlaying(!isPlaying)}
                disabled={isLastStep}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 mr-1" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-1" />
                    Auto-play
                  </>
                )}
              </Button>
              
              {currentStep > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentStep(prev => prev - 1)}
                >
                  Previous
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={handleSkip}>
                Skip
              </Button>
              <Button onClick={handleNext}>
                {isLastStep ? (
                  <>
                    Get Started
                    <CheckCircle className="w-4 h-4 ml-1" />
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Contextual Tooltip Component
 */
export function ContextualTooltip({ 
  children, 
  content, 
  businessValue,
  example,
  position = 'top' 
}: {
  children: React.ReactNode;
  content: string;
  businessValue?: string;
  example?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onClick={() => setShow(!show)}
      >
        {children}
      </div>
      
      {show && (
        <div className={`
          absolute z-10 w-72 p-3 bg-white border border-gray-200 rounded-lg shadow-lg
          ${position === 'top' ? 'bottom-full mb-2' : ''}
          ${position === 'bottom' ? 'top-full mt-2' : ''}
          ${position === 'left' ? 'right-full mr-2' : ''}
          ${position === 'right' ? 'left-full ml-2' : ''}
        `}>
          <p className="text-sm text-gray-700 mb-2">{content}</p>
          
          {example && (
            <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded mb-2">
              <strong>Example:</strong> {example}
            </div>
          )}
          
          {businessValue && (
            <div className="text-xs text-green-600 bg-green-50 p-2 rounded">
              <strong>Value:</strong> {businessValue}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Smart Help System
 */
export function SmartHelp({ context }: { context: string }) {
  const helpContent = {
    'file-upload': {
      title: 'Uploading Files',
      content: 'Drag and drop your Excel files here, or click to browse.',
      tips: [
        'Excel files with multiple sheets work great',
        'We can handle complex formulas and pivot tables',
        'Files up to 100MB are supported'
      ]
    },
    'configuration': {
      title: 'System Configuration',
      content: 'These settings determine how your search system will work.',
      tips: [
        'Start with recommended settings - you can change them later',
        'More users = better performance but higher cost',
        'Enhanced security is recommended for sensitive data'
      ]
    },
    'deployment': {
      title: 'Going Live',
      content: 'We\'ll set up your search system in the cloud.',
      tips: [
        'Setup usually takes 2-3 minutes',
        'You\'ll get an email when it\'s ready',
        'No technical knowledge required'
      ]
    }
  };

  const help = helpContent[context] || helpContent['file-upload'];

  return (
    <Card className="bg-blue-50 border-blue-200">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-blue-900 mb-1">{help.title}</h4>
            <p className="text-sm text-blue-800 mb-2">{help.content}</p>
            <ul className="text-xs text-blue-700 space-y-1">
              {help.tips.map((tip, index) => (
                <li key={index} className="flex items-start gap-1">
                  <span className="text-blue-500">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
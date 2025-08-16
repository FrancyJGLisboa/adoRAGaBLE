'use client';

import React, { useState } from 'react';
import { 
  Factory, 
  Database, 
  Server, 
  Cloud, 
  Zap, 
  Shield,
  DollarSign,
  Users,
  FileText,
  Code,
  Rocket,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RAGSystemConfig } from '@/lib/rag-factory/core';

export default function RAGFactoryPage() {
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState<Partial<RAGSystemConfig>>({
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
      compliance: []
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
  });

  const [generatedSystem, setGeneratedSystem] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const useCases = [
    { id: 'document-qa', name: 'Document Q&A', icon: <FileText />, description: 'Answer questions from PDFs, docs' },
    { id: 'excel-analytics', name: 'Excel Analytics', icon: <Database />, description: 'Analyze Excel/XLSM files' },
    { id: 'code-search', name: 'Code Search', icon: <Code />, description: 'Search and understand codebases' },
    { id: 'customer-support', name: 'Customer Support', icon: <Users />, description: 'Automated support responses' },
    { id: 'knowledge-base', name: 'Knowledge Base', icon: <Server />, description: 'Internal knowledge management' }
  ];

  const generateRAGSystem = async () => {
    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/rag-factory/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      
      const result = await response.json();
      setGeneratedSystem(result);
      setStep(4);
    } catch (error) {
      console.error('Generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const deploySystem = async () => {
    const response = await fetch('/api/rag-factory/deploy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systemId: generatedSystem.id })
    });
    
    const result = await response.json();
    window.open(result.deploymentUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Factory className="w-10 h-10 text-blue-600" />
            <h1 className="text-4xl font-bold">RAG Factory</h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Generate production-ready RAG systems in minutes, not months
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center
                ${step >= s ? 'bg-blue-600 text-white' : 'bg-gray-300 dark:bg-gray-700'}
              `}>
                {step > s ? <CheckCircle className="w-6 h-6" /> : s}
              </div>
              {s < 4 && (
                <div className={`w-full h-1 mx-2 ${step > s ? 'bg-blue-600' : 'bg-gray-300'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Use Case Selection */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Select Your Use Case</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {useCases.map((useCase) => (
                  <Card
                    key={useCase.id}
                    className={`cursor-pointer transition-all ${
                      config.useCase === useCase.id 
                        ? 'ring-2 ring-blue-600 bg-blue-50 dark:bg-blue-950' 
                        : 'hover:shadow-lg'
                    }`}
                    onClick={() => setConfig({ ...config, useCase: useCase.id as any })}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center gap-3 mb-3">
                        {useCase.icon}
                        <h3 className="font-semibold">{useCase.name}</h3>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {useCase.description}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="mt-6 flex justify-end">
                <Button onClick={() => setStep(2)}>
                  Next: Configure Requirements
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Requirements Configuration */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 2: Configure Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="performance">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="performance">Performance</TabsTrigger>
                  <TabsTrigger value="scale">Scale</TabsTrigger>
                  <TabsTrigger value="security">Security</TabsTrigger>
                  <TabsTrigger value="features">Features</TabsTrigger>
                </TabsList>
                
                <TabsContent value="performance" className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Response Time</label>
                    <select 
                      className="w-full p-2 border rounded"
                      value={config.requirements?.responseTime}
                      onChange={(e) => setConfig({
                        ...config,
                        requirements: { ...config.requirements!, responseTime: e.target.value as any }
                      })}
                    >
                      <option value="relaxed">Relaxed (>5s)</option>
                      <option value="normal">Normal (<5s)</option>
                      <option value="fast">Fast (<1s)</option>
                      <option value="realtime">Real-time (<100ms)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Accuracy Level</label>
                    <select 
                      className="w-full p-2 border rounded"
                      value={config.requirements?.accuracy}
                      onChange={(e) => setConfig({
                        ...config,
                        requirements: { ...config.requirements!, accuracy: e.target.value as any }
                      })}
                    >
                      <option value="basic">Basic</option>
                      <option value="standard">Standard</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </TabsContent>
                
                <TabsContent value="scale" className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Expected Users</label>
                    <input 
                      type="number" 
                      className="w-full p-2 border rounded"
                      value={config.requirements?.users}
                      onChange={(e) => setConfig({
                        ...config,
                        requirements: { ...config.requirements!, users: parseInt(e.target.value) }
                      })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Query Volume</label>
                    <select 
                      className="w-full p-2 border rounded"
                      value={config.requirements?.queryVolume}
                      onChange={(e) => setConfig({
                        ...config,
                        requirements: { ...config.requirements!, queryVolume: e.target.value as any }
                      })}
                    >
                      <option value="low">Low (<100/day)</option>
                      <option value="medium">Medium (<1000/day)</option>
                      <option value="high">High (>1000/day)</option>
                    </select>
                  </div>
                </TabsContent>
                
                <TabsContent value="security" className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Security Level</label>
                    <select 
                      className="w-full p-2 border rounded"
                      value={config.requirements?.security}
                      onChange={(e) => setConfig({
                        ...config,
                        requirements: { ...config.requirements!, security: e.target.value as any }
                      })}
                    >
                      <option value="public">Public</option>
                      <option value="internal">Internal</option>
                      <option value="confidential">Confidential</option>
                      <option value="classified">Classified</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Compliance</label>
                    <div className="space-y-2">
                      {['GDPR', 'HIPAA', 'SOC2', 'ISO27001'].map((comp) => (
                        <label key={comp} className="flex items-center gap-2">
                          <input 
                            type="checkbox"
                            checked={config.requirements?.compliance?.includes(comp)}
                            onChange={(e) => {
                              const compliance = config.requirements?.compliance || [];
                              if (e.target.checked) {
                                compliance.push(comp);
                              } else {
                                const idx = compliance.indexOf(comp);
                                if (idx > -1) compliance.splice(idx, 1);
                              }
                              setConfig({
                                ...config,
                                requirements: { ...config.requirements!, compliance }
                              });
                            }}
                          />
                          {comp}
                        </label>
                      ))}
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="features" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(config.features || {}).map(([key, value]) => (
                      <label key={key} className="flex items-center gap-2">
                        <input 
                          type="checkbox"
                          checked={value}
                          onChange={(e) => setConfig({
                            ...config,
                            features: { ...config.features!, [key]: e.target.checked }
                          })}
                        />
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </label>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
              
              <div className="mt-6 flex justify-between">
                <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                <Button onClick={() => setStep(3)}>Next: Deployment Options</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Deployment Configuration */}
        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 3: Deployment Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Deployment Target</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {['local', 'docker', 'kubernetes', 'serverless', 'managed'].map((target) => (
                    <Button
                      key={target}
                      variant={config.deployment?.target === target ? 'default' : 'outline'}
                      onClick={() => setConfig({
                        ...config,
                        deployment: { ...config.deployment!, target: target as any }
                      })}
                    >
                      {target.charAt(0).toUpperCase() + target.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Cloud Provider</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {['aws', 'gcp', 'azure', 'on-premise'].map((cloud) => (
                    <Button
                      key={cloud}
                      variant={config.deployment?.cloud === cloud ? 'default' : 'outline'}
                      onClick={() => setConfig({
                        ...config,
                        deployment: { ...config.deployment!, cloud: cloud as any }
                      })}
                    >
                      {cloud.toUpperCase()}
                    </Button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Budget Range</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { id: 'free', label: 'Free', desc: '$0/mo' },
                    { id: 'startup', label: 'Startup', desc: '<$100/mo' },
                    { id: 'growth', label: 'Growth', desc: '<$1000/mo' },
                    { id: 'enterprise', label: 'Enterprise', desc: '>$1000/mo' }
                  ].map((budget) => (
                    <Button
                      key={budget.id}
                      variant={config.deployment?.budget === budget.id ? 'default' : 'outline'}
                      onClick={() => setConfig({
                        ...config,
                        deployment: { ...config.deployment!, budget: budget.id as any }
                      })}
                      className="h-auto flex-col py-3"
                    >
                      <span>{budget.label}</span>
                      <span className="text-xs opacity-70">{budget.desc}</span>
                    </Button>
                  ))}
                </div>
              </div>
              
              <div className="mt-6 flex justify-between">
                <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
                <Button 
                  onClick={generateRAGSystem}
                  disabled={isGenerating}
                  className="gap-2"
                >
                  {isGenerating ? (
                    <>Generating...</>
                  ) : (
                    <>
                      <Rocket className="w-4 h-4" />
                      Generate RAG System
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Generated System */}
        {step === 4 && generatedSystem && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  RAG System Generated Successfully!
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <DollarSign className="w-5 h-5 text-green-600" />
                        <span className="font-semibold">Estimated Cost</span>
                      </div>
                      <p className="text-2xl font-bold">${generatedSystem.costs?.total}/mo</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-5 h-5 text-yellow-600" />
                        <span className="font-semibold">Performance</span>
                      </div>
                      <p className="text-sm">Latency: {generatedSystem.performance?.expectedLatency}ms</p>
                      <p className="text-sm">Throughput: {generatedSystem.performance?.throughput} qps</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="w-5 h-5 text-blue-600" />
                        <span className="font-semibold">Security</span>
                      </div>
                      <p className="text-sm">Level: {config.requirements?.security}</p>
                      <p className="text-sm">Compliance: {config.requirements?.compliance?.join(', ') || 'None'}</p>
                    </CardContent>
                  </Card>
                </div>
                
                <Tabs defaultValue="architecture">
                  <TabsList>
                    <TabsTrigger value="architecture">Architecture</TabsTrigger>
                    <TabsTrigger value="code">Generated Code</TabsTrigger>
                    <TabsTrigger value="deployment">Deployment</TabsTrigger>
                    <TabsTrigger value="docs">Documentation</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="architecture">
                    <div className="space-y-4">
                      <h3 className="font-semibold">Technology Stack</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {Object.entries(generatedSystem.architecture || {}).map(([key, value]: [string, any]) => (
                          <Card key={key}>
                            <CardContent className="p-3">
                              <p className="text-sm font-medium">{key}</p>
                              <p className="text-xs text-gray-600">{value.technology}</p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="code">
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600">
                        {generatedSystem.code?.backend?.length || 0} backend files generated
                      </p>
                      <p className="text-sm text-gray-600">
                        {generatedSystem.code?.frontend?.length || 0} frontend files generated
                      </p>
                      <p className="text-sm text-gray-600">
                        {generatedSystem.code?.infrastructure?.length || 0} infrastructure files generated
                      </p>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="deployment">
                    <div className="space-y-4">
                      <p>Platform: {generatedSystem.deployment?.platform}</p>
                      <p>Method: {generatedSystem.deployment?.method}</p>
                      <p>Automation: {generatedSystem.deployment?.automation?.join(', ')}</p>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="docs">
                    <div className="space-y-4">
                      <p>Complete documentation has been generated including:</p>
                      <ul className="list-disc list-inside space-y-1">
                        <li>README with setup instructions</li>
                        <li>API documentation</li>
                        <li>Deployment guide</li>
                        <li>User guide</li>
                      </ul>
                    </div>
                  </TabsContent>
                </Tabs>
                
                <div className="mt-6 flex gap-3">
                  <Button onClick={() => window.open(`/api/rag-factory/download/${generatedSystem.id}`)}>
                    Download Project
                  </Button>
                  <Button onClick={deploySystem} variant="outline">
                    Deploy Now
                  </Button>
                  <Button onClick={() => setStep(1)} variant="ghost">
                    Create Another
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
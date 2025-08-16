'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  FileSpreadsheet, 
  Send, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Workflow,
  Brain,
  Database,
  MessageSquare,
  Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface FlowStep {
  name: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  icon: React.ReactNode;
}

export function ClaudeFlowRAGInterface() {
  const [file, setFile] = useState<File | null>(null);
  const [flowStatus, setFlowStatus] = useState<FlowStep[]>([
    { name: 'Excel Data Extraction', status: 'pending', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { name: 'Pattern Analysis', status: 'pending', icon: <Brain className="w-4 h-4" /> },
    { name: 'Embedding Generation', status: 'pending', icon: <Database className="w-4 h-4" /> },
    { name: 'RAG Setup', status: 'pending', icon: <MessageSquare className="w-4 h-4" /> }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentFlowId, setCurrentFlowId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // WebSocket connection for real-time flow updates
  useEffect(() => {
    if (currentFlowId) {
      const interval = setInterval(async () => {
        const response = await fetch('/api/claude-flow/process', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'get_status',
            data: { flowId: currentFlowId }
          })
        });
        
        const data = await response.json();
        if (data.status?.status === 'completed') {
          updateFlowSteps('completed');
          clearInterval(interval);
        }
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [currentFlowId]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.name.endsWith('.xlsm')) {
      setFile(selectedFile);
      resetFlowStatus();
    } else {
      alert('Please select a valid XLSM file');
    }
  };

  const resetFlowStatus = () => {
    setFlowStatus(prev => prev.map(step => ({ ...step, status: 'pending' })));
  };

  const updateFlowSteps = (finalStatus: 'completed' | 'error') => {
    setFlowStatus(prev => prev.map(step => ({ 
      ...step, 
      status: finalStatus === 'completed' ? 'completed' : step.status 
    })));
  };

  const handleProcessWithFlow = async () => {
    if (!file) return;
    
    setIsProcessing(true);
    resetFlowStatus();

    try {
      // Step 1: Upload and read file
      setFlowStatus(prev => {
        const updated = [...prev];
        updated[0].status = 'running';
        return updated;
      });

      const formData = new FormData();
      formData.append('file', file);

      const uploadResponse = await fetch('/api/upload-xlsm', {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) throw new Error('Upload failed');
      const uploadData = await uploadResponse.json();

      setFlowStatus(prev => {
        const updated = [...prev];
        updated[0].status = 'completed';
        updated[1].status = 'running';
        return updated;
      });

      // Step 2: Process with Claude Flow
      const flowResponse = await fetch('/api/claude-flow/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'process_xlsm',
          data: {
            filePath: file.name,
            fileData: uploadData
          }
        })
      });

      if (!flowResponse.ok) throw new Error('Flow processing failed');
      const flowData = await flowResponse.json();
      
      setCurrentFlowId(flowData.flowId);
      
      // Update UI based on flow progress
      setFlowStatus(prev => {
        const updated = [...prev];
        updated[1].status = 'completed';
        updated[2].status = 'running';
        return updated;
      });

      setTimeout(() => {
        setFlowStatus(prev => {
          const updated = [...prev];
          updated[2].status = 'completed';
          updated[3].status = 'running';
          return updated;
        });
      }, 2000);

      setTimeout(() => {
        setFlowStatus(prev => {
          const updated = [...prev];
          updated[3].status = 'completed';
          return updated;
        });
        setIsProcessing(false);
      }, 3000);

    } catch (error) {
      console.error('Processing error:', error);
      setFlowStatus(prev => prev.map(step => 
        step.status === 'running' ? { ...step, status: 'error' } : step
      ));
      setIsProcessing(false);
    }
  };

  const handleQuery = async () => {
    if (!inputQuery.trim() || !file) return;
    
    setIsQuerying(true);
    const userMessage = { role: 'user', content: inputQuery };
    setMessages(prev => [...prev, userMessage]);
    setInputQuery('');

    try {
      const response = await fetch('/api/claude-flow/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'query',
          data: {
            query: inputQuery,
            filePath: file.name
          }
        })
      });

      if (!response.ok) throw new Error('Query failed');
      const data = await response.json();

      const assistantMessage = {
        role: 'assistant',
        content: data.response,
        sources: data.sources
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Query error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your query.'
      }]);
    } finally {
      setIsQuerying(false);
    }
  };

  const getStepStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <div className="w-2 h-2 bg-gray-300 rounded-full" />;
      case 'running':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  const allStepsCompleted = flowStatus.every(step => step.status === 'completed');

  return (
    <div className="flex h-screen">
      {/* Left Panel - Claude Flow Status */}
      <div className="w-80 border-r bg-gray-50 dark:bg-gray-900 p-4">
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
            <Workflow className="w-5 h-5" />
            Claude Flow Pipeline
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Multi-agent Excel processing workflow
          </p>
        </div>

        {/* File Upload */}
        <Card className="mb-4">
          <CardHeader className="py-3">
            <CardTitle className="text-sm">1. Select XLSM File</CardTitle>
          </CardHeader>
          <CardContent>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsm"
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              className="w-full"
              size="sm"
            >
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              {file ? file.name : 'Choose File'}
            </Button>
          </CardContent>
        </Card>

        {/* Process Button */}
        {file && (
          <Button
            onClick={handleProcessWithFlow}
            disabled={isProcessing}
            className="w-full mb-4"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing with Claude Flow
              </>
            ) : (
              <>
                <Activity className="w-4 h-4 mr-2" />
                Start Claude Flow Processing
              </>
            )}
          </Button>
        )}

        {/* Flow Status */}
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-sm">Flow Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {flowStatus.map((step, index) => (
              <div key={index} className="flex items-center gap-3">
                {getStepStatusIcon(step.status)}
                <div className="flex items-center gap-2 flex-1">
                  {step.icon}
                  <span className="text-sm">{step.name}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Flow Insights */}
        {allStepsCompleted && (
          <Card className="mt-4">
            <CardHeader className="py-3">
              <CardTitle className="text-sm text-green-600">
                ✓ Ready for Queries
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Excel data processed and indexed. You can now ask questions about your data.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Right Panel - Chat Interface */}
      <div className="flex-1 flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4">
          {messages.length === 0 && allStepsCompleted && (
            <div className="text-center py-8 text-gray-500">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Claude Flow processing complete!</p>
              <p className="text-sm mt-2">
                Ask questions about your Excel data
              </p>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`mb-4 ${
                message.role === 'user' ? 'text-right' : 'text-left'
              }`}
            >
              <div
                className={`inline-block max-w-2xl rounded-lg px-4 py-2 ${
                  message.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                {message.sources && (
                  <div className="mt-2 pt-2 border-t border-gray-300 dark:border-gray-600">
                    <p className="text-xs opacity-75">Sources:</p>
                    {message.sources.map((source: any, idx: number) => (
                      <p key={idx} className="text-xs">
                        • {source.sheet}, Row {source.row} (relevance: {source.relevance})
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isQuerying && (
            <div className="text-left">
              <div className="inline-block bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-2">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        {allStepsCompleted && (
          <div className="border-t p-4">
            <div className="max-w-4xl mx-auto flex gap-2">
              <Input
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleQuery()}
                placeholder="Ask about your Excel data..."
                disabled={isQuerying}
                className="flex-1"
              />
              <Button 
                onClick={handleQuery} 
                disabled={isQuerying || !inputQuery.trim()}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
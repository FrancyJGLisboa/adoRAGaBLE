'use client';

import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, Send, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useChat } from 'ai/react';

interface FileInfo {
  fileName: string;
  sheetsCount: number;
  sheets: string[];
  rowsCount: number;
}

export function RAGInterface() {
  const [file, setFile] = useState<File | null>(null);
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: '/api/rag-query',
    onError: (error) => {
      console.error('Chat error:', error);
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.name.endsWith('.xlsm')) {
      setFile(selectedFile);
      setUploadStatus('idle');
    } else {
      alert('Please select a valid XLSM file');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setUploadStatus('idle');

    try {
      // Upload file
      const formData = new FormData();
      formData.append('file', file);

      const uploadResponse = await fetch('/api/upload-xlsm', {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error('Upload failed');
      }

      const uploadData = await uploadResponse.json();
      setFileInfo({
        fileName: uploadData.fileName,
        sheetsCount: uploadData.sheetsCount,
        sheets: uploadData.sheets,
        rowsCount: uploadData.rowsCount,
      });

      // Create embeddings
      setIsProcessing(true);
      const embeddingResponse = await fetch('/api/create-embeddings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: uploadData.data,
          fileName: uploadData.fileName,
        }),
      });

      if (!embeddingResponse.ok) {
        throw new Error('Embedding creation failed');
      }

      setUploadStatus('success');
    } catch (error) {
      console.error('Error processing file:', error);
      setUploadStatus('error');
    } finally {
      setIsUploading(false);
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* File Upload Section */}
      <div className="border-b p-4 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg font-semibold mb-3">Excel RAG System</h2>
          
          <div className="flex items-center gap-4">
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
              disabled={isUploading || isProcessing}
            >
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Select XLSM File
            </Button>

            {file && (
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {file.name}
              </span>
            )}

            {file && (
              <Button
                onClick={handleUpload}
                disabled={isUploading || isProcessing}
              >
                {isUploading || isProcessing ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4 mr-2" />
                )}
                {isProcessing ? 'Processing...' : 'Upload & Process'}
              </Button>
            )}

            {uploadStatus === 'success' && (
              <CheckCircle className="w-5 h-5 text-green-500" />
            )}
            {uploadStatus === 'error' && (
              <AlertCircle className="w-5 h-5 text-red-500" />
            )}
          </div>

          {fileInfo && (
            <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded-lg border">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Loaded: <span className="font-medium">{fileInfo.fileName}</span>
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {fileInfo.sheetsCount} sheet(s), {fileInfo.rowsCount} rows total
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Sheets: {fileInfo.sheets.join(', ')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Chat Interface */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.length === 0 && fileInfo && (
            <div className="text-center py-8 text-gray-500">
              <FileSpreadsheet className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Excel data loaded! Ask questions about your data.</p>
              <p className="text-sm mt-2">
                Try: "Summarize the data", "What are the totals?", "Find patterns in the data"
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-2xl rounded-lg px-4 py-2 ${
                  message.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-2">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input Section */}
      {fileInfo && (
        <div className="border-t p-4">
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={handleInputChange}
                placeholder="Ask a question about your Excel data..."
                disabled={isLoading || !fileInfo}
                className="flex-1"
              />
              <Button type="submit" disabled={isLoading || !input.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
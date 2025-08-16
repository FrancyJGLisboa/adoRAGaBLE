import { NextRequest, NextResponse } from 'next/server';
import { ClaudeFlowService } from '@/lib/claude-flow-service';
import path from 'path';

// Initialize Claude Flow service
const flowService = new ClaudeFlowService();
let flowInitialized = false;

async function initializeFlow() {
  if (!flowInitialized) {
    const flowConfigPath = path.join(process.cwd(), 'flows', 'xlsm-rag-flow.yaml');
    await flowService.loadFlow(flowConfigPath);
    
    // Set up event listeners
    flowService.on('flow:step:complete', (data) => {
      console.log('Flow step completed:', data);
    });
    
    flowService.on('flow:complete', (data) => {
      console.log('Flow completed:', data);
    });
    
    flowService.on('flow:error', (data) => {
      console.error('Flow error:', data);
    });
    
    flowInitialized = true;
  }
}

export async function POST(request: NextRequest) {
  try {
    await initializeFlow();
    
    const { action, data } = await request.json();
    
    switch (action) {
      case 'process_xlsm': {
        const { filePath, fileData } = data;
        const result = await flowService.executeXLSMFlow(filePath, fileData);
        
        return NextResponse.json({
          success: true,
          flowId: result.flowId,
          status: result.status,
          result: result.result
        });
      }
      
      case 'query': {
        const { query, filePath } = data;
        const result = await flowService.executeQueryFlow(query, filePath);
        
        return NextResponse.json({
          success: true,
          response: result.response,
          sources: result.sources,
          confidence: result.confidence_score
        });
      }
      
      case 'get_status': {
        const { flowId } = data;
        const status = flowService.getFlowStatus(flowId);
        
        return NextResponse.json({
          success: true,
          status
        });
      }
      
      case 'get_history': {
        const history = flowService.getConversationHistory();
        
        return NextResponse.json({
          success: true,
          history
        });
      }
      
      case 'clear_memory': {
        flowService.clearMemory();
        
        return NextResponse.json({
          success: true,
          message: 'Memory cleared'
        });
      }
      
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Claude Flow error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
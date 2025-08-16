import Anthropic from '@anthropic-ai/sdk';
import { Beta } from '@anthropic-ai/sdk/resources/beta';

export interface ComputerUseConfig {
  apiKey: string;
  displayWidth?: number;
  displayHeight?: number;
}

export class ClaudeComputerUse {
  private client: Anthropic;
  private beta: Beta;
  
  constructor(config: ComputerUseConfig) {
    this.client = new Anthropic({
      apiKey: config.apiKey,
    });
    this.beta = this.client.beta;
  }

  /**
   * Execute Computer Use actions for Excel automation
   */
  async executeExcelAutomation(instructions: string, screenshotBase64?: string) {
    try {
      const response = await this.beta.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4096,
        tools: [
          {
            type: 'computer_20241022',
            name: 'computer',
            display_width_px: 1920,
            display_height_px: 1080,
          }
        ],
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: instructions
              },
              ...(screenshotBase64 ? [{
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/png' as const,
                  data: screenshotBase64
                }
              }] : [])
            ]
          }
        ],
        system: `You are an Excel automation assistant using Computer Use. 
        You can interact with Excel on macOS to:
        - Open and navigate Excel files
        - Read and analyze data visually
        - Create formulas and pivot tables
        - Generate charts and visualizations
        - Apply formatting and filters
        - Execute VBA macros in XLSM files
        Always verify your actions visually before proceeding.`
      });

      return response;
    } catch (error) {
      console.error('Computer Use execution error:', error);
      throw error;
    }
  }

  /**
   * Take screenshot and analyze Excel content
   */
  async analyzeExcelScreen() {
    const response = await this.beta.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      tools: [
        {
          type: 'computer_20241022',
          name: 'computer',
          display_width_px: 1920,
          display_height_px: 1080,
        }
      ],
      messages: [
        {
          role: 'user',
          content: 'Take a screenshot of the current Excel window and describe what you see, including data structure, formulas, and any charts.'
        }
      ]
    });

    return response;
  }

  /**
   * Execute specific Excel operations
   */
  async performExcelOperation(operation: ExcelOperation) {
    const operations: Record<ExcelOperation['type'], string> = {
      'create-pivot': `Create a pivot table with the following settings: ${JSON.stringify(operation.settings)}`,
      'run-macro': `Run the VBA macro named "${operation.macroName}" in the current XLSM file`,
      'apply-formula': `Apply the formula "${operation.formula}" to cells ${operation.range}`,
      'create-chart': `Create a ${operation.chartType} chart using data from ${operation.dataRange}`,
      'filter-data': `Apply filters to the data: ${JSON.stringify(operation.filters)}`,
      'format-cells': `Format cells ${operation.range} with: ${JSON.stringify(operation.formatting)}`
    };

    return this.executeExcelAutomation(operations[operation.type]);
  }
}

export interface ExcelOperation {
  type: 'create-pivot' | 'run-macro' | 'apply-formula' | 'create-chart' | 'filter-data' | 'format-cells';
  settings?: any;
  macroName?: string;
  formula?: string;
  range?: string;
  chartType?: string;
  dataRange?: string;
  filters?: any;
  formatting?: any;
}
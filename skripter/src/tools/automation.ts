import { GroqService } from '../services/groq.js';
import { AutomationRequest, ToolResponse } from '../types/index.js';
import { DEFAULT_MODELS } from '../config/groq.js';

export class AutomationGenerator {
  private groqService: GroqService;

  constructor(groqService: GroqService) {
    this.groqService = groqService;
  }

  async generate(request: AutomationRequest): Promise<ToolResponse> {
    const model = request.model || DEFAULT_MODELS.automation;
    
    const systemPrompt = this.buildSystemPrompt(request);
    const userPrompt = this.buildUserPrompt(request);

    try {
      const content = await this.groqService.generateContent(systemPrompt, userPrompt, model);
      
      return {
        content: [{
          type: 'text',
          text: content
        }]
      };
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `Error generating automation script: ${error instanceof Error ? error.message : 'Unknown error'}`
        }],
        isError: true
      };
    }
  }

  private buildSystemPrompt(request: AutomationRequest): string {
    return `You are an expert in creating automation scripts. Generate robust, production-ready Python scripts for various automation tasks.

Key requirements:
- Include comprehensive error handling and retries
- Add proper logging with different levels
- Include configuration management
- Make scripts robust and fault-tolerant
- Add scheduling capabilities where appropriate
- Include monitoring and alerting
- Follow security best practices`;
  }

  private buildUserPrompt(request: AutomationRequest): string {
    return `Create an automation script for:

Task Type: ${request.taskType}
Description: ${request.description}
${request.schedule ? `Schedule: ${request.schedule}` : ''}
Error Handling: ${request.errorHandling ? 'Include comprehensive error handling' : 'Basic error handling'}
Logging: ${request.logging ? 'Include detailed logging' : 'Basic logging'}

Please provide:
1. Complete Python automation script
2. Configuration file
3. Requirements.txt
4. Setup and deployment instructions
5. Monitoring and alerting setup if applicable`;
  }
}

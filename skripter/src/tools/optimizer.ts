import { GroqService } from '../services/groq.js';
import { OptimizationRequest, ToolResponse } from '../types/index.js';
import { DEFAULT_MODELS } from '../config/groq.js';

export class CodeOptimizer {
  private groqService: GroqService;

  constructor(groqService: GroqService) {
    this.groqService = groqService;
  }

  async optimize(request: OptimizationRequest): Promise<ToolResponse> {
    const model = request.model || DEFAULT_MODELS.optimization;
    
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
          text: `Error optimizing code: ${error instanceof Error ? error.message : 'Unknown error'}`
        }],
        isError: true
      };
    }
  }

  private buildSystemPrompt(request: OptimizationRequest): string {
    return `You are an expert Python optimization specialist. Analyze existing Python code and provide optimized versions focused on the requested optimization goals.

Key requirements:
- Analyze code for performance bottlenecks
- Improve memory efficiency where possible
- Enhance readability and maintainability
- Add proper error handling if missing
- Implement security best practices
- Provide detailed explanation of optimizations
- Maintain functionality while improving efficiency`;
  }

  private buildUserPrompt(request: OptimizationRequest): string {
    return `Optimize the following Python code:

${request.existingCode}

Optimization Goals: ${request.optimizationGoals.join(', ')}
Target Python Version: ${request.targetPythonVersion || '3.11'}

Please provide:
1. Optimized Python code
2. Detailed explanation of optimizations made
3. Performance comparison if applicable
4. Best practices recommendations
5. Any additional dependencies needed`;
  }
}

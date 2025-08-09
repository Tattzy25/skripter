import { GroqService } from '../services/groq.js';
import { ScriptRequest, ToolResponse } from '../types/index.js';
import { DEFAULT_MODELS } from '../config/groq.js';

export class PythonScriptGenerator {
  private groqService: GroqService;

  constructor(groqService: GroqService) {
    this.groqService = groqService;
  }

  async generate(request: ScriptRequest): Promise<ToolResponse> {
    const model = request.model || DEFAULT_MODELS.pythonScript;
    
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
          text: `Error generating Python script: ${error instanceof Error ? error.message : 'Unknown error'}`
        }],
        isError: true
      };
    }
  }

  private buildSystemPrompt(request: ScriptRequest): string {
    return `You are an expert Python developer specializing in creating production-ready, robust scripts. Generate clean, efficient, and well-documented Python code that follows best practices.

Key requirements:
- Write production-ready code with proper error handling
- Include comprehensive docstrings and comments
- Follow PEP 8 style guidelines
- Include type hints where appropriate
- Add logging functionality
- Include proper imports and dependencies
- Make code modular and reusable
${request.includeTests ? '- Include comprehensive unit tests' : ''}
${request.includeDocumentation ? '- Include detailed documentation and usage examples' : ''}

Generate code for complexity level: ${request.complexity || 'intermediate'}
${request.framework ? `Use framework/library: ${request.framework}` : ''}`;
  }

  private buildUserPrompt(request: ScriptRequest): string {
    return `Create a Python script that: ${request.description}

Please provide:
1. The complete Python script
2. Requirements.txt file if external dependencies are needed
3. Usage examples
${request.includeTests ? '4. Unit tests' : ''}
${request.includeDocumentation ? '5. README documentation' : ''}`;
  }
}

import { GroqService } from '../services/groq.js';
import { APIClientRequest, ToolResponse } from '../types/index.js';
import { DEFAULT_MODELS } from '../config/groq.js';

export class APIClientGenerator {
  private groqService: GroqService;

  constructor(groqService: GroqService) {
    this.groqService = groqService;
  }

  async generate(request: APIClientRequest): Promise<ToolResponse> {
    const model = request.model || DEFAULT_MODELS.apiClient;
    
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
          text: `Error generating API client: ${error instanceof Error ? error.message : 'Unknown error'}`
        }],
        isError: true
      };
    }
  }

  private buildSystemPrompt(request: APIClientRequest): string {
    return `You are an expert in creating robust API client libraries. Generate production-ready Python API clients with proper error handling, rate limiting, and async support.

Key requirements:
- Include proper authentication handling
- Implement rate limiting and retry mechanisms
- Add comprehensive error handling
- Include async/await support
- Add proper logging and debugging
- Include type hints and documentation
- Make clients extensible and maintainable`;
  }

  private buildUserPrompt(request: APIClientRequest): string {
    return `Create an API client for:

API Name: ${request.apiName}
API Documentation: ${request.apiDocumentation}
Authentication: ${request.authType}
Include Async: ${request.includeAsync ? 'Yes' : 'No'}
Rate Limiting: ${request.includeRateLimiting ? 'Yes' : 'No'}

Please provide:
1. Complete Python API client library
2. Authentication handler
3. Error handling and retry logic
4. Usage examples and documentation
5. Requirements.txt
6. Unit tests for the client`;
  }
}

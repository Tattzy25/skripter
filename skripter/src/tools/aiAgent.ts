import { GroqService } from '../services/groq.js';
import { AgentRequest, ToolResponse } from '../types/index.js';
import { DEFAULT_MODELS } from '../config/groq.js';

export class AIAgentGenerator {
  private groqService: GroqService;

  constructor(groqService: GroqService) {
    this.groqService = groqService;
  }

  async generate(request: AgentRequest): Promise<ToolResponse> {
    const model = request.model || DEFAULT_MODELS.aiAgent;
    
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
          text: `Error generating AI agent: ${error instanceof Error ? error.message : 'Unknown error'}`
        }],
        isError: true
      };
    }
  }

  private buildSystemPrompt(request: AgentRequest): string {
    return `You are an expert AI engineer specializing in creating intelligent agents with tool calling capabilities. Create production-ready AI agents that are autonomous, efficient, and capable of complex reasoning.

Key requirements:
- Create agents with proper tool calling mechanisms
- Include robust error handling and retries
- Implement proper logging and monitoring
- Use async/await patterns for efficiency
- Include configuration management
- Make agents modular and extensible
- Include proper authentication handling
${request.mcpServers ? '- Include MCP server integration capabilities' : ''}

Generate code for complexity level: ${request.complexity || 'intermediate'}`;
  }

  private buildUserPrompt(request: AgentRequest): string {
    return `Create an AI agent with the following specifications:

Purpose: ${request.purpose}
Capabilities: ${request.capabilities.join(', ')}
${request.integrations ? `Integrations: ${request.integrations.join(', ')}` : ''}
${request.mcpServers ? `MCP Servers: ${request.mcpServers.join(', ')}` : ''}

Please provide:
1. Complete Python agent code
2. Configuration file (YAML or JSON)
3. Requirements.txt
4. Usage examples and documentation
5. Docker configuration if needed`;
  }
}

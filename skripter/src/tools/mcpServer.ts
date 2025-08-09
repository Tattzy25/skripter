import { GroqService } from '../services/groq.js';
import { MCPServerRequest, ToolResponse } from '../types/index.js';
import { DEFAULT_MODELS } from '../config/groq.js';

export class MCPServerGenerator {
  private groqService: GroqService;

  constructor(groqService: GroqService) {
    this.groqService = groqService;
  }

  async generate(request: MCPServerRequest): Promise<ToolResponse> {
    const model = request.model || DEFAULT_MODELS.mcpServer;
    
    const systemPrompt = this.buildSystemPrompt();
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
          text: `Error generating MCP server: ${error instanceof Error ? error.message : 'Unknown error'}`
        }],
        isError: true
      };
    }
  }

  private buildSystemPrompt(): string {
    return `You are an expert in creating Model Context Protocol (MCP) servers. Generate complete, production-ready MCP servers with proper TypeScript implementation.

Key requirements:
- Use the official MCP SDK
- Implement proper tool and resource handlers
- Include comprehensive error handling
- Follow MCP best practices and standards
- Include proper TypeScript types
- Add comprehensive documentation
- Include configuration and setup instructions`;
  }

  private buildUserPrompt(request: MCPServerRequest): string {
    return `Create an MCP server with the following specifications:

Server Name: ${request.serverName}
Tools to provide: ${request.tools.join(', ')}
${request.apiIntegrations ? `API Integrations: ${request.apiIntegrations.join(', ')}` : ''}
${request.resources ? `Resources: ${request.resources.join(', ')}` : ''}

Please provide:
1. Complete TypeScript MCP server code
2. Package.json with dependencies
3. TypeScript configuration
4. Installation and setup instructions
5. Usage examples and documentation`;
  }
}

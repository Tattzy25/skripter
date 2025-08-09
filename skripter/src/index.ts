#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';

import { GroqService } from './services/groq.js';
import { GROQ_MODELS } from './config/groq.js';
import {
  PythonScriptGenerator,
  AIAgentGenerator,
  MCPServerGenerator,
  AutomationGenerator,
  APIClientGenerator,
  CodeOptimizer,
} from './tools/index.js';
import {
  ScriptRequest,
  AgentRequest,
  MCPServerRequest,
  AutomationRequest,
  APIClientRequest,
  OptimizationRequest,
} from './types/index.js';

const GROQ_API_KEY = process.env.GROQ_API_KEY;
if (!GROQ_API_KEY) {
  throw new Error('GROQ_API_KEY environment variable is required');
}

class SkripterMCP {
  private server: Server;
  private groqService: GroqService;
  private pythonGenerator: PythonScriptGenerator;
  private aiAgentGenerator: AIAgentGenerator;
  private mcpServerGenerator: MCPServerGenerator;
  private automationGenerator: AutomationGenerator;
  private apiClientGenerator: APIClientGenerator;
  private codeOptimizer: CodeOptimizer;

  constructor() {
    this.server = new Server(
      {
        name: 'skripter-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.groqService = new GroqService(GROQ_API_KEY!);
    
    // Initialize all generators
    this.pythonGenerator = new PythonScriptGenerator(this.groqService);
    this.aiAgentGenerator = new AIAgentGenerator(this.groqService);
    this.mcpServerGenerator = new MCPServerGenerator(this.groqService);
    this.automationGenerator = new AutomationGenerator(this.groqService);
    this.apiClientGenerator = new APIClientGenerator(this.groqService);
    this.codeOptimizer = new CodeOptimizer(this.groqService);

    this.setupToolHandlers();
    
    // Error handling
    this.server.onerror = (error) => console.error('[MCP Error]', error);
    process.on('SIGINT', async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: 'generate_python_script',
          description: 'Generate production-ready Python scripts for any purpose',
          inputSchema: {
            type: 'object',
            properties: {
              description: {
                type: 'string',
                description: 'Detailed description of what the script should do',
              },
              complexity: {
                type: 'string',
                enum: ['simple', 'intermediate', 'advanced'],
                description: 'Complexity level of the script',
                default: 'intermediate'
              },
              framework: {
                type: 'string',
                description: 'Specific framework or library to use (e.g., FastAPI, Django, Selenium)',
              },
              includeTests: {
                type: 'boolean',
                description: 'Include unit tests',
                default: true
              },
              includeDocumentation: {
                type: 'boolean',
                description: 'Include comprehensive documentation',
                default: true
              },
              model: {
                type: 'string',
                enum: Object.keys(GROQ_MODELS),
                description: 'Groq model to use for generation',
                default: 'llama-3.1-70b-versatile'
              }
            },
            required: ['description'],
          },
        },
        {
          name: 'generate_ai_agent',
          description: 'Generate intelligent AI agents with tool calling capabilities',
          inputSchema: {
            type: 'object',
            properties: {
              purpose: {
                type: 'string',
                description: 'What the AI agent should accomplish',
              },
              capabilities: {
                type: 'array',
                items: { type: 'string' },
                description: 'List of capabilities the agent should have',
              },
              integrations: {
                type: 'array',
                items: { type: 'string' },
                description: 'APIs and services to integrate with',
              },
              mcpServers: {
                type: 'array',
                items: { type: 'string' },
                description: 'MCP servers the agent should connect to',
              },
              complexity: {
                type: 'string',
                enum: ['simple', 'intermediate', 'advanced'],
                description: 'Complexity level of the agent',
                default: 'intermediate'
              },
              model: {
                type: 'string',
                enum: Object.keys(GROQ_MODELS),
                description: 'Groq model to use for generation',
                default: 'llama3-groq-70b-8192-tool-use-preview'
              }
            },
            required: ['purpose', 'capabilities'],
          },
        },
        {
          name: 'generate_mcp_server',
          description: 'Generate complete MCP servers with custom tools and capabilities',
          inputSchema: {
            type: 'object',
            properties: {
              serverName: {
                type: 'string',
                description: 'Name of the MCP server',
              },
              tools: {
                type: 'array',
                items: { type: 'string' },
                description: 'Tools the MCP server should provide',
              },
              apiIntegrations: {
                type: 'array',
                items: { type: 'string' },
                description: 'External APIs to integrate with',
              },
              resources: {
                type: 'array',
                items: { type: 'string' },
                description: 'Resources the server should expose',
              },
              model: {
                type: 'string',
                enum: Object.keys(GROQ_MODELS),
                description: 'Groq model to use for generation',
                default: 'llama-3.1-70b-versatile'
              }
            },
            required: ['serverName', 'tools'],
          },
        },
        {
          name: 'generate_automation_script',
          description: 'Generate automation scripts for system tasks, web scraping, data processing',
          inputSchema: {
            type: 'object',
            properties: {
              taskType: {
                type: 'string',
                enum: ['web_scraping', 'data_processing', 'file_management', 'system_automation', 'api_automation'],
                description: 'Type of automation task',
              },
              description: {
                type: 'string',
                description: 'Detailed description of the automation task',
              },
              schedule: {
                type: 'string',
                description: 'Schedule for the automation (cron format, or descriptive)',
              },
              errorHandling: {
                type: 'boolean',
                description: 'Include comprehensive error handling',
                default: true
              },
              logging: {
                type: 'boolean',
                description: 'Include logging functionality',
                default: true
              },
              model: {
                type: 'string',
                enum: Object.keys(GROQ_MODELS),
                description: 'Groq model to use for generation',
                default: 'mixtral-8x7b-32768'
              }
            },
            required: ['taskType', 'description'],
          },
        },
        {
          name: 'generate_api_client',
          description: 'Generate robust API client libraries and wrappers',
          inputSchema: {
            type: 'object',
            properties: {
              apiName: {
                type: 'string',
                description: 'Name of the API',
              },
              apiDocumentation: {
                type: 'string',
                description: 'API documentation URL or description of endpoints',
              },
              authType: {
                type: 'string',
                enum: ['api_key', 'oauth', 'bearer_token', 'basic_auth', 'none'],
                description: 'Authentication method',
              },
              includeAsync: {
                type: 'boolean',
                description: 'Include asynchronous methods',
                default: true
              },
              includeRateLimiting: {
                type: 'boolean',
                description: 'Include rate limiting protection',
                default: true
              },
              model: {
                type: 'string',
                enum: Object.keys(GROQ_MODELS),
                description: 'Groq model to use for generation',
                default: 'llama-3.1-70b-versatile'
              }
            },
            required: ['apiName', 'apiDocumentation'],
          },
        },
        {
          name: 'optimize_existing_script',
          description: 'Analyze and optimize existing Python scripts for performance and maintainability',
          inputSchema: {
            type: 'object',
            properties: {
              existingCode: {
                type: 'string',
                description: 'The existing Python code to optimize',
              },
              optimizationGoals: {
                type: 'array',
                items: { 
                  type: 'string',
                  enum: ['performance', 'memory_usage', 'readability', 'maintainability', 'error_handling', 'security']
                },
                description: 'What aspects to optimize for',
              },
              targetPythonVersion: {
                type: 'string',
                description: 'Target Python version (e.g., 3.11, 3.12)',
                default: '3.11'
              },
              model: {
                type: 'string',
                enum: Object.keys(GROQ_MODELS),
                description: 'Groq model to use for optimization',
                default: 'llama-3.1-70b-versatile'
              }
            },
            required: ['existingCode', 'optimizationGoals'],
          },
        },
        {
          name: 'list_groq_models',
          description: 'List available Groq models and their capabilities',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'generate_python_script':
            return await this.pythonGenerator.generate(args as unknown as ScriptRequest);
          
          case 'generate_ai_agent':
            return await this.aiAgentGenerator.generate(args as unknown as AgentRequest);
          
          case 'generate_mcp_server':
            return await this.mcpServerGenerator.generate(args as unknown as MCPServerRequest);
          
          case 'generate_automation_script':
            return await this.automationGenerator.generate(args as unknown as AutomationRequest);
          
          case 'generate_api_client':
            return await this.apiClientGenerator.generate(args as unknown as APIClientRequest);
          
          case 'optimize_existing_script':
            return await this.codeOptimizer.optimize(args as unknown as OptimizationRequest);
          
          case 'list_groq_models':
            return await this.listGroqModels();
          
          default:
            throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
        }
      } catch (error) {
        console.error(`Error in ${name}:`, error);
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  private async listGroqModels() {
    const modelList = Object.entries(GROQ_MODELS)
      .map(([model, description]) => `• ${model}: ${description}`)
      .join('\n');

    return {
      content: [
        {
          type: 'text',
          text: `Available Groq Models for Script Generation:\n\n${modelList}\n\nRecommended models:\n• For Python scripts: llama-3.1-70b-versatile\n• For AI agents: llama3-groq-70b-8192-tool-use-preview\n• For automation: mixtral-8x7b-32768\n• For fast generation: llama-3.1-8b-instant`,
        },
      ],
    };
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Skripter MCP server running on stdio - Ready to generate powerful scripts!');
  }
}

const server = new SkripterMCP();
server.run().catch(console.error);

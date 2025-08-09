export interface ScriptRequest {
  description: string;
  language?: string;
  framework?: string;
  complexity?: 'simple' | 'intermediate' | 'advanced';
  includeTests?: boolean;
  includeDocumentation?: boolean;
  model?: string;
}

export interface AgentRequest {
  purpose: string;
  capabilities: string[];
  integrations?: string[];
  mcpServers?: string[];
  complexity?: 'simple' | 'intermediate' | 'advanced';
  model?: string;
}

export interface MCPServerRequest {
  serverName: string;
  tools: string[];
  apiIntegrations?: string[];
  resources?: string[];
  model?: string;
}

export interface AutomationRequest {
  taskType: 'web_scraping' | 'data_processing' | 'file_management' | 'system_automation' | 'api_automation';
  description: string;
  schedule?: string;
  errorHandling?: boolean;
  logging?: boolean;
  model?: string;
}

export interface APIClientRequest {
  apiName: string;
  apiDocumentation: string;
  authType: 'api_key' | 'oauth' | 'bearer_token' | 'basic_auth' | 'none';
  includeAsync?: boolean;
  includeRateLimiting?: boolean;
  model?: string;
}

export interface OptimizationRequest {
  existingCode: string;
  optimizationGoals: ('performance' | 'memory_usage' | 'readability' | 'maintainability' | 'error_handling' | 'security')[];
  targetPythonVersion?: string;
  model?: string;
}

export interface GroqModels {
  [key: string]: string;
}

export interface ToolResponse {
  content: Array<{
    type: string;
    text: string;
  }>;
  isError?: boolean;
}

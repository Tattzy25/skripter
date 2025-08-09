import { GroqModels } from '../types/index.js';

export const GROQ_MODELS: GroqModels = {
  'llama-3.1-70b-versatile': 'High performance for complex scripts',
  'llama-3.1-8b-instant': 'Fast generation for simple scripts', 
  'llama3-groq-70b-8192-tool-use-preview': 'Specialized for tool use and agents',
  'llama3-groq-8b-8192-tool-use-preview': 'Fast tool-use specialized model',
  'mixtral-8x7b-32768': 'Great for multi-language code generation'
};

export const DEFAULT_MODELS = {
  pythonScript: 'llama-3.1-70b-versatile',
  aiAgent: 'llama3-groq-70b-8192-tool-use-preview',
  mcpServer: 'llama-3.1-70b-versatile',
  automation: 'mixtral-8x7b-32768',
  apiClient: 'llama-3.1-70b-versatile',
  optimization: 'llama-3.1-70b-versatile'
};

export const MODEL_CONFIGS = {
  temperature: 0.1,
  maxTokens: 8192
};

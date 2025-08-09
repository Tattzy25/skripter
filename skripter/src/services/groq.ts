import Groq from 'groq-sdk';
import { MODEL_CONFIGS } from '../config/groq.js';

export class GroqService {
  private groq: Groq;

  constructor(apiKey: string) {
    this.groq = new Groq({ apiKey });
  }

  async generateContent(systemPrompt: string, userPrompt: string, model: string): Promise<string> {
    try {
      const response = await this.groq.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        model,
        temperature: MODEL_CONFIGS.temperature,
        max_tokens: MODEL_CONFIGS.maxTokens,
      });

      return response.choices[0]?.message?.content || 'No response generated';
    } catch (error) {
      console.error('Groq API error:', error);
      throw new Error(`Failed to generate content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateWithTools(systemPrompt: string, userPrompt: string, model: string, tools?: any[]): Promise<string> {
    try {
      const requestConfig: any = {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        model,
        temperature: MODEL_CONFIGS.temperature,
        max_tokens: MODEL_CONFIGS.maxTokens,
      };

      if (tools && tools.length > 0) {
        requestConfig.tools = tools;
        requestConfig.tool_choice = 'auto';
      }

      const response = await this.groq.chat.completions.create(requestConfig);
      
      return response.choices[0]?.message?.content || 'No response generated';
    } catch (error) {
      console.error('Groq API error with tools:', error);
      throw new Error(`Failed to generate content with tools: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

import Anthropic from '@anthropic-ai/sdk';
import type { Persona } from '@ai-council/shared';
import { getApiKey } from './settings';

export async function askPersona(persona: Persona, question: string): Promise<{
  response: string;
  tokensUsed: number;
  error?: string;
}> {
  try {
    // Get API key from settings or environment
    const apiKey = getApiKey() || process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      throw new Error('Anthropic API key not configured');
    }

    const anthropic = new Anthropic({ apiKey });

    const message = await anthropic.messages.create({
      model: persona.model,
      max_tokens: 4096,
      temperature: persona.temperature,
      system: persona.systemPrompt,
      messages: [
        {
          role: 'user',
          content: question,
        },
      ],
    });

    // Extract text content from response
    const textContent = message.content
      .filter((block) => block.type === 'text')
      .map((block) => (block as any).text)
      .join('\n');

    return {
      response: textContent,
      tokensUsed: message.usage.input_tokens + message.usage.output_tokens,
    };
  } catch (error: any) {
    console.error(`Error asking persona ${persona.name}:`, error);
    return {
      response: '',
      tokensUsed: 0,
      error: error.message || 'Failed to get response from AI',
    };
  }
}

import Anthropic from '@anthropic-ai/sdk';
import { v4 as uuidv4 } from 'uuid';
import type {
  CouncilQuestion,
  CouncilSession,
  DiscussionMessage,
  CouncilDeliberation,
  Persona,
} from '@ai-council/shared';
import { getAllPersonas, getPersonaById } from './persona';
import { getApiKey } from './settings';
import { saveSession } from './session-history';

interface ConversationContext {
  messages: DiscussionMessage[];
  personaTurnCounts: Map<string, number>;
}

export async function askDeliberativeCouncil(
  input: CouncilQuestion
): Promise<CouncilSession> {
  const { question, personaIds, maxTurnsPerPersona = 2, maxTotalTurns = 6 } = input;

  // Get personas to participate
  let personas =
    personaIds && personaIds.length > 0
      ? personaIds.map((id) => getPersonaById(id)).filter((p) => p !== null)
      : getAllPersonas();

  if (personas.length === 0) {
    throw new Error('No personas available for council discussion');
  }

  // Initialize conversation context
  const context: ConversationContext = {
    messages: [],
    personaTurnCounts: new Map(personas.map((p) => [p!.id, 0])),
  };

  let totalTurns = 0;
  let reachedConsensus = false;
  let consensusReason = '';
  let totalTokens = 0;

  // Deliberation loop
  while (totalTurns < maxTotalTurns && !reachedConsensus) {
    // Each persona gets a turn in round-robin fashion
    for (const persona of personas) {
      if (!persona) continue;

      const turnCount = context.personaTurnCounts.get(persona.id) || 0;

      // Skip if this persona has reached their max turns
      if (turnCount >= maxTurnsPerPersona) {
        continue;
      }

      // Generate response from this persona
      const result = await generatePersonaResponse(
        persona,
        question,
        context.messages,
        totalTurns === 0 && turnCount === 0 // Is this the first message overall?
      );

      if (!result.error) {
        const message: DiscussionMessage = {
          personaId: persona.id,
          personaName: persona.name,
          personaRole: persona.role,
          message: result.response,
          turnNumber: totalTurns,
          tokensUsed: result.tokensUsed,
          timestamp: new Date().toISOString(),
        };

        context.messages.push(message);
        context.personaTurnCounts.set(persona.id, turnCount + 1);
        totalTokens += result.tokensUsed;
        totalTurns++;
      }

      // Check for consensus after minimum turns (at least 1 full round)
      if (totalTurns >= personas.length) {
        const consensusCheck = await checkForConsensus(
          question,
          context.messages,
          personas
        );

        if (consensusCheck.hasConsensus) {
          reachedConsensus = true;
          consensusReason = consensusCheck.reason;
          totalTokens += consensusCheck.tokensUsed;
          break;
        }
      }

      // Stop if we've reached total turn limit
      if (totalTurns >= maxTotalTurns) {
        break;
      }
    }
  }

  // Generate final consensus response
  const finalResponse = await generateConsensusResponse(
    question,
    context.messages,
    reachedConsensus,
    consensusReason
  );
  totalTokens += finalResponse.tokensUsed;

  const deliberation: CouncilDeliberation = {
    discussion: context.messages,
    reachedConsensus,
    consensusReason,
    totalTurns,
  };

  const session: CouncilSession = {
    id: uuidv4(),
    question,
    responses: [], // Empty for backward compatibility
    deliberation,
    finalResponse: finalResponse.response,
    createdAt: new Date().toISOString(),
    totalTokens,
  };

  // Save session to database
  try {
    saveSession(session);
  } catch (error) {
    console.error('Failed to save session to database:', error);
    // Don't fail the request if saving fails
  }

  return session;
}

async function generatePersonaResponse(
  persona: Persona,
  originalQuestion: string,
  conversationHistory: DiscussionMessage[],
  isFirstMessage: boolean
): Promise<{ response: string; tokensUsed: number; error?: string }> {
  try {
    const apiKey = getApiKey() || process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('Anthropic API key not configured');
    }

    const anthropic = new Anthropic({ apiKey });

    // Build conversation context
    let prompt: string;

    if (isFirstMessage) {
      // First persona to speak - just answer the question
      prompt = `The council has been asked: "${originalQuestion}"\n\nProvide your initial perspective on this question. Keep your response focused and concise (2-3 paragraphs).`;
    } else {
      // Subsequent responses - respond to the ongoing discussion
      const discussionContext = conversationHistory
        .map(
          (msg) =>
            `**${msg.personaName}** (${msg.personaRole}):\n${msg.message}`
        )
        .join('\n\n---\n\n');

      prompt = `The council is discussing: "${originalQuestion}"\n\n**Discussion so far:**\n\n${discussionContext}\n\n---\n\nBased on the discussion above, provide your perspective. You may:\n- Build on points made by others\n- Respectfully challenge or question assumptions\n- Offer a different angle or consideration\n- Synthesize ideas from multiple viewpoints\n\nKeep your response concise (2-3 paragraphs) and add value to the discussion.`;
    }

    const message = await anthropic.messages.create({
      model: persona.model,
      max_tokens: 1024,
      temperature: persona.temperature,
      system: persona.systemPrompt,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const textContent = message.content
      .filter((block) => block.type === 'text')
      .map((block) => (block as any).text)
      .join('\n');

    return {
      response: textContent,
      tokensUsed: message.usage.input_tokens + message.usage.output_tokens,
    };
  } catch (error: any) {
    console.error(`Error generating response for persona ${persona.name}:`, error);
    return {
      response: '',
      tokensUsed: 0,
      error: error.message || 'Failed to get response',
    };
  }
}

async function checkForConsensus(
  originalQuestion: string,
  conversationHistory: DiscussionMessage[],
  personas: (Persona | null)[]
): Promise<{ hasConsensus: boolean; reason: string; tokensUsed: number }> {
  try {
    const apiKey = getApiKey() || process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return { hasConsensus: false, reason: '', tokensUsed: 0 };
    }

    const anthropic = new Anthropic({ apiKey });

    const discussionContext = conversationHistory
      .map(
        (msg) =>
          `**${msg.personaName}** (${msg.personaRole}):\n${msg.message}`
      )
      .join('\n\n---\n\n');

    const prompt = `You are analyzing a council discussion to determine if consensus has been reached.

**Original Question:** "${originalQuestion}"

**Discussion:**
${discussionContext}

---

Analyze whether the council members have reached a meaningful consensus or convergence of views. Consensus means:
- Key points of agreement have emerged
- Major concerns have been addressed
- A coherent synthesis of perspectives is possible
- Further discussion would likely be repetitive

Respond in this exact format:
CONSENSUS: YES or NO
REASON: Brief explanation (one sentence)

Be strict - only declare consensus if there's clear alignment, not just politeness or superficial agreement.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929', // Use a fast, reliable model
      max_tokens: 200,
      temperature: 0.3,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const textContent = message.content
      .filter((block) => block.type === 'text')
      .map((block) => (block as any).text)
      .join('\n');

    const consensusMatch = textContent.match(/CONSENSUS:\s*(YES|NO)/i);
    const reasonMatch = textContent.match(/REASON:\s*(.+)/i);

    const hasConsensus = consensusMatch?.[1]?.toUpperCase() === 'YES';
    const reason = reasonMatch?.[1]?.trim() || 'Analysis completed';

    return {
      hasConsensus,
      reason,
      tokensUsed: message.usage.input_tokens + message.usage.output_tokens,
    };
  } catch (error: any) {
    console.error('Error checking consensus:', error);
    return { hasConsensus: false, reason: '', tokensUsed: 0 };
  }
}

async function generateConsensusResponse(
  originalQuestion: string,
  conversationHistory: DiscussionMessage[],
  reachedConsensus: boolean,
  consensusReason: string
): Promise<{ response: string; tokensUsed: number }> {
  try {
    const apiKey = getApiKey() || process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('Anthropic API key not configured');
    }

    const anthropic = new Anthropic({ apiKey });

    const discussionContext = conversationHistory
      .map(
        (msg) =>
          `**${msg.personaName}** (${msg.personaRole}):\n${msg.message}`
      )
      .join('\n\n---\n\n');

    const prompt = `You are synthesizing a council discussion into a final response.

**Original Question:** "${originalQuestion}"

**Discussion:**
${discussionContext}

---

**Status:** ${reachedConsensus ? `Consensus reached - ${consensusReason}` : 'Discussion concluded (turn limit reached)'}

Create a comprehensive final response that:
1. Synthesizes the key insights from all perspectives
2. Identifies points of agreement and convergence
3. Acknowledges any remaining differences or tensions
4. Provides a balanced, actionable conclusion

Write in a clear, authoritative voice that represents the collective wisdom of the council. Structure your response with clear sections or paragraphs.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2048,
      temperature: 0.5,
      system: 'You are a skilled facilitator who synthesizes diverse perspectives into coherent, actionable guidance.',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const textContent = message.content
      .filter((block) => block.type === 'text')
      .map((block) => (block as any).text)
      .join('\n');

    return {
      response: textContent,
      tokensUsed: message.usage.input_tokens + message.usage.output_tokens,
    };
  } catch (error: any) {
    console.error('Error generating consensus response:', error);
    return {
      response: 'Unable to generate consensus response. Please review the discussion above.',
      tokensUsed: 0,
    };
  }
}

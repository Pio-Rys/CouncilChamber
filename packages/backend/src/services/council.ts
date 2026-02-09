import { v4 as uuidv4 } from 'uuid';
import type { CouncilQuestion, CouncilResponse, CouncilSession } from '@ai-council/shared';
import { getAllPersonas, getPersonaById } from './persona';
import { askPersona } from './anthropic';

export async function askCouncil(input: CouncilQuestion): Promise<CouncilSession> {
  const { question, personaIds } = input;

  // Get personas to ask
  let personas = personaIds && personaIds.length > 0
    ? personaIds.map(id => getPersonaById(id)).filter(p => p !== null)
    : getAllPersonas();

  if (personas.length === 0) {
    throw new Error('No personas available to ask');
  }

  // Ask all personas in parallel
  const responsePromises = personas.map(async (persona) => {
    const result = await askPersona(persona!, question);

    const response: CouncilResponse = {
      personaId: persona!.id,
      personaName: persona!.name,
      personaRole: persona!.role,
      response: result.response,
      model: persona!.model,
      tokensUsed: result.tokensUsed,
      error: result.error,
    };

    return response;
  });

  const responses = await Promise.all(responsePromises);

  // Calculate total tokens
  const totalTokens = responses.reduce((sum, r) => sum + (r.tokensUsed || 0), 0);

  const session: CouncilSession = {
    id: uuidv4(),
    question,
    responses,
    createdAt: new Date().toISOString(),
    totalTokens,
  };

  // TODO: Optionally save session to database for history

  return session;
}

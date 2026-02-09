import { useMutation } from '@tanstack/react-query';
import type { CouncilQuestion, CouncilSession } from '@ai-council/shared';
import { fetchApi } from './client';

// Ask council mutation (original parallel mode)
export function useAskCouncil() {
  return useMutation({
    mutationFn: (input: CouncilQuestion) =>
      fetchApi<CouncilSession>('/council/ask', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
  });
}

// Deliberative council mutation (new conversational mode)
export function useDeliberativeCouncil() {
  return useMutation({
    mutationFn: (input: CouncilQuestion) =>
      fetchApi<CouncilSession>('/council/deliberate', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
  });
}

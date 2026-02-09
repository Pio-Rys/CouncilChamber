import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { CouncilSession } from '@ai-council/shared';
import { fetchApi } from './client';

interface SessionSummary {
  id: string;
  question: string;
  createdAt: string;
  totalTokens: number;
  reachedConsensus: boolean;
  totalTurns: number;
  hasDeliberation: boolean;
}

// Get all sessions
export function useSessions() {
  return useQuery({
    queryKey: ['sessions'],
    queryFn: () => fetchApi<SessionSummary[]>('/sessions'),
  });
}

// Get specific session by ID
export function useSession(id: string | undefined) {
  return useQuery({
    queryKey: ['sessions', id],
    queryFn: () => fetchApi<CouncilSession>(`/sessions/${id}`),
    enabled: !!id,
  });
}

// Delete session mutation
export function useDeleteSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      fetchApi(`/sessions/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      // Invalidate sessions list to refresh
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
  });
}

// Delete all sessions mutation
export function useDeleteAllSessions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      fetchApi('/sessions', {
        method: 'DELETE',
      }),
    onSuccess: () => {
      // Invalidate sessions list to refresh
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
  });
}

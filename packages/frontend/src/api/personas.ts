import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  Persona,
  CreatePersonaInput,
  UpdatePersonaInput,
} from '@ai-council/shared';
import { fetchApi } from './client';

// Query keys
export const personaKeys = {
  all: ['personas'] as const,
  detail: (id: string) => ['personas', id] as const,
};

// Fetch all personas
export function usePersonas() {
  return useQuery({
    queryKey: personaKeys.all,
    queryFn: () => fetchApi<Persona[]>('/personas'),
  });
}

// Fetch single persona
export function usePersona(id: string) {
  return useQuery({
    queryKey: personaKeys.detail(id),
    queryFn: () => fetchApi<Persona>(`/personas/${id}`),
    enabled: !!id,
  });
}

// Create persona mutation
export function useCreatePersona() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreatePersonaInput) =>
      fetchApi<Persona>('/personas', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: personaKeys.all });
    },
  });
}

// Update persona mutation
export function useUpdatePersona() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdatePersonaInput }) =>
      fetchApi<Persona>(`/personas/${id}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: personaKeys.all });
      queryClient.invalidateQueries({ queryKey: personaKeys.detail(id) });
    },
  });
}

// Delete persona mutation
export function useDeletePersona() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      fetchApi<{ deleted: boolean }>(`/personas/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: personaKeys.all });
    },
  });
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchApi } from './client';

interface SettingsResponse {
  apiKey: string | null;
  hasApiKey: boolean;
}

// Query keys
export const settingsKeys = {
  all: ['settings'] as const,
};

// Fetch settings
export function useSettings() {
  return useQuery({
    queryKey: settingsKeys.all,
    queryFn: () => fetchApi<SettingsResponse>('/settings'),
  });
}

// Update API key mutation
export function useUpdateApiKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (apiKey: string) =>
      fetchApi<{ updated: boolean }>('/settings/api-key', {
        method: 'PUT',
        body: JSON.stringify({ apiKey }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.all });
    },
  });
}

// Test API key mutation
export function useTestApiKey() {
  return useMutation({
    mutationFn: (apiKey?: string) =>
      fetchApi<{ valid: boolean }>('/settings/test-api-key', {
        method: 'POST',
        body: JSON.stringify({ apiKey }),
      }),
  });
}

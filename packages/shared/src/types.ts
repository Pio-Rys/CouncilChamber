// Anthropic Model Types
export const ANTHROPIC_MODELS = [
  'claude-opus-4-6',
  'claude-sonnet-4-5-20250929',
  'claude-haiku-4-5-20251001',
  'claude-3-5-sonnet-20241022',
  'claude-3-5-haiku-20241022'
] as const;

export type AnthropicModel = typeof ANTHROPIC_MODELS[number];

// Persona Types
export interface Persona {
  id: string;
  name: string;
  role: string;
  systemPrompt: string;
  model: AnthropicModel;
  temperature: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePersonaInput {
  name: string;
  role: string;
  systemPrompt: string;
  model: AnthropicModel;
  temperature: number;
}

export interface UpdatePersonaInput {
  name?: string;
  role?: string;
  systemPrompt?: string;
  model?: AnthropicModel;
  temperature?: number;
}

// Council Session Types
export interface CouncilQuestion {
  question: string;
  personaIds?: string[];
  maxTurnsPerPersona?: number; // Max responses per persona (default: 2)
  maxTotalTurns?: number; // Max total discussion turns (default: 6)
}

export interface CouncilResponse {
  personaId: string;
  personaName: string;
  personaRole: string;
  response: string;
  model: AnthropicModel;
  tokensUsed?: number;
  error?: string;
}

// New types for deliberative council
export interface DiscussionMessage {
  personaId: string;
  personaName: string;
  personaRole: string;
  message: string;
  turnNumber: number;
  tokensUsed?: number;
  timestamp: string;
}

export interface CouncilDeliberation {
  discussion: DiscussionMessage[];
  reachedConsensus: boolean;
  consensusReason?: string;
  totalTurns: number;
}

export interface CouncilSession {
  id: string;
  question: string;
  responses: CouncilResponse[]; // For backward compatibility
  deliberation?: CouncilDeliberation; // New deliberative format
  finalResponse?: string; // Consensus response
  createdAt: string;
  totalTokens?: number;
}

// Settings Types
export interface AppSettings {
  apiKey?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}

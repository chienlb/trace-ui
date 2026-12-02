export type ProviderId = 'openai' | 'anthropic' | 'gemini' | 'groq' | 'you'
export type AgentProviderId = 'openai' | 'anthropic' | 'gemini' | 'groq'
export type AllowedTool = 'current_time'

export interface ApiSuccessEnvelope<T> {
  success: true
  data: T
  meta?: {
    geoip?: Record<string, unknown>
    [key: string]: unknown
  }
}

export interface ApiErrorEnvelope {
  success: false
  statusCode: number
  message: string
  meta?: {
    geoip?: Record<string, unknown>
    [key: string]: unknown
  }
}

export interface AgentModelPrice {
  id: string
  inputPricePerMillionTokensUsd?: number
  outputPricePerMillionTokensUsd?: number
}

export interface ProviderCatalogItem {
  id: ProviderId
  label: string
  configured: boolean
  chatModel: string
  chat: {
    streaming: boolean
    maxInputCharacters: number
    maxOutputTokens: number | null
  }
  agent: {
    supported: boolean
    models: AgentModelPrice[]
  }
}

export interface ModelsCatalogData {
  defaultProvider: ProviderId
  providers: ProviderCatalogItem[]
  embedding: {
    provider: string
    model: string
    dimensions: number
    maxDocumentCharacters: number
  }
}

export interface AuthTokensPayload {
  accessToken: string
  refreshToken: string
  user?: ApiUser
}

export interface ApiUser {
  id: string
  email: string
  name?: string | null
  role?: string | null
  createdAt?: string
}

export interface Workspace {
  id: string
  name: string
  createdAt?: string
  updatedAt?: string
}

export interface Conversation {
  id: string
  workspaceId: string
  name: string
  createdAt?: string
  updatedAt?: string
}

export type MessageRole = 'USER' | 'ASSISTANT' | 'SYSTEM'

export interface ApiMessage {
  id: string
  conversationId?: string
  role: MessageRole
  content: string
  provider?: ProviderId
  model?: string
  createdAt?: string
  updatedAt?: string
}

export interface ReplyJsonResponse {
  user: ApiMessage
  assistant: ApiMessage
  provider: ProviderId
}

export type ReplyStreamEvent =
  | { type: 'start' }
  | { type: 'provider'; provider: ProviderId; model?: string }
  | { type: 'delta'; text: string }
  | { type: 'done'; assistant: ApiMessage; provider: ProviderId }
  | { type: 'error'; message: string; statusCode?: number }

export interface UsageStats {
  period: {
    start: string
    end: string
  }
  requests: {
    used: number
    limit: number
    remaining: number
    completed: number
    failed: number
  }
  tokens: {
    input: number
    output: number
    total: number
    reportedRequests: number
  }
  estimatedCostUsd: number
}

export interface KnowledgeDocument {
  id: string
  workspaceId?: string
  title: string
  content?: string
  chunkCount?: number
  createdAt?: string
}

export interface KnowledgeSearchItem {
  id?: string
  documentId?: string
  title?: string
  content: string
  score?: number
  url?: string
}

export interface AgentDefinition {
  id: string
  name: string
  systemPrompt: string
  provider: AgentProviderId
  model?: string
  allowedTools?: AllowedTool[]
  createdAt?: string
  updatedAt?: string
}

export interface AgentRunStep {
  id?: string
  type?: string
  tool?: string
  input?: unknown
  output?: unknown
  durationMs?: number
}

export interface AgentRun {
  id: string
  agentId: string
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | string
  content?: string
  output?: string
  result?: string
  steps?: AgentRunStep[]
  error?: string
  totalTokens?: number
  estimatedCostUsd?: number
  createdAt?: string
  updatedAt?: string
}

export interface HealthInfo {
  status?: string
  [key: string]: unknown
}

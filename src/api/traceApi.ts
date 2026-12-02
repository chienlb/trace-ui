import { apiRequest, streamReplySSE } from './client'
import type {
  AgentDefinition,
  AgentProviderId,
  AgentRun,
  AllowedTool,
  ApiMessage,
  ApiUser,
  AuthTokensPayload,
  Conversation,
  HealthInfo,
  KnowledgeDocument,
  KnowledgeSearchItem,
  ModelsCatalogData,
  ProviderId,
  ReplyJsonResponse,
  ReplyStreamEvent,
  UsageStats,
  Workspace,
} from './types'

export const healthApi = {
  health: () => apiRequest<HealthInfo>('/health', { auth: false }),
  ready: () => apiRequest<HealthInfo>('/ready', { auth: false }),
}

export const modelsApi = {
  catalog: () => apiRequest<ModelsCatalogData>('/models', { auth: false }),
  legacyAgentModels: () =>
    apiRequest<Record<string, unknown>>('/agents/models', { auth: false }),
}

export const authApi = {
  register: (payload: { email: string; password: string }) =>
    apiRequest<AuthTokensPayload>('/auth/register', {
      method: 'POST',
      auth: false,
      body: payload,
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<AuthTokensPayload>('/auth/login', {
      method: 'POST',
      auth: false,
      body: payload,
    }),

  refresh: (refreshToken: string) =>
    apiRequest<AuthTokensPayload>('/auth/refresh', {
      method: 'POST',
      auth: false,
      body: { refreshToken },
    }),

  logout: (refreshToken: string) =>
    apiRequest<void>('/auth/logout', {
      method: 'POST',
      auth: false,
      body: { refreshToken },
    }),

  me: () => apiRequest<ApiUser>('/auth/me'),
}

export const workspacesApi = {
  list: () => apiRequest<Workspace[]>('/workspaces'),
  get: (id: string) => apiRequest<Workspace>(`/workspaces/${id}`),
  create: (name: string) =>
    apiRequest<Workspace>('/workspaces', {
      method: 'POST',
      body: { name },
    }),
  update: (id: string, name: string) =>
    apiRequest<Workspace>(`/workspaces/${id}`, {
      method: 'PATCH',
      body: { name },
    }),
  remove: (id: string) =>
    apiRequest<void>(`/workspaces/${id}`, { method: 'DELETE' }),
}

export const conversationsApi = {
  list: (workspaceId: string) =>
    apiRequest<Conversation[]>(`/workspaces/${workspaceId}/conversations`),
  get: (workspaceId: string, id: string) =>
    apiRequest<Conversation>(`/workspaces/${workspaceId}/conversations/${id}`),
  create: (workspaceId: string, name: string) =>
    apiRequest<Conversation>(`/workspaces/${workspaceId}/conversations`, {
      method: 'POST',
      body: { name },
    }),
  update: (workspaceId: string, id: string, name: string) =>
    apiRequest<Conversation>(
      `/workspaces/${workspaceId}/conversations/${id}`,
      {
        method: 'PATCH',
        body: { name },
      }
    ),
  remove: (workspaceId: string, id: string) =>
    apiRequest<void>(`/workspaces/${workspaceId}/conversations/${id}`, {
      method: 'DELETE',
    }),
}

export const messagesApi = {
  list: (workspaceId: string, conversationId: string) =>
    apiRequest<ApiMessage[]>(
      `/workspaces/${workspaceId}/conversations/${conversationId}/messages`
    ),

  create: (
    workspaceId: string,
    conversationId: string,
    payload: { content: string; role: 'USER' | 'ASSISTANT' | 'SYSTEM' }
  ) =>
    apiRequest<ApiMessage>(
      `/workspaces/${workspaceId}/conversations/${conversationId}/messages`,
      { method: 'POST', body: payload }
    ),

  reply: (
    workspaceId: string,
    conversationId: string,
    payload: { content: string; provider?: ProviderId }
  ) =>
    apiRequest<ReplyJsonResponse>(
      `/workspaces/${workspaceId}/conversations/${conversationId}/messages/reply`,
      { method: 'POST', body: payload }
    ),

  replyStream: (
    workspaceId: string,
    conversationId: string,
    payload: { content: string; provider?: ProviderId },
    onEvent: (evt: ReplyStreamEvent) => void,
    signal?: AbortSignal
  ) =>
    streamReplySSE(
      `/workspaces/${workspaceId}/conversations/${conversationId}/messages/reply/stream`,
      payload,
      onEvent,
      signal
    ),
}

export const usageApi = {
  get: () => apiRequest<UsageStats>('/usage'),
}

export const knowledgeApi = {
  listDocuments: (workspaceId: string) =>
    apiRequest<KnowledgeDocument[]>(
      `/workspaces/${workspaceId}/knowledge/documents`
    ),

  createDocument: (
    workspaceId: string,
    payload: { title: string; content: string }
  ) =>
    apiRequest<KnowledgeDocument>(
      `/workspaces/${workspaceId}/knowledge/documents`,
      { method: 'POST', body: payload }
    ),

  deleteDocument: (workspaceId: string, documentId: string) =>
    apiRequest<void>(
      `/workspaces/${workspaceId}/knowledge/documents/${documentId}`,
      { method: 'DELETE' }
    ),

  search: (workspaceId: string, query: string, limit = 5) =>
    apiRequest<KnowledgeSearchItem[]>(
      `/workspaces/${workspaceId}/knowledge/search`,
      { method: 'POST', body: { query, limit } }
    ),

  youSearch: (workspaceId: string, query: string, limit = 5) =>
    apiRequest<KnowledgeSearchItem[]>(
      `/workspaces/${workspaceId}/knowledge/you-search`,
      { method: 'POST', body: { query, limit } }
    ),
}

export const agentsApi = {
  list: () => apiRequest<AgentDefinition[]>('/agents'),
  get: (id: string) => apiRequest<AgentDefinition>(`/agents/${id}`),
  create: (payload: {
    name: string
    systemPrompt: string
    provider: AgentProviderId
    model?: string
    allowedTools?: AllowedTool[]
  }) =>
    apiRequest<AgentDefinition>('/agents', {
      method: 'POST',
      body: payload,
    }),

  runSync: (id: string, content: string) =>
    apiRequest<AgentRun>(`/agents/${id}/run`, {
      method: 'POST',
      body: { content },
    }),

  startRun: (id: string, content: string) =>
    apiRequest<AgentRun>(`/agents/${id}/runs`, {
      method: 'POST',
      body: { content },
    }),

  listRuns: (id: string) => apiRequest<AgentRun[]>(`/agents/${id}/runs`),

  getRun: (id: string, runId: string) =>
    apiRequest<AgentRun>(`/agents/${id}/runs/${runId}`),

  cancelRun: (id: string, runId: string) =>
    apiRequest<AgentRun>(`/agents/${id}/runs/${runId}/cancel`, {
      method: 'POST',
    }),
}

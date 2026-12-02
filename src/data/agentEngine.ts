import type { ModelsCatalogData, ProviderId } from '../api/types'

export type AgentModeId = 'general' | 'coder' | 'research' | 'analyst'

export type AgentModelId =
  | 'gpt-5.4-mini'
  | 'claude-haiku-5-5'
  | 'gemini-4-hydrogen'
  | 'openai/gpt-oss-120b'
  | 'research-lite'

export interface AgentModel {
  id: AgentModelId
  provider: ProviderId
  name: string
  providerLabel: string
  tag: string
  context: string
  dotColor: string
  speedMs: number
  streaming: boolean
  agentSupported: boolean
}

export const AGENT_MODELS: AgentModel[] = [
  {
    id: 'gpt-5.4-mini',
    provider: 'openai',
    name: 'gpt-5.4-mini',
    providerLabel: 'OpenAI',
    tag: 'Default • Stream + Agent',
    context: '100k chars',
    dotColor: '#14A45B',
    speedMs: 0.85,
    streaming: true,
    agentSupported: true,
  },
  {
    id: 'claude-haiku-5-5',
    provider: 'anthropic',
    name: 'claude-haiku-5-5',
    providerLabel: 'Anthropic',
    tag: 'Stream + Agent',
    context: '100k chars',
    dotColor: '#F05438',
    speedMs: 1.0,
    streaming: true,
    agentSupported: true,
  },
  {
    id: 'gemini-4-hydrogen',
    provider: 'gemini',
    name: 'gemini-4-hydrogen',
    providerLabel: 'Gemini',
    tag: 'Stream + Agent',
    context: '100k chars',
    dotColor: '#8F6BFF',
    speedMs: 0.95,
    streaming: true,
    agentSupported: true,
  },
  {
    id: 'openai/gpt-oss-120b',
    provider: 'groq',
    name: 'openai/gpt-oss-120b',
    providerLabel: 'Groq',
    tag: 'Fast • Stream + Agent',
    context: '100k chars',
    dotColor: '#1D7AFC',
    speedMs: 0.7,
    streaming: true,
    agentSupported: true,
  },
  {
    id: 'research-lite',
    provider: 'you',
    name: 'research-lite',
    providerLabel: 'You.com',
    tag: 'Research (No Stream)',
    context: '40k chars',
    dotColor: '#D97706',
    speedMs: 1.25,
    streaming: false,
    agentSupported: false,
  },
]

export const FALLBACK_MODELS_CATALOG: ModelsCatalogData = {
  defaultProvider: 'openai',
  providers: AGENT_MODELS.map((m) => ({
    id: m.provider,
    label: m.providerLabel,
    configured: true,
    chatModel: m.id,
    chat: {
      streaming: m.streaming,
      maxInputCharacters: m.provider === 'you' ? 40000 : 100000,
      maxOutputTokens: 1024,
    },
    agent: {
      supported: m.agentSupported,
      models: m.agentSupported
        ? [
            {
              id: m.id,
              inputPricePerMillionTokensUsd: 0.75,
              outputPricePerMillionTokensUsd: 4.5,
            },
          ]
        : [],
    },
  })),
  embedding: {
    provider: 'openai',
    model: 'text-embedding-3-small',
    dimensions: 1536,
    maxDocumentCharacters: 50000,
  },
}

export type AgentToolId =
  | 'web_search'
  | 'code_runner'
  | 'memory_graph'
  | 'task_executor'

export interface AgentMode {
  id: AgentModeId
  name: string
  tagline: string
  accent: string
  softBg: string
  pillText: string
  defaultTools: AgentToolId[]
}

export const AGENT_MODES: AgentMode[] = [
  {
    id: 'general',
    name: 'Trace Core',
    tagline: 'Autonomous multi-step assistant',
    accent: '#8F6BFF',
    softBg: '#EFE8FF',
    pillText: '#4C28C2',
    defaultTools: ['web_search', 'memory_graph', 'task_executor'],
  },
  {
    id: 'coder',
    name: 'Dev Agent',
    tagline: 'Code, debug & architecture traces',
    accent: '#14A45B',
    softBg: '#DCFCE7',
    pillText: '#0F6B3B',
    defaultTools: ['code_runner', 'memory_graph', 'web_search'],
  },
  {
    id: 'research',
    name: 'Research Agent',
    tagline: 'Deep synthesis & cited facts',
    accent: '#1D7AFC',
    softBg: '#DFF1FF',
    pillText: '#0C4EA8',
    defaultTools: ['web_search', 'memory_graph'],
  },
  {
    id: 'analyst',
    name: 'Ops Agent',
    tagline: 'Workflows, KPIs & automated actions',
    accent: '#F05438',
    softBg: '#FFE3DA',
    pillText: '#A72C16',
    defaultTools: ['task_executor', 'code_runner', 'memory_graph'],
  },
]

export const AGENT_TOOLS: { id: AgentToolId; label: string }[] = [
  { id: 'web_search', label: 'Web Search' },
  { id: 'code_runner', label: 'Sandbox Runner' },
  { id: 'memory_graph', label: 'Memory Graph' },
  { id: 'task_executor', label: 'Action Executor' },
]

export interface ToolTraceStep {
  id: string
  tool: string
  action: string
  input: string
  output: string
  durationMs: number
}

export interface AgentMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  traces?: ToolTraceStep[]
  citations?: string[]
  totalMs?: number
  modeId?: AgentModeId
  modelId?: AgentModelId
}

function isVietnamese(text: string): boolean {
  return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]|(\b(tạo|agent|tìm|viết|phân tích|lập kế hoạch|xin chào|bạn|của|không|với|giúp|kiểm tra|code)\b)/i.test(
    text
  )
}

export function runAgentTurn(
  query: string,
  modeId: AgentModeId,
  enabledTools: AgentToolId[],
  modelId: AgentModelId = 'gpt-5.4-mini'
): {
  text: string
  traces: ToolTraceStep[]
  citations: string[]
  totalMs: number
} {
  const q = query.trim().toLowerCase()
  const vi = isVietnamese(query)
  const mode = AGENT_MODES.find((m) => m.id === modeId) ?? AGENT_MODES[0]
  const model = AGENT_MODELS.find((m) => m.id === modelId) ?? AGENT_MODELS[0]
  const activeTools = enabledTools.length > 0 ? enabledTools : mode.defaultTools

  const traces: ToolTraceStep[] = [
    {
      id: `step-plan-${Date.now()}`,
      tool: 'planner.decompose',
      action: vi ? 'Phân rã mục tiêu & lập kế hoạch' : 'Decompose intent & plan execution',
      input: JSON.stringify({ model: model.id, mode: mode.id }),
      output: vi ? 'Đã xác định 2 tác vụ nối tiếp' : 'Identified 2 chained subtasks',
      durationMs: Math.round(42 * model.speedMs),
    },
  ]

  if (activeTools.includes('memory_graph')) {
    traces.push({
      id: `step-mem-${Date.now()}`,
      tool: 'memory.recall',
      action: vi ? 'Truy xuất ngữ cảnh workspace' : 'Retrieve workspace memory graph',
      input: 'top_k=4, threshold=0.82',
      output: vi ? 'Tìm thấy 3 ngữ cảnh liên quan' : 'Matched 3 relevant context nodes',
      durationMs: 68,
    })
  }

  if (
    activeTools.includes('code_runner') &&
    (q.includes('code') ||
      q.includes('react') ||
      q.includes('ts') ||
      q.includes('bug') ||
      q.includes('api') ||
      modeId === 'coder')
  ) {
    traces.push({
      id: `step-code-${Date.now()}`,
      tool: 'sandbox.verify',
      action: vi ? 'Kiểm tra cú pháp & kiểu TypeScript' : 'Verify TypeScript types & logic',
      input: 'tsc --noEmit (virtual buffer)',
      output: '0 errors • strict mode passed',
      durationMs: 94,
    })
  } else if (activeTools.includes('web_search')) {
    traces.push({
      id: `step-web-${Date.now()}`,
      tool: 'web.search',
      action: vi ? 'Tra cứu & đối chiếu nguồn dữ liệu' : 'Search & cross-check live sources',
      input: `q="${query.slice(0, 48)}"`,
      output: vi ? 'Tổng hợp 4 nguồn tin cậy' : 'Synthesized 4 verified sources',
      durationMs: 115,
    })
  }

  if (activeTools.includes('task_executor') && (q.includes('task') || q.includes('plan') || q.includes('kế hoạch') || q.includes('làm') || modeId === 'analyst')) {
    traces.push({
      id: `step-exec-${Date.now()}`,
      tool: 'action.dispatch',
      action: vi ? 'Chuẩn bị checklist hành động' : 'Draft executable action checklist',
      input: 'format="structured_steps"',
      output: vi ? 'Sẵn sàng thực thi 3 bước' : 'Prepared 3 actionable steps',
      durationMs: 56,
    })
  }

  let text = ''
  let citations = [model.name, ...activeTools.slice(0, 2)]

  if (
    q.includes('code') ||
    q.includes('react') ||
    q.includes('typescript') ||
    q.includes('api') ||
    q.includes('bug')
  ) {
    citations = ['Dev Agent Sandbox', 'TypeScript Spec']
    text = vi
      ? `Mình đã phân tích yêu cầu kỹ thuật của bạn qua ${mode.name}:\n\n1. Tách luồng xử lý bất đồng bộ khỏi UI component để tránh re-render thừa.\n2. Bọc các route cần đăng nhập bằng <ProtectedRoute /> và lưu phiên qua AuthContext.\n3. Khi gọi agent tool, stream từng bước Reasoning Trace trước khi hiển thị câu trả lời cuối.`
      : `I ran your request through ${mode.name}:\n\n1. Isolate async tool execution from presentation components so streaming updates stay at 60fps.\n2. Guard authenticated workspaces with <ProtectedRoute /> backed by AuthContext.\n3. Stream each tool trace card as it completes before rendering the synthesized final response.`
  } else if (
    q.includes('plan') ||
    q.includes('kế hoạch') ||
    q.includes('roadmap') ||
    q.includes('chiến lược') ||
    q.includes('task')
  ) {
    citations = ['Action Executor', 'Memory Graph']
    text = vi
      ? `${mode.name} đã tổng hợp kế hoạch thực thi gồm 3 chặng:\n\n• Chặng 1 (Khởi tạo): Đồng bộ tài liệu & xác định quyền truy cập theo vai trò.\n• Chặng 2 (Tự động hóa): Kích hoạt ${activeTools.join(', ')} để agent tự kiểm chứng kết quả.\n• Chặng 3 (Bàn giao): Xuất báo cáo kèm nguồn trích dẫn minh bạch.`
      : `${mode.name} built a 3-stage execution plan:\n\n• Stage 1 (Scope): Sync workspace context and enforce role-based access.\n• Stage 2 (Automate): Chain ${activeTools.join(', ')} with step-level verification.\n• Stage 3 (Ship): Deliver grounded output with full reasoning trace logs.`
  } else if (
    q.includes('hello') ||
    q.includes('hi') ||
    q.includes('chào') ||
    q.includes('hey')
  ) {
    citations = ['Trace Core']
    text = vi
      ? `Xin chào! Mình là ${mode.name} — trợ lý Chatbot Agent AI tự chủ. Mình có thể lên kế hoạch, tra cứu thông tin, kiểm tra code TypeScript và thực thi tác vụ nhiều bước cho bạn ngay tại đây.`
      : `Hey there! I'm ${mode.name} — your autonomous AI Agent Chatbot. Give me a goal and I'll plan steps, run tools (${activeTools.join(', ')}), verify outputs, and reply with full reasoning traces.`
  } else {
    citations = [mode.name, 'Reasoning Trace']
    text = vi
      ? `${mode.name} đã hoàn tất ${traces.length} bước suy luận cho yêu cầu "${query.trim()}":\n\n• Ngữ cảnh & mục tiêu đã được đối chiếu qua ${activeTools.join(', ')}.\n• Đề xuất tiếp theo: bạn có thể chuyển sang chế độ Dev Agent hoặc Ops Agent ở thanh bên để chạy phân tích chuyên sâu hơn.`
      : `${mode.name} completed ${traces.length} reasoning steps for "${query.trim()}":\n\n• Context and constraints were verified using ${activeTools.join(', ')}.\n• Next step: switch agent modes in the sidebar or toggle additional tools to run deeper multi-step execution.`
  }

  const totalMs = traces.reduce((acc, s) => acc + s.durationMs, 0) + 75
  return { text, traces, citations, totalMs }
}

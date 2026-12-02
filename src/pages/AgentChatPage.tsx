import React, { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Cpu,
  Database,
  FolderPlus,
  Globe,
  LogOut,
  Menu,
  MessageSquarePlus,
  PanelRight,
  Plus,
  Search,
  Settings,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react'
import {
  agentsApi,
  conversationsApi,
  knowledgeApi,
  messagesApi,
  modelsApi,
  usageApi,
  workspacesApi,
} from '../api/traceApi'
import { TraceApiError } from '../api/client'
import type {
  AgentDefinition,
  AgentProviderId,
  AgentRun,
  Conversation,
  KnowledgeDocument,
  KnowledgeSearchItem,
  ModelsCatalogData,
  ProviderCatalogItem,
  ProviderId,
  UsageStats,
  Workspace,
} from '../api/types'
import { useAuth } from '../context/AuthContext'
import {
  AGENT_MODES,
  AGENT_TOOLS,
  FALLBACK_MODELS_CATALOG,
  type AgentMessage,
  type AgentModeId,
  type AgentModelId,
  type AgentToolId,
  runAgentTurn,
} from '../data/agentEngine'
import { AgentOrbAvatar, TraceBrandMark } from '../components/AgentMark'
import { EASE_EDITORIAL, SPRING_SNAPPY } from '../components/MotionPrimitives'

interface LocalThread {
  id: string
  title: string
  modeId: AgentModeId
  provider: ProviderId
  messages: AgentMessage[]
}

const STARTER_CARDS = [
  {
    title: 'Explain Trace SSE Streaming',
    desc: 'Test real-time delta token streaming via POST /messages/reply/stream.',
    prompt: 'Explain how SSE streaming and tool calling work in Trace API.',
    bg: 'bg-[#EFE8FF]',
    tag: 'SSE Chat',
  },
  {
    title: 'SaaS Launch Checklist',
    desc: 'Generate a concise 3-phase rollout plan for an AI workspace.',
    prompt: 'Plan a 3-step SaaS launch roadmap with key milestones',
    bg: 'bg-[#DCFCE7]',
    tag: 'Planner',
  },
  {
    title: 'Vietnamese Bilingual Test',
    desc: 'Try natural Vietnamese Q&A with grounded citations.',
    prompt: 'Giải thích nhanh cách hoạt động của RAG Knowledge và Agent Run.',
    bg: 'bg-[#FFF3C4]',
    tag: 'EN + VI',
  },
  {
    title: 'Autonomous Agent Time Check',
    desc: 'Create & run an Agent equipped with the current_time tool.',
    prompt: 'Check the current time and summarize next sprint priorities.',
    bg: 'bg-[#DFF1FF]',
    tag: 'Agent Tool',
  },
]

const PROVIDER_COLORS: Record<ProviderId, string> = {
  openai: '#14A45B',
  anthropic: '#F05438',
  gemini: '#8F6BFF',
  groq: '#1D7AFC',
  you: '#D97706',
}

export const AgentChatPage: React.FC = () => {
  const { user, isDemo, logout } = useAuth()
  const navigate = useNavigate()

  // Catalog & Connection
  const [catalog, setCatalog] = useState<ModelsCatalogData>(
    FALLBACK_MODELS_CATALOG
  )
  const [apiOnline, setApiOnline] = useState<boolean | null>(null)
  const [selectedProvider, setSelectedProvider] = useState<ProviderId>('openai')

  // Execution Mode: 'chat' (SSE / reply) vs 'agent' (/agents/:id/runs)
  const [execMode, setExecMode] = useState<'chat' | 'agent'>('chat')

  // Real API Workspace & Conversation state
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>('')
  const [newWorkspaceName, setNewWorkspaceName] = useState('')
  const [creatingWorkspace, setCreatingWorkspace] = useState(false)

  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string>('')
  const [apiMessages, setApiMessages] = useState<AgentMessage[]>([])

  // Agents state
  const [agents, setAgents] = useState<AgentDefinition[]>([])
  const [activeAgentId, setActiveAgentId] = useState<string>('')
  const [activeRun, setActiveRun] = useState<AgentRun | null>(null)
  const [newAgentName, setNewAgentName] = useState('Trace Assistant')
  const [newAgentPrompt, setNewAgentPrompt] = useState(
    'You are a concise, helpful AI Agent.'
  )
  const [allowCurrentTime, setAllowCurrentTime] = useState(true)

  // Knowledge RAG & Usage state
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([])
  const [docTitle, setDocTitle] = useState('')
  const [docContent, setDocContent] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<KnowledgeSearchItem[]>([])
  const [searchType, setSearchType] = useState<'vector' | 'you'>('vector')
  const [usage, setUsage] = useState<UsageStats | null>(null)

  // Offline / Demo fallback threads
  const [demoThreads, setDemoThreads] = useState<LocalThread[]>([
    {
      id: 'demo-1',
      title: 'Demo Agent Session',
      modeId: 'general',
      provider: 'openai',
      messages: [],
    },
  ])
  const [activeDemoId, setActiveDemoId] = useState('demo-1')
  const [demoModeId, setDemoModeId] = useState<AgentModeId>('general')
  const [enabledTools, setEnabledTools] = useState<AgentToolId[]>([
    'web_search',
    'memory_graph',
    'task_executor',
  ])

  // UI state
  const [input, setInput] = useState('')
  const [running, setRunning] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [openTraceId, setOpenTraceId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [inspectorOpen, setInspectorOpen] = useState(true)
  const [inspectorTab, setInspectorTab] = useState<'trace' | 'knowledge' | 'usage'>(
    'trace'
  )
  const [modelMenuOpen, setModelMenuOpen] = useState(false)

  const listRef = useRef<HTMLDivElement>(null)
  const modelMenuRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const providers: ProviderCatalogItem[] = catalog.providers
  const activeProviderInfo =
    providers.find((p) => p.id === selectedProvider) ?? providers[0]

  const activeDemoThread =
    demoThreads.find((t) => t.id === activeDemoId) ?? demoThreads[0]
  const displayedMessages = isDemo ? activeDemoThread.messages : apiMessages

  const activeModeMeta =
    AGENT_MODES.find((m) => m.id === demoModeId) ?? AGENT_MODES[0]

  // Close dropdown outside click
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (
        modelMenuRef.current &&
        !modelMenuRef.current.contains(e.target as Node)
      ) {
        setModelMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  // Auto-scroll messages
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [displayedMessages.length, running])

  // 1. Load GET /models catalog
  useEffect(() => {
    modelsApi
      .catalog()
      .then((data) => {
        setCatalog(data)
        setSelectedProvider(data.defaultProvider ?? 'openai')
        setApiOnline(true)
      })
      .catch(() => {
        setCatalog(FALLBACK_MODELS_CATALOG)
        setApiOnline(false)
      })
  }, [])

  // 2. Load Workspaces, Agents, Usage when authenticated against real API
  const loadUsage = useCallback(async () => {
    if (isDemo) return
    try {
      const stats = await usageApi.get()
      setUsage(stats)
    } catch {
      // ignore if offline
    }
  }, [isDemo])

  useEffect(() => {
    if (isDemo) return
    let cancelled = false

    const init = async () => {
      try {
        const [wsList, agentList] = await Promise.all([
          workspacesApi.list(),
          agentsApi.list().catch(() => [] as AgentDefinition[]),
        ])
        if (cancelled) return

        let nextWorkspaces = wsList
        if (nextWorkspaces.length === 0) {
          const created = await workspacesApi.create('Default Workspace')
          nextWorkspaces = [created]
        }
        setWorkspaces(nextWorkspaces)
        setActiveWorkspaceId(nextWorkspaces[0].id)
        setAgents(agentList)
        if (agentList.length > 0) {
          setActiveAgentId(agentList[0].id)
        }
        loadUsage()
      } catch (err) {
        if (!cancelled) {
          setApiError(
            err instanceof TraceApiError
              ? err.message
              : 'Could not load workspaces from Trace API.'
          )
        }
      }
    }

    init()
    return () => {
      cancelled = true
    }
  }, [isDemo, loadUsage])

  // 3. Load Conversations & Knowledge Documents when activeWorkspaceId changes
  useEffect(() => {
    if (isDemo || !activeWorkspaceId) return
    let cancelled = false

    const loadWorkspaceData = async () => {
      try {
        const [convList, docsList] = await Promise.all([
          conversationsApi.list(activeWorkspaceId),
          knowledgeApi
            .listDocuments(activeWorkspaceId)
            .catch(() => [] as KnowledgeDocument[]),
        ])
        if (cancelled) return

        let nextConvs = convList
        if (nextConvs.length === 0) {
          const created = await conversationsApi.create(
            activeWorkspaceId,
            'First Conversation'
          )
          nextConvs = [created]
        }
        setConversations(nextConvs)
        setActiveConversationId(nextConvs[0].id)
        setDocuments(docsList)
      } catch (err) {
        if (!cancelled) {
          setApiError(
            err instanceof TraceApiError
              ? err.message
              : 'Failed to load workspace conversations.'
          )
        }
      }
    }

    loadWorkspaceData()
    return () => {
      cancelled = true
    }
  }, [isDemo, activeWorkspaceId])

  // 4. Load Messages when activeConversationId changes
  useEffect(() => {
    if (isDemo || !activeWorkspaceId || !activeConversationId) return
    let cancelled = false

    messagesApi
      .list(activeWorkspaceId, activeConversationId)
      .then((msgs) => {
        if (cancelled) return
        setApiMessages(
          msgs.map((m) => ({
            id: m.id,
            role: m.role === 'USER' ? 'user' : 'assistant',
            content: m.content,
            citations: m.provider ? [m.provider] : undefined,
          }))
        )
      })
      .catch(() => {
        if (!cancelled) setApiMessages([])
      })

    return () => {
      cancelled = true
    }
  }, [isDemo, activeWorkspaceId, activeConversationId])

  // Create Workspace
  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newWorkspaceName.trim() || isDemo) return
    setCreatingWorkspace(true)
    try {
      const ws = await workspacesApi.create(newWorkspaceName.trim())
      setWorkspaces((prev) => [ws, ...prev])
      setActiveWorkspaceId(ws.id)
      setNewWorkspaceName('')
    } catch (err) {
      setApiError(err instanceof TraceApiError ? err.message : 'Error creating workspace')
    } finally {
      setCreatingWorkspace(false)
    }
  }

  // Create Conversation
  const handleNewConversation = async () => {
    if (isDemo) {
      const id = `demo-${Date.now()}`
      setDemoThreads((prev) => [
        {
          id,
          title: 'New Agent Session',
          modeId: demoModeId,
          provider: selectedProvider,
          messages: [],
        },
        ...prev,
      ])
      setActiveDemoId(id)
      setSidebarOpen(false)
      return
    }

    if (!activeWorkspaceId) return
    try {
      const created = await conversationsApi.create(
        activeWorkspaceId,
        `Conversation ${conversations.length + 1}`
      )
      setConversations((prev) => [created, ...prev])
      setActiveConversationId(created.id)
      setApiMessages([])
      setSidebarOpen(false)
    } catch (err) {
      setApiError(err instanceof TraceApiError ? err.message : 'Failed to create conversation')
    }
  }

  // Delete Conversation
  const handleDeleteConversation = async (id: string) => {
    if (isDemo) {
      setDemoThreads((prev) => prev.filter((t) => t.id !== id))
      return
    }
    if (!activeWorkspaceId) return
    try {
      await conversationsApi.remove(activeWorkspaceId, id)
      setConversations((prev) => {
        const next = prev.filter((c) => c.id !== id)
        if (id === activeConversationId && next.length > 0) {
          setActiveConversationId(next[0].id)
        } else if (next.length === 0) {
          setActiveConversationId('')
          setApiMessages([])
        }
        return next
      })
    } catch (err) {
      setApiError(err instanceof TraceApiError ? err.message : 'Failed to delete conversation')
    }
  }

  // Create Agent
  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDemo || !newAgentName.trim()) return
    const agentProvider: AgentProviderId =
      selectedProvider === 'you' ? 'openai' : selectedProvider

    try {
      const created = await agentsApi.create({
        name: newAgentName.trim(),
        systemPrompt: newAgentPrompt.trim() || 'You are a helpful AI Agent.',
        provider: agentProvider,
        model: activeProviderInfo?.chatModel,
        allowedTools: allowCurrentTime ? ['current_time'] : [],
      })
      setAgents((prev) => [created, ...prev])
      setActiveAgentId(created.id)
      setExecMode('agent')
    } catch (err) {
      setApiError(err instanceof TraceApiError ? err.message : 'Failed to create agent')
    }
  }

  // Cancel running Agent Run
  const handleCancelRun = async () => {
    if (abortRef.current) {
      abortRef.current.abort()
      abortRef.current = null
      setRunning(false)
    }
    if (activeRun && activeAgentId && !isDemo) {
      try {
        const cancelled = await agentsApi.cancelRun(activeAgentId, activeRun.id)
        setActiveRun(cancelled)
        setRunning(false)
      } catch {
        // ignore
      }
    }
  }

  // Upload Knowledge Document
  const handleUploadDoc = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDemo || !activeWorkspaceId || !docTitle.trim() || !docContent.trim()) {
      return
    }
    setApiError(null)
    try {
      const created = await knowledgeApi.createDocument(activeWorkspaceId, {
        title: docTitle.trim(),
        content: docContent.trim(),
      })
      setDocuments((prev) => [created, ...prev])
      setDocTitle('')
      setDocContent('')
    } catch (err) {
      setApiError(
        err instanceof TraceApiError
          ? err.message
          : 'Failed to index knowledge document'
      )
    }
  }

  const handleDeleteDoc = async (docId: string) => {
    if (isDemo || !activeWorkspaceId) return
    try {
      await knowledgeApi.deleteDocument(activeWorkspaceId, docId)
      setDocuments((prev) => prev.filter((d) => d.id !== docId))
    } catch (err) {
      setApiError(err instanceof TraceApiError ? err.message : 'Failed to delete document')
    }
  }

  const handleKnowledgeSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDemo || !activeWorkspaceId || !searchQuery.trim()) return
    setApiError(null)
    try {
      const results =
        searchType === 'you'
          ? await knowledgeApi.youSearch(activeWorkspaceId, searchQuery.trim(), 5)
          : await knowledgeApi.search(activeWorkspaceId, searchQuery.trim(), 5)
      setSearchResults(results)
    } catch (err) {
      setApiError(err instanceof TraceApiError ? err.message : 'Search failed')
    }
  }

  // Send Prompt (Real API SSE / Reply / Agent Run OR Demo Fallback)
  const handleSend = async (override?: string) => {
    const query = (override ?? input).trim()
    if (!query || running) return
    if (!override) setInput('')
    setApiError(null)

    const userMsg: AgentMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
    }

    // DEMO / OFFLINE FALLBACK
    if (isDemo) {
      setDemoThreads((prev) =>
        prev.map((t) =>
          t.id === activeDemoThread.id
            ? {
                ...t,
                title:
                  t.messages.length === 0
                    ? query.slice(0, 32) + (query.length > 32 ? '...' : '')
                    : t.title,
                messages: [...t.messages, userMsg],
              }
            : t
        )
      )
      setRunning(true)
      const modelId = (activeProviderInfo?.chatModel ??
        'gpt-5.4-mini') as AgentModelId
      const result = runAgentTurn(query, demoModeId, enabledTools, modelId)
      const assistantId = `a-${Date.now() + 1}`

      window.setTimeout(() => {
        setRunning(false)
        setDemoThreads((prev) =>
          prev.map((t) =>
            t.id === activeDemoThread.id
              ? {
                  ...t,
                  messages: [
                    ...t.messages,
                    {
                      id: assistantId,
                      role: 'assistant',
                      content: result.text,
                      traces: result.traces,
                      citations: result.citations,
                      totalMs: result.totalMs,
                      modeId: demoModeId,
                      modelId,
                    },
                  ],
                }
              : t
          )
        )
        setOpenTraceId(assistantId)
      }, 550)
      return
    }

    // REAL TRACE API EXECUTION
    if (!activeWorkspaceId || !activeConversationId) {
      setApiError('Select or create a workspace conversation first.')
      return
    }

    setApiMessages((prev) => [...prev, userMsg])
    setRunning(true)

    // A) Autonomous Agent Run (/agents/:id/runs)
    if (execMode === 'agent') {
      try {
        let agentIdToUse = activeAgentId
        if (!agentIdToUse) {
          const agentProvider: AgentProviderId =
            selectedProvider === 'you' ? 'openai' : selectedProvider
          const created = await agentsApi.create({
            name: newAgentName || 'Trace Agent',
            systemPrompt: newAgentPrompt,
            provider: agentProvider,
            model: activeProviderInfo?.chatModel,
            allowedTools: allowCurrentTime ? ['current_time'] : [],
          })
          setAgents((prev) => [created, ...prev])
          setActiveAgentId(created.id)
          agentIdToUse = created.id
        }

        const started = await agentsApi.startRun(agentIdToUse, query)
        setActiveRun(started)

        let latest = started
        const deadline = Date.now() + 120_000
        while (
          (latest.status === 'PENDING' || latest.status === 'RUNNING') &&
          Date.now() < deadline
        ) {
          await new Promise((r) => setTimeout(r, 900))
          latest = await agentsApi.getRun(agentIdToUse, latest.id)
          setActiveRun(latest)
        }

        const outputText =
          latest.output ||
          latest.result ||
          latest.error ||
          `Run finished with status ${latest.status}.`

        const assistantId = `run-${latest.id}`
        setApiMessages((prev) => [
          ...prev,
          {
            id: assistantId,
            role: 'assistant',
            content: outputText,
            citations: [`Agent Run (${latest.status})`],
            traces: (latest.steps ?? []).map((s, idx) => ({
              id: s.id ?? `s-${idx}`,
              tool: s.tool ?? s.type ?? 'agent.step',
              action: s.type ?? 'step',
              input: JSON.stringify(s.input ?? {}),
              output:
                typeof s.output === 'string'
                  ? s.output
                  : JSON.stringify(s.output ?? ''),
              durationMs: s.durationMs ?? 0,
            })),
          },
        ])
        loadUsage()
      } catch (err) {
        setApiError(
          err instanceof TraceApiError ? err.message : 'Agent run failed.'
        )
      } finally {
        setRunning(false)
      }
      return
    }

    // B) Chat Reply (You.com uses JSON reply; others use SSE reply/stream)
    const assistantId = `stream-${Date.now()}`
    if (!activeProviderInfo?.chat.streaming) {
      try {
        const res = await messagesApi.reply(
          activeWorkspaceId,
          activeConversationId,
          { content: query, provider: selectedProvider }
        )
        setApiMessages((prev) => [
          ...prev,
          {
            id: res.assistant?.id ?? assistantId,
            role: 'assistant',
            content: res.assistant?.content ?? '',
            citations: [res.provider],
          },
        ])
        loadUsage()
      } catch (err) {
        setApiError(
          err instanceof TraceApiError ? err.message : 'Reply request failed.'
        )
      } finally {
        setRunning(false)
      }
      return
    }

    // SSE Streaming
    setApiMessages((prev) => [
      ...prev,
      {
        id: assistantId,
        role: 'assistant',
        content: '',
        citations: [selectedProvider],
      },
    ])

    const controller = new AbortController()
    abortRef.current = controller

    try {
      await messagesApi.replyStream(
        activeWorkspaceId,
        activeConversationId,
        { content: query, provider: selectedProvider },
        (evt) => {
          if (evt.type === 'provider') {
            setApiMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, citations: [evt.provider, activeProviderInfo.chatModel] }
                  : m
              )
            )
          } else if (evt.type === 'delta') {
            setApiMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, content: m.content + evt.text }
                  : m
              )
            )
          } else if (evt.type === 'done') {
            setApiMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      id: evt.assistant?.id ?? m.id,
                      content: evt.assistant?.content || m.content,
                      citations: [evt.provider, activeProviderInfo.chatModel],
                    }
                  : m
              )
            )
            setRunning(false)
            loadUsage()
          } else if (evt.type === 'error') {
            setApiError(evt.message || 'Model stream error')
            setRunning(false)
          }
        },
        controller.signal
      )
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setApiError(
          err instanceof TraceApiError ? err.message : 'SSE stream failed.'
        )
      }
    } finally {
      abortRef.current = null
      setRunning(false)
    }
  }

  const handleCopyMsg = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId(null), 1600)
    } catch {
      setCopiedId(null)
    }
  }

  const activeConversation = conversations.find(
    (c) => c.id === activeConversationId
  )
  const latestTraces =
    [...displayedMessages]
      .reverse()
      .find((m) => m.traces && m.traces.length > 0)?.traces ?? []

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-4 bg-[#FAFAFC] border-r border-[#0B0B0F]/8">
      <div className="space-y-5 overflow-y-auto pr-1">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-1">
          <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap">
            <TraceBrandMark size={34} />
            <span className="font-display font-extrabold text-lg tracking-[-0.04em] text-[#0B0B0F]">
              trace
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#EFE8FF] text-[#6039E6] text-[10px] font-bold">
              {isDemo ? 'DEMO' : 'API'}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden w-8 h-8 rounded-full bg-white border border-[#0B0B0F]/10 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Workspace Switcher (Live API) */}
        {!isDemo && (
          <div className="space-y-2">
            <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#5C5C6E]">
              Workspace ({workspaces.length})
            </p>
            <select
              value={activeWorkspaceId}
              onChange={(e) => setActiveWorkspaceId(e.target.value)}
              className="w-full px-3 py-2 rounded-2xl bg-white border border-[#0B0B0F]/10 text-xs font-semibold text-[#0B0B0F] focus:outline-none focus:border-[#7348FF]"
            >
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.name}
                </option>
              ))}
            </select>

            <form onSubmit={handleCreateWorkspace} className="flex gap-1.5">
              <input
                type="text"
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                placeholder="New workspace..."
                className="flex-1 px-3 py-1.5 rounded-full bg-white border border-[#0B0B0F]/10 text-xs focus:outline-none focus:border-[#7348FF]"
              />
              <button
                type="submit"
                disabled={creatingWorkspace || !newWorkspaceName.trim()}
                aria-label="Create workspace"
                className="w-8 h-8 rounded-full bg-[#EFE8FF] text-[#6039E6] flex items-center justify-center hover:bg-[#E2D4FF] disabled:opacity-40 cursor-pointer shrink-0"
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {/* New Conversation */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={SPRING_SNAPPY}
          type="button"
          onClick={handleNewConversation}
          className="w-full py-3 px-4 rounded-full bg-[#0B0B0F] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
        >
          <MessageSquarePlus className="w-4 h-4 text-[#C9B8FF]" />
          New Conversation
        </motion.button>

        {/* Execution Mode Toggle */}
        <div>
          <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#5C5C6E] mb-2">
            Execution Mode
          </p>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white border border-[#0B0B0F]/8">
            <button
              type="button"
              onClick={() => setExecMode('chat')}
              className={`py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                execMode === 'chat'
                  ? 'bg-[#0B0B0F] text-white'
                  : 'text-[#5C5C6E] hover:text-[#0B0B0F]'
              }`}
            >
              SSE Chat
            </button>
            <button
              type="button"
              onClick={() => setExecMode('agent')}
              className={`py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                execMode === 'agent'
                  ? 'bg-[#EFE8FF] text-[#6039E6]'
                  : 'text-[#5C5C6E] hover:text-[#0B0B0F]'
              }`}
            >
              Agent Run
            </button>
          </div>
        </div>

        {/* Conversations List */}
        <div>
          <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#5C5C6E] mb-2">
            Conversations ({isDemo ? demoThreads.length : conversations.length})
          </p>
          <div className="space-y-1">
            {(isDemo
              ? demoThreads.map((t) => ({ id: t.id, name: t.title }))
              : conversations
            ).map((c) => {
              const active = isDemo
                ? c.id === activeDemoId
                : c.id === activeConversationId
              return (
                <div
                  key={c.id}
                  className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl transition-colors ${
                    active
                      ? 'bg-[#EFE8FF] text-[#0B0B0F]'
                      : 'text-[#5C5C6E] hover:bg-white hover:text-[#0B0B0F]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (isDemo) setActiveDemoId(c.id)
                      else setActiveConversationId(c.id)
                      setSidebarOpen(false)
                    }}
                    className="flex-1 text-left text-xs font-semibold truncate cursor-pointer"
                  >
                    {c.name}
                  </button>
                  <button
                    type="button"
                    aria-label="Delete conversation"
                    onClick={() => handleDeleteConversation(c.id)}
                    className="opacity-0 group-hover:opacity-100 text-[#5C5C6E] hover:text-[#F05438] transition-opacity cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Account Footer */}
      <div className="pt-4 border-t border-[#0B0B0F]/8 space-y-2">
        <div className="flex items-center justify-between p-2.5 rounded-2xl bg-white border border-[#0B0B0F]/8">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#0B0B0F] text-[#C9B8FF] flex items-center justify-center text-xs font-bold shrink-0">
              {user?.name[0]?.toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#0B0B0F] truncate">
                {user?.name}
              </p>
              <p className="text-[10px] text-[#5C5C6E] truncate">
                {isDemo ? 'Offline Demo' : user?.email}
              </p>
            </div>
          </div>

          <Link
            to="/settings"
            aria-label="Workspace settings"
            className="w-7 h-7 rounded-full hover:bg-[#F7F7FA] flex items-center justify-center text-[#5C5C6E] hover:text-[#0B0B0F]"
          >
            <Settings className="w-3.5 h-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={async () => {
            await logout()
            navigate('/')
          }}
          className="w-full py-2 px-3 rounded-full text-xs font-semibold text-[#5C5C6E] hover:text-[#0B0B0F] hover:bg-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="h-screen bg-white text-[#0B0B0F] flex overflow-hidden">
      <aside className="hidden lg:block w-72 shrink-0 h-full">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-50 bg-[#0B0B0F]/30 backdrop-blur-xs flex"
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={SPRING_SNAPPY}
              className="w-72 h-full bg-[#FAFAFC]"
            >
              {sidebarContent}
            </motion.div>
            <div className="flex-1" onClick={() => setSidebarOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chat Pane */}
      <main className="flex-1 flex flex-col h-full min-w-0 bg-white">
        <header className="px-4 sm:px-7 py-3.5 border-b border-[#0B0B0F]/8 flex items-center justify-between gap-3 bg-white/95 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden w-9 h-9 rounded-full border border-[#0B0B0F]/10 flex items-center justify-center shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <AgentOrbAvatar
              accent={PROVIDER_COLORS[selectedProvider] ?? '#8F6BFF'}
              softBg="#EFE8FF"
              size="sm"
              thinking={running}
            />

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display font-bold text-sm sm:text-base text-[#0B0B0F] truncate">
                  {isDemo
                    ? activeDemoThread.title
                    : (activeConversation?.name ?? 'Trace Workspace')}
                </h1>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    apiOnline
                      ? 'bg-[#DCFCE7] text-[#0F6B3B]'
                      : 'bg-[#FFF3C4] text-[#9A5B00]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      apiOnline ? 'bg-[#14A45B]' : 'bg-[#D97706]'
                    }`}
                  />
                  {apiOnline ? 'API Connected' : 'Offline Catalog'}
                </span>
              </div>
              <p className="text-[11px] text-[#5C5C6E] truncate">
                {execMode === 'agent'
                  ? 'POST /agents/:id/runs (Multi-step Agent)'
                  : activeProviderInfo?.chat.streaming
                    ? 'POST /messages/reply/stream (SSE)'
                    : 'POST /messages/reply (JSON)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Provider / Model Catalog Selector */}
            <div ref={modelMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setModelMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F7F7FA] hover:bg-[#EFE8FF] border border-[#0B0B0F]/10 text-xs font-semibold text-[#0B0B0F] whitespace-nowrap transition-colors cursor-pointer"
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: PROVIDER_COLORS[selectedProvider] ?? '#8F6BFF',
                  }}
                />
                <span className="font-mono">{activeProviderInfo?.chatModel}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#5C5C6E] transition-transform ${
                    modelMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {modelMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    className="absolute right-0 mt-2 w-80 rounded-3xl bg-white border border-[#0B0B0F]/12 shadow-[0_20px_50px_-15px_rgba(11,11,15,0.2)] p-2 z-40"
                  >
                    <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#5C5C6E]">
                      GET /models Catalog
                    </p>
                    <div className="space-y-1">
                      {providers.map((p) => {
                        const selected = p.id === selectedProvider
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSelectedProvider(p.id)
                              if (p.id === 'you' && execMode === 'agent') {
                                setExecMode('chat')
                              }
                              setModelMenuOpen(false)
                            }}
                            className={`w-full px-3 py-2.5 rounded-2xl text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#EFE8FF] text-[#0B0B0F]'
                                : 'hover:bg-[#F7F7FA] text-[#0B0B0F]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor:
                                    PROVIDER_COLORS[p.id] ?? '#8F6BFF',
                                }}
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-mono font-bold truncate">
                                  {p.chatModel}
                                </p>
                                <p className="text-[10px] text-[#5C5C6E]">
                                  {p.label} •{' '}
                                  {p.chat.streaming ? 'SSE Stream' : 'Non-stream'}
                                  {p.agent.supported ? ' • Agent' : ' • No Agent'}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                p.configured
                                  ? 'bg-[#DCFCE7] text-[#0F6B3B]'
                                  : 'bg-[#FFE3DA] text-[#A72C16]'
                              }`}
                            >
                              {p.configured ? 'Ready' : 'No Key'}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => setInspectorOpen((prev) => !prev)}
              aria-label="Toggle trace inspector"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                inspectorOpen
                  ? 'bg-[#0B0B0F] text-white border-[#0B0B0F]'
                  : 'bg-white text-[#0B0B0F] border-[#0B0B0F]/10 hover:bg-[#F7F7FA]'
              }`}
            >
              <PanelRight className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Inspector</span>
            </button>
          </div>
        </header>

        {/* Error Toast Banner */}
        {apiError && (
          <div className="px-4 sm:px-8 py-2.5 bg-[#FFE3DA] border-b border-[#F05438]/20 text-xs font-semibold text-[#A72C16] flex items-center justify-between gap-3">
            <span>{apiError}</span>
            <button
              type="button"
              onClick={() => setApiError(null)}
              className="text-[#A72C16] hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Messages Feed */}
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 bg-white"
        >
          <div className="max-w-3xl mx-auto">
            {displayedMessages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
                className="py-8 sm:py-12 text-center"
              >
                <div className="flex justify-center mb-6">
                  <AgentOrbAvatar
                    accent={PROVIDER_COLORS[selectedProvider] ?? '#8F6BFF'}
                    softBg="#EFE8FF"
                    size="lg"
                    thinking={running}
                  />
                </div>

                <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-[-0.04em] text-[#0B0B0F]">
                  Ready when you are, {user?.name.split(' ')[0]}.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#5C5C6E] max-w-lg mx-auto">
                  Using <code className="text-[#0B0B0F]">{activeProviderInfo?.chatModel}</code>{' '}
                  via {execMode === 'agent' ? 'Agent Runs API' : 'Messages Stream API'}.
                </p>

                <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
                  {STARTER_CARDS.map((card, idx) => (
                    <motion.button
                      key={card.title}
                      type="button"
                      whileHover={{ y: -3, scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{ ...SPRING_SNAPPY, delay: idx * 0.02 }}
                      onClick={() => handleSend(card.prompt)}
                      className={`p-5 rounded-3xl ${card.bg} border border-[#0B0B0F]/8 text-left cursor-pointer flex flex-col justify-between min-h-[120px]`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-display font-bold text-sm text-[#0B0B0F]">
                          {card.title}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#0B0B0F] whitespace-nowrap">
                          {card.tag}
                        </span>
                      </div>
                      <p className="text-xs text-[#3F3F4E] leading-relaxed">
                        {card.desc}
                      </p>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <div className="space-y-6">
                <AnimatePresence initial={false}>
                  {displayedMessages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                      className={`flex gap-3.5 ${
                        msg.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {msg.role === 'assistant' && (
                        <AgentOrbAvatar
                          accent={PROVIDER_COLORS[selectedProvider] ?? '#8F6BFF'}
                          softBg="#EFE8FF"
                          size="xs"
                          className="mt-1"
                        />
                      )}

                      <div
                        className={`max-w-[88%] sm:max-w-[80%] rounded-3xl px-5 py-4 text-sm leading-relaxed whitespace-pre-line ${
                          msg.role === 'user'
                            ? 'bg-[#0B0B0F] text-white rounded-tr-sm shadow-sm'
                            : 'bg-[#FAFAFC] text-[#0B0B0F] rounded-tl-sm border border-[#0B0B0F]/8'
                        }`}
                      >
                        {msg.traces && msg.traces.length > 0 && (
                          <div className="mb-3">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenTraceId((prev) =>
                                  prev === msg.id ? null : msg.id
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFE8FF] text-[#6039E6] text-xs font-semibold cursor-pointer"
                            >
                              <Cpu className="w-3.5 h-3.5" />
                              {msg.traces.length} steps
                              {msg.totalMs ? ` • ${msg.totalMs}ms` : ''}
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform ${
                                  openTraceId === msg.id ? 'rotate-180' : ''
                                }`}
                              />
                            </button>

                            {openTraceId === msg.id && (
                              <div className="mt-2.5 space-y-2 rounded-2xl bg-white p-3.5 border border-[#0B0B0F]/8">
                                {msg.traces.map((step) => (
                                  <div
                                    key={step.id}
                                    className="text-xs font-mono border-b last:border-b-0 border-[#0B0B0F]/6 pb-2 last:pb-0"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-[#7348FF]">
                                        {step.tool}
                                      </span>
                                      <span className="text-[11px] text-[#5C5C6E]">
                                        {step.durationMs}ms
                                      </span>
                                    </div>
                                    <p className="text-[#0B0B0F] mt-0.5">
                                      {step.action}: {step.output}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {msg.role === 'assistant' ? (
                          <MarkdownMessage content={msg.content || (running ? '...' : '')} />
                        ) : (
                          msg.content
                        )}

                        {msg.role === 'assistant' && msg.content && (
                          <div className="mt-3.5 pt-2.5 border-t border-[#0B0B0F]/6 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-1.5">
                              {msg.citations?.map((cit) => (
                                <span
                                  key={cit}
                                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#0B0B0F]/8 text-[11px] font-mono font-semibold text-[#5C5C6E]"
                                >
                                  <Sparkles className="w-2.5 h-2.5 text-[#7348FF]" />
                                  {cit}
                                </span>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleCopyMsg(msg.id, msg.content)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5C5C6E] hover:text-[#0B0B0F] cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3 h-3 text-[#14A45B]" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  Copy
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {running && (
                  <div className="flex items-center gap-3">
                    <AgentOrbAvatar
                      accent={PROVIDER_COLORS[selectedProvider] ?? '#8F6BFF'}
                      softBg="#EFE8FF"
                      size="xs"
                      thinking
                    />
                    <span className="text-xs font-medium text-[#5C5C6E]">
                      {execMode === 'agent'
                        ? `Running Agent (${activeRun?.status ?? 'PENDING'})...`
                        : `Streaming from ${activeProviderInfo?.chatModel}...`}
                    </span>
                    <button
                      type="button"
                      onClick={handleCancelRun}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFE3DA] text-[#A72C16] text-[11px] font-bold cursor-pointer"
                    >
                      <Square className="w-2.5 h-2.5 fill-current" />
                      Stop
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Floating Pill Composer */}
        <div className="px-4 sm:px-8 pb-5 pt-2 bg-white">
          <div className="max-w-3xl mx-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSend()
              }}
              className="rounded-[1.75rem] bg-[#FAFAFC] border border-[#0B0B0F]/12 focus-within:border-[#0B0B0F] focus-within:bg-white shadow-[0_12px_36px_-16px_rgba(11,11,15,0.14)] p-2 pl-5 transition-all"
            >
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Message ${activeProviderInfo?.chatModel} (${execMode === 'agent' ? 'Agent Run' : 'SSE Chat'})...`}
                  className="flex-1 bg-transparent text-sm text-[#0B0B0F] placeholder:text-[#5C5C6E] focus:outline-none py-2"
                />
                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING_SNAPPY}
                  type="submit"
                  disabled={!input.trim() || running}
                  aria-label="Send prompt"
                  className="w-10 h-10 rounded-full text-white flex items-center justify-center disabled:opacity-35 cursor-pointer shrink-0"
                  style={{
                    backgroundColor:
                      PROVIDER_COLORS[selectedProvider] ?? '#0B0B0F',
                  }}
                >
                  <ArrowUp className="w-4 h-4" />
                </motion.button>
              </div>
            </form>
          </div>
        </div>
      </main>

      {/* Right Inspector Panel: Trace / Knowledge RAG / Usage */}
      <AnimatePresence>
        {inspectorOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 336, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
            className="hidden lg:flex flex-col border-l border-[#0B0B0F]/8 bg-[#FAFAFC] overflow-hidden shrink-0"
          >
            {/* Inspector Tabs */}
            <div className="p-3 border-b border-[#0B0B0F]/8 flex items-center gap-1 bg-white">
              {(
                [
                  { id: 'trace', label: 'Agents & Trace', icon: Activity },
                  { id: 'knowledge', label: 'Knowledge', icon: BookOpen },
                  { id: 'usage', label: 'Usage', icon: Database },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon
                const active = inspectorTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setInspectorTab(tab.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-full text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0B0B0F] text-white'
                        : 'text-[#5C5C6E] hover:bg-[#F7F7FA]'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <div className="p-4 space-y-5 overflow-y-auto flex-1">
              {inspectorTab === 'trace' && (
                <>
                  {/* Active Provider Spec */}
                  <div className="rounded-2xl bg-white border border-[#0B0B0F]/8 p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5C6E]">
                        Provider Spec
                      </span>
                      <span className="font-mono text-[10px] text-[#7348FF] font-bold">
                        {activeProviderInfo?.label}
                      </span>
                    </div>
                    <p className="text-xs font-mono font-bold text-[#0B0B0F]">
                      {activeProviderInfo?.chatModel}
                    </p>
                    <p className="text-[11px] text-[#5C5C6E]">
                      Max input: {activeProviderInfo?.chat.maxInputCharacters.toLocaleString()} chars • Max out: {activeProviderInfo?.chat.maxOutputTokens} tokens
                    </p>
                  </div>

                  {/* Demo Agent Modes or Live API Agents */}
                  {isDemo ? (
                    <>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C5C6E] mb-2">
                          Demo Agent Mode
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {AGENT_MODES.map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setDemoModeId(m.id)}
                              className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold border text-left cursor-pointer ${
                                demoModeId === m.id
                                  ? 'bg-white border-[#0B0B0F] text-[#0B0B0F]'
                                  : 'border-transparent text-[#5C5C6E] hover:bg-white'
                              }`}
                            >
                              {m.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C5C6E] mb-2">
                          Demo Tools ({activeModeMeta.name})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {AGENT_TOOLS.map((tool) => {
                            const on = enabledTools.includes(tool.id)
                            return (
                              <button
                                key={tool.id}
                                type="button"
                                onClick={() =>
                                  setEnabledTools((prev) =>
                                    prev.includes(tool.id)
                                      ? prev.length === 1
                                        ? prev
                                        : prev.filter((t) => t !== tool.id)
                                      : [...prev, tool.id]
                                  )
                                }
                                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                                  on
                                    ? 'bg-[#EFE8FF] border-[#8F6BFF]/40 text-[#4C28C2]'
                                    : 'bg-white border-[#0B0B0F]/10 text-[#5C5C6E]'
                                }`}
                              >
                                {tool.label}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C5C6E]">
                        Agents (/agents) ({agents.length})
                      </p>
                      {agents.length > 0 && (
                        <select
                          value={activeAgentId}
                          onChange={(e) => setActiveAgentId(e.target.value)}
                          className="w-full px-3 py-2 rounded-2xl bg-white border border-[#0B0B0F]/10 text-xs font-semibold"
                        >
                          {agents.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name} ({a.provider})
                            </option>
                          ))}
                        </select>
                      )}

                      <form
                        onSubmit={handleCreateAgent}
                        className="rounded-2xl bg-white border border-[#0B0B0F]/8 p-3 space-y-2"
                      >
                        <p className="text-xs font-bold text-[#0B0B0F]">
                          Create New Agent
                        </p>
                        <input
                          type="text"
                          value={newAgentName}
                          onChange={(e) => setNewAgentName(e.target.value)}
                          placeholder="Agent name"
                          className="w-full px-3 py-1.5 rounded-xl bg-[#F7F7FA] text-xs focus:outline-none"
                        />
                        <textarea
                          rows={2}
                          value={newAgentPrompt}
                          onChange={(e) => setNewAgentPrompt(e.target.value)}
                          placeholder="System prompt"
                          className="w-full px-3 py-1.5 rounded-xl bg-[#F7F7FA] text-xs resize-none focus:outline-none"
                        />
                        <label className="flex items-center gap-2 text-[11px] text-[#5C5C6E] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={allowCurrentTime}
                            onChange={(e) =>
                              setAllowCurrentTime(e.target.checked)
                            }
                          />
                          Allow tool: <code>current_time</code>
                        </label>
                        <button
                          type="submit"
                          className="w-full py-2 rounded-full bg-[#0B0B0F] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          POST /agents
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Latest Tool Trace */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C5C6E] mb-2">
                      Latest Trace Steps
                    </p>
                    {latestTraces.length === 0 ? (
                      <div className="rounded-2xl bg-white border border-[#0B0B0F]/8 p-3.5 text-xs text-[#5C5C6E]">
                        Run an Agent or send a message to inspect steps here.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {latestTraces.map((step) => (
                          <div
                            key={step.id}
                            className="rounded-2xl bg-white border border-[#0B0B0F]/8 p-3 text-xs"
                          >
                            <div className="flex items-center justify-between font-mono mb-1">
                              <span className="font-bold text-[#7348FF]">
                                {step.tool}
                              </span>
                              <span className="text-[10px] text-[#5C5C6E]">
                                {step.durationMs}ms
                              </span>
                            </div>
                            <p className="text-[#0B0B0F]">{step.output}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {inspectorTab === 'knowledge' && (
                <div className="space-y-4">
                  {/* Search Vector or You.com */}
                  <form
                    onSubmit={handleKnowledgeSearch}
                    className="rounded-2xl bg-white border border-[#0B0B0F]/8 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0B0B0F]">
                        RAG &amp; Live Search
                      </span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => setSearchType('vector')}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                            searchType === 'vector'
                              ? 'bg-[#EFE8FF] text-[#6039E6]'
                              : 'text-[#5C5C6E]'
                          }`}
                        >
                          Vector
                        </button>
                        <button
                          type="button"
                          onClick={() => setSearchType('you')}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer inline-flex items-center gap-1 ${
                            searchType === 'you'
                              ? 'bg-[#FFF3C4] text-[#9A5B00]'
                              : 'text-[#5C5C6E]'
                          }`}
                        >
                          <Globe className="w-2.5 h-2.5" />
                          You
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={
                          isDemo
                            ? 'Sign in with API to search...'
                            : 'Query workspace docs...'
                        }
                        disabled={isDemo}
                        className="flex-1 px-3 py-1.5 rounded-full bg-[#F7F7FA] text-xs focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={isDemo || !searchQuery.trim()}
                        className="w-8 h-8 rounded-full bg-[#0B0B0F] text-white flex items-center justify-center disabled:opacity-40 cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {searchResults.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-[#0B0B0F]/6">
                        {searchResults.map((r, i) => (
                          <div
                            key={r.id ?? i}
                            className="p-2 rounded-xl bg-[#F7F7FA] text-[11px]"
                          >
                            {r.title && (
                              <p className="font-bold text-[#0B0B0F] truncate">
                                {r.title}
                              </p>
                            )}
                            <p className="text-[#5C5C6E] line-clamp-2">
                              {r.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </form>

                  {/* Upload Document */}
                  <form
                    onSubmit={handleUploadDoc}
                    className="rounded-2xl bg-white border border-[#0B0B0F]/8 p-3 space-y-2"
                  >
                    <p className="text-xs font-bold text-[#0B0B0F]">
                      Index Document (max 50k chars)
                    </p>
                    <input
                      type="text"
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      placeholder="Document title"
                      disabled={isDemo}
                      className="w-full px-3 py-1.5 rounded-xl bg-[#F7F7FA] text-xs focus:outline-none"
                    />
                    <textarea
                      rows={3}
                      value={docContent}
                      onChange={(e) => setDocContent(e.target.value)}
                      placeholder="Paste content to embed (text-embedding-3-small, 1536d)..."
                      disabled={isDemo}
                      className="w-full px-3 py-1.5 rounded-xl bg-[#F7F7FA] text-xs resize-none focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isDemo || !docTitle.trim() || !docContent.trim()}
                      className="w-full py-2 rounded-full bg-[#0B0B0F] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      POST /knowledge/documents
                    </button>
                  </form>

                  {/* Documents List */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C5C6E]">
                      Documents ({documents.length})
                    </p>
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-[#0B0B0F]/8 text-xs"
                      >
                        <span className="font-medium truncate">{doc.title}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteDoc(doc.id)}
                          className="text-[#5C5C6E] hover:text-[#F05438] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {inspectorTab === 'usage' && (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-white border border-[#0B0B0F]/8 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0B0B0F]">
                        Monthly Quota (GET /usage)
                      </span>
                      <button
                        type="button"
                        onClick={loadUsage}
                        className="text-[11px] font-semibold text-[#7348FF] hover:underline cursor-pointer"
                      >
                        Refresh
                      </button>
                    </div>

                    {usage ? (
                      <>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#5C5C6E]">Requests</span>
                            <span className="font-mono font-bold">
                              {usage.requests.used} / {usage.requests.limit}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-[#F7F7FA] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#8F6BFF]"
                              style={{
                                width: `${Math.min(
                                  100,
                                  (usage.requests.used /
                                    Math.max(1, usage.requests.limit)) *
                                    100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                          <div className="p-2.5 rounded-xl bg-[#F7F7FA]">
                            <p className="text-[10px] text-[#5C5C6E]">
                              Total Tokens
                            </p>
                            <p className="font-mono font-bold text-[#0B0B0F]">
                              {usage.tokens.total.toLocaleString()}
                            </p>
                          </div>
                          <div className="p-2.5 rounded-xl bg-[#EFE8FF]">
                            <p className="text-[10px] text-[#6039E6]">
                              Est. Cost
                            </p>
                            <p className="font-mono font-bold text-[#0B0B0F]">
                              ${usage.estimatedCostUsd.toFixed(4)}
                            </p>
                          </div>
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-[#5C5C6E]">
                        {isDemo
                          ? 'Sign in against Trace API to view live monthly token & cost usage.'
                          : 'Loading usage statistics...'}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}
import { MarkdownMessage } from '../components/MarkdownMessage'

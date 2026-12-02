import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Cpu,
  Send,
  Sparkles,
  Wrench,
} from 'lucide-react'
import { AgentOrbAvatar } from './AgentMark'
import { useAuth } from '../context/AuthContext'
import {
  AGENT_MODES,
  AGENT_MODELS,
  AGENT_TOOLS,
  type AgentMessage,
  type AgentModeId,
  type AgentModelId,
  type AgentToolId,
  runAgentTurn,
} from '../data/agentEngine'
import { EASE_EDITORIAL, PillButton, RevealBlock, SPRING_SNAPPY } from './MotionPrimitives'

const QUICK_GOALS = [
  'Kiểm tra kiến trúc React + Auth cho dự án mới',
  'Plan a 3-step SaaS launch roadmap',
  'Debug TypeScript strict mode API route',
]

export const AgentSandboxSection: React.FC = () => {
  const [modeId, setModeId] = useState<AgentModeId>('general')
  const [modelId, setModelId] = useState<AgentModelId>('gpt-5.4-mini')
  const [tools, setTools] = useState<AgentToolId[]>([
    'web_search',
    'memory_graph',
    'task_executor',
  ])
  const [messages, setMessages] = useState<AgentMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hi! Pick an Agent Mode on the left and assign me a task in English or Vietnamese. Every response shows my live tool execution trace ✨',
      citations: ['Trace Core'],
    },
  ])
  const [input, setInput] = useState('')
  const [isRunning, setIsRunning] = useState(false)
  const [expandedTraceMsg, setExpandedTraceMsg] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const activeMode = AGENT_MODES.find((m) => m.id === modeId) ?? AGENT_MODES[0]
  const activeModel = AGENT_MODELS.find((m) => m.id === modelId) ?? AGENT_MODELS[0]

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isRunning])

  const handleSelectMode = (nextMode: AgentModeId) => {
    setModeId(nextMode)
    const found = AGENT_MODES.find((m) => m.id === nextMode)
    if (found) setTools(found.defaultTools)
  }

  const toggleTool = (toolId: AgentToolId) => {
    setTools((prev) => {
      if (prev.includes(toolId)) {
        return prev.length === 1 ? prev : prev.filter((t) => t !== toolId)
      }
      return [...prev, toolId]
    })
  }

  const handleSend = (override?: string) => {
    const query = (override ?? input).trim()
    if (!query || isRunning) return
    if (!override) setInput('')

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', content: query },
    ])
    setIsRunning(true)

    const result = runAgentTurn(query, modeId, tools, modelId)
    const msgId = `a-${Date.now()}`

    window.setTimeout(() => {
      setIsRunning(false)
      setMessages((prev) => [
        ...prev,
        {
          id: msgId,
          role: 'assistant',
          content: result.text,
          traces: result.traces,
          citations: result.citations,
          totalMs: result.totalMs,
          modeId,
          modelId,
        },
      ])
      setExpandedTraceMsg(msgId)
    }, 620)
  }

  return (
    <section
      id="agent-demo"
      className="py-24 sm:py-32 px-4 sm:px-6 bg-[#FAFAFC] border-y border-[#0B0B0F]/6"
    >
      <div className="max-w-6xl mx-auto">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EFE8FF] text-[#6039E6] text-xs font-bold uppercase tracking-wider mb-4">
              <Cpu className="w-3.5 h-3.5" />
              Interactive AI Agent Sandbox
            </span>
            <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-[-0.04em] leading-[1.03] text-[#0B0B0F]">
              Test the AI Agent right here.
            </h2>
          </div>
          <div className="flex flex-col items-start lg:items-end gap-3">
            <p className="text-[#5C5C6E] max-w-md text-[15px] leading-relaxed lg:text-right">
              Preview multi-step tool calling below, or sign in to unlock saved
              threads and workspace memory at <code className="text-[#0B0B0F]">/chat</code>.
            </p>
            <PillButton
              size="sm"
              onClick={() => navigate(isAuthenticated ? '/chat' : '/login')}
            >
              {isAuthenticated ? 'Go to Full Workspace' : 'Sign in for Full Workspace'}
              <ArrowUpRight className="w-4 h-4" />
            </PillButton>
          </div>
        </RevealBlock>

        <RevealBlock>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Agent Controls */}
            <div className="lg:col-span-4 rounded-[2rem] bg-white border border-[#0B0B0F]/10 p-6 sm:p-7 flex flex-col justify-between shadow-xs">
              <div className="space-y-6">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#5C5C6E] mb-3">
                    Agent Mode
                  </span>
                  <div className="space-y-2">
                    {AGENT_MODES.map((m) => {
                      const active = m.id === modeId
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleSelectMode(m.id)}
                          className={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                            active
                              ? 'border-[#0B0B0F] bg-[#FAFAFC] shadow-xs'
                              : 'border-[#0B0B0F]/8 bg-white hover:bg-[#F7F7FA]'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-bold text-[#0B0B0F]">
                              {m.name}
                            </p>
                            <p className="text-xs text-[#5C5C6E]">{m.tagline}</p>
                          </div>
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: m.accent }}
                          />
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#5C5C6E] mb-3">
                    AI Model
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {AGENT_MODELS.map((m) => {
                      const active = m.id === modelId
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setModelId(m.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0B0B0F] border-[#0B0B0F] text-white'
                              : 'bg-white border-[#0B0B0F]/10 text-[#0B0B0F] hover:bg-[#F7F7FA]'
                          }`}
                        >
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: m.dotColor }}
                          />
                          {m.name}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#5C5C6E] mb-3">
                    Active Agent Tools
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {AGENT_TOOLS.map((t) => {
                      const enabled = tools.includes(t.id)
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => toggleTool(t.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                            enabled
                              ? 'bg-[#EFE8FF] border-[#8F6BFF]/40 text-[#4C28C2]'
                              : 'bg-white border-[#0B0B0F]/10 text-[#5C5C6E]'
                          }`}
                        >
                          {enabled ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Wrench className="w-3 h-3" />
                          )}
                          {t.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#0B0B0F]/8 text-xs text-[#5C5C6E] flex items-center justify-between">
                <span>Public Sandbox Preview</span>
                <span className="font-mono text-[#0B0B0F]">{tools.length} tools on</span>
              </div>
            </div>

            {/* Right Live Agent Thread */}
            <div className="lg:col-span-8 rounded-[2rem] bg-white border border-[#0B0B0F]/10 p-5 sm:p-7 flex flex-col justify-between min-h-[470px] shadow-[0_24px_70px_-24px_rgba(11,11,15,0.1)]">
              <div
                className="rounded-2xl p-3.5 mb-4 flex items-center justify-between"
                style={{ backgroundColor: activeMode.softBg }}
              >
                <div className="flex items-center gap-3">
                  <AgentOrbAvatar
                    accent={activeMode.accent}
                    softBg="#FFFFFF"
                    size="sm"
                    thinking={isRunning}
                  />
                  <div>
                    <p className="text-sm font-bold text-[#0B0B0F]">
                      {activeMode.name}
                    </p>
                    <p className="text-[11px] text-[#5C5C6E]">
                      {activeMode.tagline}
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-white text-[11px] font-mono font-semibold text-[#0B0B0F]">
                  {activeModel.name}
                </span>
              </div>

              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto space-y-4 pr-1 max-h-[300px]"
              >
                <AnimatePresence initial={false}>
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                      className={`flex ${
                        msg.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                          msg.role === 'user'
                            ? 'bg-[#0B0B0F] text-white rounded-tr-sm'
                            : 'bg-[#F7F7FA] text-[#0B0B0F] rounded-tl-sm border border-[#0B0B0F]/6'
                        }`}
                      >
                        {msg.traces && msg.traces.length > 0 && (
                          <div className="mb-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTraceMsg((prev) =>
                                  prev === msg.id ? null : msg.id
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#0B0B0F]/10 text-[11px] font-semibold text-[#0B0B0F] cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3 text-[#7348FF]" />
                              {msg.traces.length} reasoning steps • {msg.totalMs}ms
                              <ChevronDown
                                className={`w-3 h-3 transition-transform ${
                                  expandedTraceMsg === msg.id ? 'rotate-180' : ''
                                }`}
                              />
                            </button>

                            {expandedTraceMsg === msg.id && (
                              <div className="mt-2 space-y-1.5 rounded-xl bg-white p-2.5 border border-[#0B0B0F]/8">
                                {msg.traces.map((step) => (
                                  <div
                                    key={step.id}
                                    className="text-[11px] font-mono flex items-center justify-between gap-2 text-[#0B0B0F]"
                                  >
                                    <span className="truncate">
                                      <strong className="text-[#7348FF]">
                                        {step.tool}
                                      </strong>{' '}
                                      — {step.output}
                                    </span>
                                    <span className="text-[#5C5C6E] shrink-0">
                                      {step.durationMs}ms
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {msg.content}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {isRunning && (
                  <div className="flex justify-start">
                    <div className="px-4 py-3 rounded-2xl bg-[#F7F7FA] border border-[#0B0B0F]/6 text-xs text-[#5C5C6E] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#7348FF] animate-ping" />
                      Planning steps &amp; executing {tools.length} tools...
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4">
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {QUICK_GOALS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleSend(g)}
                      className="px-3 py-1.5 rounded-full bg-[#F7F7FA] hover:bg-[#EFE8FF] text-xs font-medium text-[#0B0B0F] border border-[#0B0B0F]/6 transition-colors cursor-pointer"
                    >
                      {g}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    handleSend()
                  }}
                  className="flex items-center gap-2 p-1.5 pl-4 rounded-full bg-[#F7F7FA] border border-[#0B0B0F]/10 focus-within:border-[#0B0B0F] focus-within:bg-white transition-colors"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Assign a goal to Trace Agent (EN / VI)..."
                    className="flex-1 bg-transparent text-sm text-[#0B0B0F] placeholder:text-[#5C5C6E] focus:outline-none"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.94 }}
                    transition={SPRING_SNAPPY}
                    type="submit"
                    disabled={!input.trim() || isRunning}
                    aria-label="Send goal"
                    className="w-10 h-10 rounded-full text-white flex items-center justify-center disabled:opacity-40 cursor-pointer"
                    style={{ backgroundColor: activeMode.accent }}
                  >
                    <Send className="w-4 h-4" />
                  </motion.button>
                </form>
              </div>
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  )
}

import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, Cpu, Send, Trash2, X } from 'lucide-react'
import { AgentOrbAvatar } from './AgentMark'
import { useAuth } from '../context/AuthContext'
import { type AgentMessage, runAgentTurn } from '../data/agentEngine'
import { EASE_EDITORIAL, SPRING_SNAPPY } from './MotionPrimitives'

interface FloatingChatbotProps {
  open: boolean
  onToggle: (next?: boolean) => void
}

export const FloatingChatbot: React.FC<FloatingChatbotProps> = ({
  open,
  onToggle,
}) => {
  const [messages, setMessages] = useState<AgentMessage[]>([
    {
      id: 'init',
      role: 'assistant',
      content:
        'Xin chào! Mình là Trace Agent ✨ Hãy giao cho mình một mục tiêu — mình sẽ lập kế hoạch, chạy tool và trả lời kèm trace minh bạch.',
      citations: ['Trace Core'],
    },
  ])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages, thinking, open])

  const sendPrompt = (promptText?: string) => {
    const query = (promptText ?? input).trim()
    if (!query || thinking) return
    if (!promptText) setInput('')

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', content: query },
    ])
    setThinking(true)

    const result = runAgentTurn(query, 'general', [
      'web_search',
      'memory_graph',
      'task_executor',
    ])

    window.setTimeout(() => {
      setThinking(false)
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: result.text,
          traces: result.traces,
          citations: result.citations,
          totalMs: result.totalMs,
        },
      ])
    }, 520)
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={SPRING_SNAPPY}
            className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[400px] rounded-[1.75rem] bg-white border border-[#0B0B0F]/12 shadow-[0_28px_80px_-18px_rgba(11,11,15,0.28)] overflow-hidden flex flex-col"
          >
            <div className="px-5 py-4 bg-[#EFE8FF] border-b border-[#0B0B0F]/8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AgentOrbAvatar size="sm" softBg="#FFFFFF" thinking={thinking} />
                <div>
                  <p className="font-display font-bold text-sm text-[#0B0B0F]">
                    Trace Quick Agent
                  </p>
                  <p className="text-[11px] text-[#4A445C] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#14A45B]" />
                    Autonomous • EN &amp; Tiếng Việt
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Clear conversation"
                  onClick={() =>
                    setMessages([
                      {
                        id: `reset-${Date.now()}`,
                        role: 'assistant',
                        content:
                          'Đã làm mới phiên trò chuyện! Giao cho mình nhiệm vụ tiếp theo nhé ✨',
                        citations: ['Trace Core'],
                      },
                    ])
                  }
                  className="w-8 h-8 rounded-full hover:bg-white/70 flex items-center justify-center text-[#0B0B0F]/70 hover:text-[#0B0B0F] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Close chat"
                  onClick={() => onToggle(false)}
                  className="w-8 h-8 rounded-full hover:bg-white/70 flex items-center justify-center text-[#0B0B0F] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={listRef}
              className="p-4 space-y-3 max-h-[320px] min-h-[240px] overflow-y-auto bg-white"
            >
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[86%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-[#0B0B0F] text-white rounded-tr-sm'
                        : 'bg-[#F7F7FA] text-[#0B0B0F] rounded-tl-sm border border-[#0B0B0F]/6'
                    }`}
                  >
                    {msg.traces && msg.traces.length > 0 && (
                      <div className="mb-2 flex flex-wrap gap-1">
                        {msg.traces.map((t) => (
                          <span
                            key={t.id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EFE8FF] text-[#6039E6] font-mono text-[10px] font-semibold"
                          >
                            <Cpu className="w-2.5 h-2.5" />
                            {t.tool}
                          </span>
                        ))}
                      </div>
                    )}
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {thinking && (
                <div className="flex justify-start">
                  <div className="px-3.5 py-2.5 rounded-2xl bg-[#F7F7FA] border border-[#0B0B0F]/6 flex items-center gap-2 text-xs text-[#5C5C6E]">
                    <span className="w-2 h-2 rounded-full bg-[#7348FF] animate-ping" />
                    Planning &amp; running tools...
                  </div>
                </div>
              )}
            </div>

            <div className="px-4 pb-2 flex flex-wrap gap-1.5 bg-white">
              <button
                type="button"
                onClick={() => sendPrompt('Lập kế hoạch triển khai React Auth')}
                className="px-2.5 py-1 rounded-full bg-[#EFE8FF] text-[#6039E6] text-[11px] font-semibold hover:bg-[#E2D4FF] transition-colors cursor-pointer"
              >
                Lập kế hoạch Auth
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggle(false)
                  navigate(isAuthenticated ? '/chat' : '/login')
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0B0B0F] text-white text-[11px] font-semibold hover:bg-[#7348FF] transition-colors cursor-pointer"
              >
                Full Workspace
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                sendPrompt()
              }}
              className="p-3 border-t border-[#0B0B0F]/8 bg-white flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Assign a task in EN or VI..."
                className="flex-1 px-3.5 py-2 rounded-full bg-[#F7F7FA] text-xs text-[#0B0B0F] placeholder:text-[#5C5C6E] focus:outline-none focus:ring-2 focus:ring-[#C9B8FF]"
              />
              <button
                type="submit"
                disabled={!input.trim() || thinking}
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-[#0B0B0F] text-white flex items-center justify-center hover:bg-[#7348FF] disabled:opacity-40 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        transition={SPRING_SNAPPY}
        onClick={() => onToggle()}
        className="inline-flex items-center gap-2.5 pl-2.5 pr-5 py-2.5 rounded-full bg-[#0B0B0F] text-white shadow-[0_14px_36px_-8px_rgba(11,11,15,0.42)] hover:bg-[#191923] cursor-pointer"
      >
        <AgentOrbAvatar size="xs" softBg="#EFE8FF" thinking={thinking} />
        <span className="font-display font-bold text-sm tracking-tight">
          {open ? 'Hide Agent' : 'Ask Trace Agent'}
        </span>
      </motion.button>
    </div>
  )
}

import React, { useEffect, useRef, useState } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  AnimatePresence,
} from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Cpu,
  Play,
  Search,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react'
import { AgentOrbAvatar } from './AgentMark'
import { useAuth } from '../context/AuthContext'
import {
  EASE_EDITORIAL,
  KineticHeadline,
  PillButton,
  SPRING_SNAPPY,
} from './MotionPrimitives'

interface HeroSectionProps {
  onTryDemo: () => void
}

const AGENT_TURNS = [
  {
    prompt: 'Audit our React auth flow & list potential edge cases.',
    steps: [
      { tool: 'memory.recall', detail: 'Loaded AuthContext.tsx & ProtectedRoute' },
      { tool: 'sandbox.verify', detail: 'Checked redirect state & token expiry' },
      { tool: 'action.dispatch', detail: 'Generated 3 concrete hardening steps' },
    ],
    reply:
      'Checked 4 route guards: everything passes strict TypeScript, and post-login redirect state is preserved.',
    latency: '148ms',
  },
  {
    prompt: 'Lập kế hoạch ra mắt tính năng AI Agent cho team 5 người.',
    steps: [
      { tool: 'planner.decompose', detail: 'Tách 3 chặng triển khai & KPI' },
      { tool: 'web.search', detail: 'Đối chiếu benchmark SaaS onboarding' },
      { tool: 'action.dispatch', detail: 'Xuất checklist tuần 1–3' },
    ],
    reply:
      'Đã hoàn tất lộ trình 3 chặng kèm phân công vai trò và bộ công cụ tự động hóa cho team 5 người.',
    latency: '132ms',
  },
  {
    prompt: 'Summarize Q4 conversion metrics and draft Slack update.',
    steps: [
      { tool: 'memory.recall', detail: 'Fetched Q4 funnel analytics snapshot' },
      { tool: 'web.search', detail: 'Benchmarked activation uplift (+18%)' },
      { tool: 'action.dispatch', detail: 'Formatted #growth Slack summary' },
    ],
    reply:
      'Trial-to-paid rose +18% after adding interactive Agent traces. Your Slack digest is ready to post.',
    latency: '126ms',
  },
]

export const HeroSection: React.FC<HeroSectionProps> = ({ onTryDemo }) => {
  const canvasRef = useRef<HTMLDivElement>(null)
  const [activeTurn, setActiveTurn] = useState(0)
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const { scrollYProgress } = useScroll({
    target: canvasRef,
    offset: ['start end', 'center center'],
  })

  const rawScale = useTransform(scrollYProgress, [0, 1], [0.93, 1])
  const rawY = useTransform(scrollYProgress, [0, 1], [36, 0])
  const canvasScale = useSpring(rawScale, { stiffness: 220, damping: 28 })
  const canvasY = useSpring(rawY, { stiffness: 220, damping: 28 })

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTurn((prev) => (prev + 1) % AGENT_TURNS.length)
    }, 4400)
    return () => clearInterval(timer)
  }, [])

  const currentTurn = AGENT_TURNS[activeTurn]

  return (
    <section className="relative pt-32 sm:pt-40 pb-16 sm:pb-24 px-4 sm:px-6 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-[#EFE8FF]/70 blur-[96px] -z-10"
      />

      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
          className="flex justify-center mb-8"
        >
          <button
            onClick={() => navigate(isAuthenticated ? '/chat' : '/login')}
            className="group inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#F7F7FA] hover:bg-[#EFE8FF] border border-[#0B0B0F]/8 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C9B8FF] text-[#0B0B0F] text-[11px] font-bold uppercase tracking-wider">
              Agent 2.0
            </span>
            <span className="text-sm font-medium text-[#0B0B0F]">
              Autonomous AI Agent with live reasoning traces
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#5C5C6E] group-hover:translate-x-0.5 transition-transform" />
          </button>
        </motion.div>

        <div className="relative text-center max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.7, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: -6 }}
            transition={{ delay: 0.45, ...SPRING_SNAPPY }}
            whileHover={{ rotate: 0, scale: 1.08 }}
            className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#DCFCE7] border border-[#0B0B0F]/10 shadow-sm absolute -left-6 top-6 select-none"
          >
            <Zap className="w-4 h-4 text-[#14A45B]" />
            <span className="text-xs font-bold text-[#0B0B0F]">Multi-step tools</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.7, rotate: 10 }}
            animate={{ opacity: 1, scale: 1, rotate: 6 }}
            transition={{ delay: 0.55, ...SPRING_SNAPPY }}
            whileHover={{ rotate: 0, scale: 1.08 }}
            className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FFF3C4] border border-[#0B0B0F]/10 shadow-sm absolute -right-4 bottom-6 select-none"
          >
            <Sparkles className="w-4 h-4 text-[#D97706]" />
            <span className="text-xs font-bold text-[#0B0B0F]">EN + VI Agent</span>
          </motion.div>

          <KineticHeadline
            lines={['An AI agent that', 'thinks, acts & replies.']}
            highlightWord="acts"
            className="font-display font-extrabold text-[clamp(2.85rem,7.8vw,6.2rem)] leading-[0.95] tracking-[-0.045em] text-[#0B0B0F]"
          />

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35, ease: EASE_EDITORIAL }}
            className="mt-7 max-w-2xl mx-auto text-lg sm:text-xl text-[#5C5C6E] font-normal leading-relaxed"
          >
            Meet Trace — an autonomous conversational AI Agent that plans tasks,
            executes live tools, verifies outputs in a sandbox, and keeps every
            reasoning step transparent.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.48, ease: EASE_EDITORIAL }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
          >
            <PillButton
              size="lg"
              onClick={() => navigate(isAuthenticated ? '/chat' : '/register')}
            >
              {isAuthenticated ? 'Open Agent Workspace' : 'Start Free with Trace'}
              <ArrowRight className="w-4 h-4" />
            </PillButton>
            <PillButton variant="lavender" size="lg" onClick={onTryDemo}>
              <Play className="w-4 h-4 fill-current" />
              Try Interactive Agent
            </PillButton>
          </motion.div>
        </div>

        <motion.div
          ref={canvasRef}
          style={{ scale: canvasScale, y: canvasY }}
          className="mt-16 sm:mt-20 relative mx-auto max-w-5xl"
        >
          <div className="rounded-[2rem] border border-[#0B0B0F]/10 bg-[#FAFAFC] p-3 sm:p-5 shadow-[0_32px_90px_-24px_rgba(11,11,15,0.14)]">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white border border-[#0B0B0F]/6 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#FF6B6B]" />
                <span className="w-3 h-3 rounded-full bg-[#FFD166]" />
                <span className="w-3 h-3 rounded-full bg-[#4ADE80]" />
                <span className="ml-3 text-xs font-mono text-[#5C5C6E]">
                  trace-agent / autonomous-loop
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFE8FF] text-[#6039E6] text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7348FF] animate-pulse" />
                  Reasoning Active
                </span>
                <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-[#F7F7FA] text-[#0B0B0F] text-xs font-mono">
                  {currentTurn.latency}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-5 rounded-3xl bg-white border border-[#0B0B0F]/8 p-5 flex flex-col justify-between bg-dot-grid">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5C5C6E]">
                      Agent Tool Trace
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#0F6B3B] text-[11px] font-semibold">
                      3 steps verified
                    </span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTurn}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                      className="space-y-3"
                    >
                      {currentTurn.steps.map((st, idx) => {
                        const icons = [Cpu, Search, Terminal]
                        const Icon = icons[idx % icons.length]
                        return (
                          <div
                            key={st.tool}
                            className="flex items-center justify-between p-3 rounded-2xl bg-white border border-[#0B0B0F]/8 shadow-xs"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-[#EFE8FF] text-[#7348FF] flex items-center justify-center shrink-0">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-mono font-semibold text-[#0B0B0F] truncate">
                                  {st.tool}
                                </p>
                                <p className="text-xs text-[#5C5C6E] truncate">
                                  {st.detail}
                                </p>
                              </div>
                            </div>
                            <span className="w-6 h-6 rounded-full bg-[#DCFCE7] text-[#14A45B] flex items-center justify-center shrink-0">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        )
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-5 pt-4 border-t border-[#0B0B0F]/6 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#5C5C6E]">
                    Auto-verified pipeline
                  </span>
                  <div className="flex items-center gap-1">
                    {AGENT_TURNS.map((_, idx) => (
                      <button
                        key={idx}
                        aria-label={`Agent demo slide ${idx + 1}`}
                        onClick={() => setActiveTurn(idx)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          activeTurn === idx
                            ? 'w-6 bg-[#0B0B0F]'
                            : 'w-2 bg-[#0B0B0F]/20 hover:bg-[#0B0B0F]/40'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-3xl bg-[#EFE8FF]/65 border border-[#C9B8FF]/60 p-5 sm:p-6 flex flex-col justify-between min-h-[330px]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <AgentOrbAvatar size="md" />
                    <div>
                      <p className="text-sm font-bold text-[#0B0B0F]">Trace Core Agent</p>
                      <p className="text-xs text-[#5C5C6E]">
                        Autonomous Planning • Tool Execution
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(isAuthenticated ? '/chat' : '/login')}
                    className="px-3.5 py-1.5 rounded-full bg-white text-xs font-semibold text-[#0B0B0F] border border-[#0B0B0F]/10 hover:bg-[#0B0B0F] hover:text-white transition-colors cursor-pointer"
                  >
                    Open Workspace →
                  </button>
                </div>

                <div className="flex-1 flex flex-col justify-center space-y-3.5 my-2">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTurn}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
                      className="space-y-3.5"
                    >
                      <div className="flex justify-end">
                        <div className="max-w-[85%] px-4 py-3 rounded-2xl rounded-tr-sm bg-[#0B0B0F] text-white text-sm font-medium shadow-sm">
                          {currentTurn.prompt}
                        </div>
                      </div>

                      <div className="flex justify-start">
                        <div className="max-w-[90%] px-4 py-3.5 rounded-2xl rounded-tl-sm bg-white text-[#0B0B0F] text-sm leading-relaxed border border-[#0B0B0F]/8 shadow-sm">
                          <p>{currentTurn.reply}</p>
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFE8FF] text-[#6039E6] text-[11px] font-semibold">
                              <Sparkles className="w-3 h-3" />
                              3 tool traces
                            </span>
                            <span className="text-[11px] font-mono text-[#5C5C6E]">
                              Verified output
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div
                  onClick={onTryDemo}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onTryDemo()}
                  className="mt-3 flex items-center justify-between px-4 py-3 rounded-full bg-white border border-[#0B0B0F]/10 hover:border-[#7348FF] transition-colors cursor-pointer group"
                >
                  <span className="text-sm text-[#5C5C6E] group-hover:text-[#0B0B0F] transition-colors">
                    Give Trace Agent a goal in the live sandbox below...
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#0B0B0F] text-white flex items-center justify-center group-hover:bg-[#7348FF] transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

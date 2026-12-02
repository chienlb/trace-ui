import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react'
import { EASE_EDITORIAL, RevealBlock, SPRING_SNAPPY } from './MotionPrimitives'

const AGENT_SPECIALISTS = [
  {
    label: 'Trace Core',
    role: 'General Autonomy',
    badge: 'Planner + Memory',
    reply:
      'Decomposed your launch goal into 3 subtasks, synced workspace docs, and drafted your kickoff checklist.',
  },
  {
    label: 'Dev Agent',
    role: 'TypeScript & APIs',
    badge: 'Sandbox Verified',
    reply:
      'Inspected your React Router tree, validated strict TypeScript types, and verified 0 broken imports.',
  },
  {
    label: 'Trợ lý Ops',
    role: 'Bilingual VI/EN',
    badge: 'Action Executor',
    reply:
      'Đã phân tích dữ liệu vận hành và tóm tắt 3 đầu việc ưu tiên cao nhất kèm lộ trình thực hiện.',
  },
]

const REASONING_SAMPLES = [
  {
    id: 'plan',
    label: '1. Plan',
    text: 'planner.decompose → Splits complex prompts into ordered, verifiable subtasks before answering.',
  },
  {
    id: 'act',
    label: '2. Execute Tools',
    text: 'sandbox.verify & web.search → Runs live lookups, code checks, and API actions in parallel.',
  },
  {
    id: 'verify',
    label: '3. Verify',
    text: 'guardrail.check → Confirms grounded citations and type-safe outputs with zero guesswork.',
  },
]

const AGENT_TOOLS_PILLS = [
  { name: 'Web Search', latency: '95ms', color: 'bg-[#0B0B0F] text-white' },
  { name: 'Code Sandbox', latency: '110ms', color: 'bg-white text-[#0B0B0F]' },
  { name: 'Memory Graph', latency: '42ms', color: 'bg-white text-[#0B0B0F]' },
  { name: 'Task Dispatch', latency: '60ms', color: 'bg-[#EFE8FF] text-[#6039E6]' },
]

export const ShowcaseGrid: React.FC = () => {
  const [specIdx, setSpecIdx] = useState(0)
  const [stepIdx, setStepIdx] = useState(0)
  const [guardEnabled, setGuardEnabled] = useState(true)

  const activeSpec = AGENT_SPECIALISTS[specIdx]
  const activeStep = REASONING_SAMPLES[stepIdx]

  return (
    <section id="showcase" className="py-24 sm:py-32 px-4 sm:px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <RevealBlock className="max-w-3xl mb-14 sm:mb-18">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EFE8FF] text-[#6039E6] text-xs font-bold uppercase tracking-wider mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            Autonomous Agent Architecture
          </span>
          <h2 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-[-0.04em] leading-[1.02] text-[#0B0B0F]">
            More than a chat box. An AI agent that ships work.
          </h2>
          <p className="mt-5 text-lg text-[#5C5C6E] leading-relaxed">
            Every card below demonstrates how Trace combines multi-step reasoning,
            tool execution, memory graphs, and authenticated workspaces.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <RevealBlock className="md:col-span-7">
            <motion.div
              whileHover={{ y: -4 }}
              transition={SPRING_SNAPPY}
              className="h-full rounded-[2rem] bg-[#EFE8FF] border border-[#0B0B0F]/8 p-7 sm:p-9 flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-3">
                  <span className="px-3 py-1 rounded-full bg-white text-[#0B0B0F] text-xs font-bold">
                    01 · Specialized Agents
                  </span>
                  <ArrowUpRight className="w-5 h-5 text-[#0B0B0F]/50" />
                </div>
                <h3 className="font-display font-extrabold text-2xl sm:text-3xl tracking-[-0.03em] text-[#0B0B0F]">
                  Switch agent personas mid-conversation.
                </h3>
                <p className="mt-2.5 text-[#4A445C] text-[15px] max-w-md">
                  Route coding, research, or bilingual operations tasks to the right
                  agent mode without losing thread context.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {AGENT_SPECIALISTS.map((spec, idx) => (
                    <button
                      key={spec.label}
                      onClick={() => setSpecIdx(idx)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        specIdx === idx
                          ? 'bg-[#0B0B0F] text-white shadow-sm'
                          : 'bg-white/80 text-[#0B0B0F] hover:bg-white'
                      }`}
                    >
                      {spec.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-7 rounded-3xl bg-white p-5 border border-[#0B0B0F]/8 shadow-sm">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSpec.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-[#C9B8FF] flex items-center justify-center font-display font-bold text-xs text-[#0B0B0F]">
                          {activeSpec.label[0]}
                        </span>
                        <div>
                          <span className="font-bold text-sm text-[#0B0B0F] block">
                            {activeSpec.label}
                          </span>
                          <span className="text-[11px] text-[#5C5C6E]">
                            {activeSpec.role}
                          </span>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EFE8FF] text-[#6039E6] text-[11px] font-semibold">
                        {activeSpec.badge}
                      </span>
                    </div>
                    <p className="text-sm text-[#0B0B0F] bg-[#F7F7FA] rounded-2xl p-3.5 leading-relaxed">
                      {activeSpec.reply}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </RevealBlock>

          <RevealBlock delay={0.08} className="md:col-span-5">
            <motion.div
              whileHover={{ y: -4 }}
              transition={SPRING_SNAPPY}
              className="h-full rounded-[2rem] bg-[#DCFCE7] border border-[#0B0B0F]/8 p-7 sm:p-9 flex flex-col justify-between overflow-hidden"
            >
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-white text-[#0B0B0F] text-xs font-bold mb-3">
                  02 · Persistent Memory
                </span>
                <h3 className="font-display font-extrabold text-2xl sm:text-3xl tracking-[-0.03em] text-[#0B0B0F]">
                  Remembers goals across sessions.
                </h3>
                <p className="mt-2.5 text-[#224A34] text-[15px]">
                  Trace retains your workspace preferences, previous tool runs, and
                  project context automatically.
                </p>
              </div>

              <div className="mt-7 space-y-2.5">
                {[
                  { name: 'workspace-context.graph', meta: '12 active nodes' },
                  { name: 'user-preferences.json', meta: 'EN + VI bilingual' },
                  { name: 'recent-tool-runs.log', meta: 'Synced 4s ago' },
                ].map((item) => (
                  <motion.div
                    key={item.name}
                    whileHover={{ scale: 1.02, x: 4 }}
                    transition={SPRING_SNAPPY}
                    className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-[#0B0B0F]/8 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Cpu className="w-4 h-4 text-[#14A45B] shrink-0" />
                      <span className="text-xs font-mono font-medium text-[#0B0B0F] truncate">
                        {item.name}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F6B3B] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {item.meta}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </RevealBlock>

          <RevealBlock delay={0.05} className="md:col-span-4">
            <motion.div
              whileHover={{ y: -4 }}
              transition={SPRING_SNAPPY}
              className="h-full rounded-[2rem] bg-[#FFF3C4] border border-[#0B0B0F]/8 p-7 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-white text-[#0B0B0F] text-xs font-bold mb-3">
                  03 · Reasoning Loop
                </span>
                <h3 className="font-display font-extrabold text-2xl tracking-[-0.03em] text-[#0B0B0F]">
                  Inspect every step.
                </h3>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {REASONING_SAMPLES.map((step, idx) => (
                    <button
                      key={step.id}
                      onClick={() => setStepIdx(idx)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        stepIdx === idx
                          ? 'bg-[#0B0B0F] text-white'
                          : 'bg-white/80 text-[#0B0B0F] hover:bg-white'
                      }`}
                    >
                      {step.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-white p-4 border border-[#0B0B0F]/8 min-h-[104px] flex items-center">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={activeStep.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="text-xs font-mono text-[#0B0B0F] leading-relaxed"
                  >
                    {activeStep.text}
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.div>
          </RevealBlock>

          <RevealBlock delay={0.1} className="md:col-span-4">
            <motion.div
              whileHover={{ y: -4 }}
              transition={SPRING_SNAPPY}
              className="h-full rounded-[2rem] bg-[#DFF1FF] border border-[#0B0B0F]/8 p-7 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-white text-[#0B0B0F] text-xs font-bold mb-3">
                  04 · Tool Calling
                </span>
                <h3 className="font-display font-extrabold text-2xl tracking-[-0.03em] text-[#0B0B0F]">
                  Built-in agent tools.
                </h3>
                <p className="mt-2 text-sm text-[#1E446B]">
                  Toggle tools per conversation so the agent searches, runs code, and
                  dispatches tasks safely.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {AGENT_TOOLS_PILLS.map((tool, idx) => (
                  <motion.div
                    key={tool.name}
                    whileHover={{ scale: 1.06, y: -2 }}
                    transition={{ ...SPRING_SNAPPY, delay: idx * 0.01 }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#0B0B0F]/8 text-xs font-semibold shadow-xs ${tool.color}`}
                  >
                    {idx % 2 === 0 ? (
                      <Search className="w-3 h-3 opacity-75" />
                    ) : (
                      <Terminal className="w-3 h-3 opacity-75" />
                    )}
                    <span>{tool.name}</span>
                    <span className="opacity-60 font-mono text-[10px]">
                      {tool.latency}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </RevealBlock>

          <RevealBlock delay={0.15} className="md:col-span-4">
            <motion.div
              whileHover={{ y: -4 }}
              transition={SPRING_SNAPPY}
              className="h-full rounded-[2rem] bg-[#FFE3DA] border border-[#0B0B0F]/8 p-7 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-white text-[#0B0B0F] text-xs font-bold mb-3">
                  05 · Auth &amp; Security
                </span>
                <h3 className="font-display font-extrabold text-2xl tracking-[-0.03em] text-[#0B0B0F]">
                  Protected agent sessions.
                </h3>
                <p className="mt-2 text-sm text-[#6B2B1E]">
                  Route-level authentication isolates every user&apos;s chat threads,
                  preferences, and tool permissions.
                </p>
              </div>

              <div className="mt-6 rounded-2xl bg-white p-4 border border-[#0B0B0F]/8 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B0B0F]">
                    <Lock className="w-3.5 h-3.5 text-[#F05438]" />
                    /chat &amp; /settings
                  </span>
                  <button
                    onClick={() => setGuardEnabled((prev) => !prev)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                      guardEnabled
                        ? 'bg-[#0B0B0F] text-white'
                        : 'bg-[#FFE3DA] text-[#A72C16]'
                    }`}
                  >
                    {guardEnabled ? 'Protected ✓' : 'Public Preview'}
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#5C5C6E]">
                  <ShieldCheck className="w-4 h-4 text-[#14A45B] shrink-0" />
                  <span>
                    {guardEnabled
                      ? 'AuthContext + ProtectedRoute active on workspace routes.'
                      : 'Click toggle to verify route protection policy.'}
                  </span>
                </div>
              </div>
            </motion.div>
          </RevealBlock>
        </div>
      </div>
    </section>
  )
}

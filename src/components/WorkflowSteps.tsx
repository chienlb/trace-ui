import React from 'react'
import { motion } from 'framer-motion'
import { Cpu, KeyRound, Rocket } from 'lucide-react'
import { RevealBlock, SPRING_SNAPPY } from './MotionPrimitives'

const STEPS = [
  {
    num: '01',
    icon: KeyRound,
    title: 'Sign in to your workspace',
    desc: 'Authenticate at /login or /register to unlock your personal AI Agent threads, memory graph, and role settings.',
    chip: 'Protected Routes',
    bg: 'bg-[#EFE8FF]',
    accent: 'text-[#7348FF]',
  },
  {
    num: '02',
    icon: Cpu,
    title: 'Pick agent mode & tools',
    desc: 'Switch between Trace Core, Dev Agent, Research Agent, or Ops Agent and toggle Web Search, Sandbox, or Task Executor.',
    chip: 'Multi-step Reasoning',
    bg: 'bg-[#DCFCE7]',
    accent: 'text-[#14A45B]',
  },
  {
    num: '03',
    icon: Rocket,
    title: 'Execute & inspect traces',
    desc: 'Send goals in English or Vietnamese, watch live tool traces execute step by step, and verify grounded results.',
    chip: 'Transparent Traces',
    bg: 'bg-[#FFF3C4]',
    accent: 'text-[#D97706]',
  },
]

export const WorkflowSteps: React.FC = () => {
  return (
    <section id="workflow" className="py-24 sm:py-28 px-4 sm:px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#F7F7FA] border border-[#0B0B0F]/8 text-xs font-bold uppercase tracking-wider text-[#5C5C6E] mb-4">
              How Trace Agent Works
            </span>
            <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-[-0.04em] leading-[1.03] text-[#0B0B0F]">
              Three beats from prompt to verified execution.
            </h2>
          </div>
          <p className="text-[#5C5C6E] max-w-sm text-[15px]">
            Built with clean React Router guards, spring motion physics, and
            inspectable reasoning traces.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step, idx) => {
            const Icon = step.icon
            return (
              <RevealBlock key={step.num} delay={idx * 0.08}>
                <motion.div
                  whileHover={{ y: -5 }}
                  transition={SPRING_SNAPPY}
                  className="h-full rounded-[2rem] bg-[#FAFAFC] border border-[#0B0B0F]/8 p-7 sm:p-8 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-8">
                      <span className="font-display font-extrabold text-3xl tracking-tight text-[#0B0B0F]/20">
                        {step.num}
                      </span>
                      <div
                        className={`w-12 h-12 rounded-2xl ${step.bg} ${step.accent} flex items-center justify-center`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>

                    <h3 className="font-display font-extrabold text-2xl tracking-[-0.03em] text-[#0B0B0F]">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-[15px] text-[#5C5C6E] leading-relaxed">
                      {step.desc}
                    </p>
                  </div>

                  <div className="mt-8 pt-4 border-t border-[#0B0B0F]/6">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-[#0B0B0F]/8 text-xs font-semibold text-[#0B0B0F]">
                      {step.chip}
                    </span>
                  </div>
                </motion.div>
              </RevealBlock>
            )
          })}
        </div>
      </div>
    </section>
  )
}

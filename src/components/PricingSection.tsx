import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Check, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { PillButton, RevealBlock, SPRING_SNAPPY } from './MotionPrimitives'

const PLANS = [
  {
    name: 'Starter',
    monthly: 0,
    yearly: 0,
    desc: 'For individuals exploring Trace Core & Dev Agent.',
    highlight: false,
    features: [
      '200 autonomous agent runs / mo',
      'Trace Core & Research modes',
      'Web Search + Memory Graph tools',
      'Bilingual EN + VI support',
    ],
    cta: 'Start free',
  },
  {
    name: 'Pro Agent',
    monthly: 29,
    yearly: 22,
    desc: 'Full multi-step tool execution, sandbox verification, and saved workspace threads.',
    highlight: true,
    badge: 'Most Popular',
    features: [
      'Unlimited agent runs & threads',
      'All 4 specialized agent modes',
      'Code Sandbox & Action Executor',
      'Full step-by-step reasoning traces',
      'Priority low-latency streaming',
    ],
    cta: 'Launch Pro Agent',
  },
  {
    name: 'Team Scale',
    monthly: 99,
    yearly: 79,
    desc: 'Shared team memory, RBAC route guards, and audit logs.',
    highlight: false,
    features: [
      'Shared team workspace memory',
      'Role-based access & SSO',
      'Custom API & webhook tools',
      'Dedicated SLA & audit export',
    ],
    cta: 'Create Team Account',
  },
]

export const PricingSection: React.FC = () => {
  const [yearly, setYearly] = useState(true)
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  return (
    <section id="pricing" className="py-24 sm:py-28 px-4 sm:px-6 bg-[#FAFAFC]">
      <div className="max-w-6xl mx-auto">
        <RevealBlock className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#EFE8FF] text-[#6039E6] text-xs font-bold uppercase tracking-wider mb-4">
            Simple Pricing
          </span>
          <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-[-0.04em] text-[#0B0B0F]">
            Start free. Unlock full agent autonomy.
          </h2>

          <div className="mt-7 inline-flex items-center p-1.5 rounded-full bg-white border border-[#0B0B0F]/10 shadow-xs">
            <button
              onClick={() => setYearly(false)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                !yearly ? 'bg-[#0B0B0F] text-white' : 'text-[#5C5C6E] hover:text-[#0B0B0F]'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
                yearly ? 'bg-[#0B0B0F] text-white' : 'text-[#5C5C6E] hover:text-[#0B0B0F]'
              }`}
            >
              Yearly
              <span className="px-2 py-0.5 rounded-full bg-[#C9B8FF] text-[#0B0B0F] text-[10px] font-bold">
                -25%
              </span>
            </button>
          </div>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {PLANS.map((plan, idx) => (
            <RevealBlock key={plan.name} delay={idx * 0.08}>
              <motion.div
                whileHover={{ y: -5 }}
                transition={SPRING_SNAPPY}
                className={`h-full rounded-[2rem] p-8 flex flex-col justify-between border ${
                  plan.highlight
                    ? 'bg-[#EFE8FF] border-[#0B0B0F] shadow-[0_24px_60px_-20px_rgba(115,72,255,0.28)]'
                    : 'bg-white border-[#0B0B0F]/10'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-extrabold text-2xl tracking-tight text-[#0B0B0F]">
                      {plan.name}
                    </h3>
                    {plan.badge && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0B0B0F] text-white text-xs font-bold">
                        <Sparkles className="w-3 h-3 text-[#C9B8FF]" />
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1.5 my-5">
                    <span className="font-display font-extrabold text-5xl tracking-[-0.04em] text-[#0B0B0F]">
                      ${yearly ? plan.yearly : plan.monthly}
                    </span>
                    <span className="text-sm text-[#5C5C6E] font-medium">/ month</span>
                  </div>

                  <p className="text-sm text-[#5C5C6E] leading-relaxed mb-6">
                    {plan.desc}
                  </p>

                  <ul className="space-y-3">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-[#0B0B0F]">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            plan.highlight
                              ? 'bg-[#0B0B0F] text-[#C9B8FF]'
                              : 'bg-[#EFE8FF] text-[#6039E6]'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <PillButton
                    variant={plan.highlight ? 'primary' : 'outline'}
                    className="w-full"
                    onClick={() => navigate(isAuthenticated ? '/chat' : '/register')}
                  >
                    {plan.cta}
                  </PillButton>
                </div>
              </motion.div>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  )
}

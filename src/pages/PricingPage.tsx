import React from 'react'
import { PricingSection } from '../components/PricingSection'
import { RevealBlock } from '../components/MotionPrimitives'

const FAQS = [
  {
    q: 'Can I switch Agent Modes inside the same chat?',
    a: 'Yes — inside /chat you can switch between Trace Core, Dev Agent, Research Agent, and Ops Agent anytime without losing thread memory.',
    bg: 'bg-[#EFE8FF]',
  },
  {
    q: 'How are /chat and /settings protected?',
    a: 'Both routes sit behind ProtectedRoute and AuthContext. Unauthenticated visitors are redirected cleanly to /login and returned after sign-in.',
    bg: 'bg-[#DCFCE7]',
  },
  {
    q: 'Does Trace Agent support Vietnamese & English?',
    a: 'Yes! Trace automatically detects Vietnamese or English prompts and streams reasoning traces and replies in your language.',
    bg: 'bg-[#FFF3C4]',
  },
]

export const PricingPage: React.FC = () => {
  return (
    <div className="pt-24 sm:pt-28">
      <PricingSection />

      {/* Editorial FAQ Strip */}
      <section className="py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <RevealBlock className="mb-10">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-[-0.04em] text-[#0B0B0F]">
              Frequently asked questions
            </h2>
          </RevealBlock>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FAQS.map((item, idx) => (
              <RevealBlock key={item.q} delay={idx * 0.06}>
                <div
                  className={`h-full rounded-[2rem] ${item.bg} border border-[#0B0B0F]/8 p-7`}
                >
                  <h3 className="font-display font-bold text-lg text-[#0B0B0F] leading-snug">
                    {item.q}
                  </h3>
                  <p className="mt-3 text-sm text-[#3F3F4E] leading-relaxed">
                    {item.a}
                  </p>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

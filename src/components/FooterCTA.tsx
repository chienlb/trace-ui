import React from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { TraceBrandMark } from './AgentMark'
import { PillButton, RevealBlock } from './MotionPrimitives'

interface FooterCTAProps {
  onOpenChat: () => void
}

export const FooterCTA: React.FC<FooterCTAProps> = ({ onOpenChat }) => {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  return (
    <footer className="bg-white pt-16 pb-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <RevealBlock>
          <div className="relative rounded-[2.5rem] bg-[#EFE8FF] border border-[#0B0B0F]/8 px-6 sm:px-14 py-16 sm:py-24 text-center overflow-hidden">
            <motion.div
              animate={{ y: [0, -10, 0], rotate: [0, 8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex w-14 h-14 rounded-2xl bg-[#FFF3C4] border border-[#0B0B0F]/10 items-center justify-center absolute top-10 left-12 shadow-xs"
            >
              <Sparkles className="w-6 h-6 text-[#D97706]" />
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0], rotate: [0, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex px-4 py-2 rounded-full bg-[#DCFCE7] border border-[#0B0B0F]/10 text-xs font-bold text-[#0F6B3B] absolute bottom-10 right-12 shadow-xs"
            >
              Auth + Multi-Step Agent
            </motion.div>

            <h2 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-[-0.045em] leading-[0.98] text-[#0B0B0F] max-w-3xl mx-auto">
              Ready to chat with an AI agent that delivers?
            </h2>
            <p className="mt-5 text-base sm:text-lg text-[#4A445C] max-w-xl mx-auto">
              Sign in to your Trace workspace, switch between specialized agent modes,
              and watch live reasoning traces in real time.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <PillButton
                size="lg"
                onClick={() => navigate(isAuthenticated ? '/chat' : '/register')}
              >
                {isAuthenticated ? 'Enter Agent Workspace' : 'Create Free Account'}
                <ArrowRight className="w-4 h-4" />
              </PillButton>
              <PillButton variant="outline" size="lg" onClick={onOpenChat}>
                Try Quick Agent
              </PillButton>
            </div>
          </div>
        </RevealBlock>

        <div className="mt-12 pt-8 border-t border-[#0B0B0F]/8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#5C5C6E]">
          <div className="flex items-center gap-2.5">
            <TraceBrandMark size={28} />
            <span className="font-display font-bold text-[#0B0B0F]">trace</span>
            <span>· Autonomous AI Agent Chatbot</span>
          </div>

          <div className="flex items-center gap-6">
            <Link to="/capabilities" className="hover:text-[#0B0B0F] transition-colors">
              Capabilities
            </Link>
            <Link to="/pricing" className="hover:text-[#0B0B0F] transition-colors">
              Pricing
            </Link>
            <Link to="/chat" className="hover:text-[#0B0B0F] transition-colors">
              Agent Chat
            </Link>
            <Link to="/login" className="hover:text-[#0B0B0F] transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

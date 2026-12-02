import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { ShowcaseGrid } from '../components/ShowcaseGrid'
import { WorkflowSteps } from '../components/WorkflowSteps'
import { KineticHeadline, PillButton } from '../components/MotionPrimitives'
import { useAuth } from '../context/AuthContext'

export const CapabilitiesPage: React.FC = () => {
  const { isAuthenticated } = useAuth()

  return (
    <div className="pt-32 sm:pt-36">
      {/* Dedicated Capabilities Header */}
      <section className="px-4 sm:px-6 pb-4 text-center max-w-4xl mx-auto">
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EFE8FF] text-[#6039E6] text-xs font-bold uppercase tracking-wider mb-5">
          <Sparkles className="w-3.5 h-3.5" />
          Agent Capabilities
        </span>
        <KineticHeadline
          lines={['Built for reasoning,', 'memory & action.']}
          highlightWord="action"
          className="font-display font-extrabold text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.98] tracking-[-0.045em] text-[#0B0B0F]"
        />
        <p className="mt-5 text-lg text-[#5C5C6E] max-w-2xl mx-auto leading-relaxed">
          Explore how Trace orchestrates specialized agent modes, persistent workspace
          memory, live sandbox verification, and route-level security.
        </p>
        <div className="mt-7 flex justify-center gap-3">
          <Link to={isAuthenticated ? '/chat' : '/register'}>
            <PillButton>
              Open Agent Workspace
              <ArrowRight className="w-4 h-4" />
            </PillButton>
          </Link>
        </div>
      </section>

      <ShowcaseGrid />
      <WorkflowSteps />
    </div>
  )
}

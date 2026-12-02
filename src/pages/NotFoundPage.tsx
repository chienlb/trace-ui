import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { PillButton } from '../components/MotionPrimitives'

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white text-[#0B0B0F] flex flex-col items-center justify-center px-6 text-center">
      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EFE8FF] text-[#6039E6] text-xs font-bold mb-5">
        <Sparkles className="w-3.5 h-3.5" />
        404 · Route Not Found
      </span>
      <h1 className="font-display font-extrabold text-5xl sm:text-7xl tracking-[-0.045em]">
        Lost in trace space.
      </h1>
      <p className="mt-4 text-[#5C5C6E] max-w-md">
        The route you requested doesn&apos;t exist. Jump back to the homepage or
        open your AI Agent workspace.
      </p>
      <div className="mt-8 flex flex-wrap gap-3 justify-center">
        <Link to="/">
          <PillButton variant="outline">
            <ArrowLeft className="w-4 h-4" />
            Back Home
          </PillButton>
        </Link>
        <Link to="/chat">
          <PillButton>Open Agent Workspace</PillButton>
        </Link>
      </div>
    </div>
  )
}

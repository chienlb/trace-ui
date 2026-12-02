import React from 'react'
import { HeroSection } from '../components/HeroSection'
import { LogoMarquee } from '../components/LogoMarquee'
import { AgentSandboxSection } from '../components/AgentSandboxSection'

export const HomePage: React.FC = () => {
  const scrollToDemo = () => {
    const el = document.getElementById('agent-demo')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <>
      <HeroSection onTryDemo={scrollToDemo} />
      <LogoMarquee />
      <AgentSandboxSection />
    </>
  )
}

import React, { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Navbar } from './Navbar'
import { FooterCTA } from './FooterCTA'
import { FloatingChatbot } from './FloatingChatbot'

export const PublicLayout: React.FC = () => {
  const [chatOpen, setChatOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])

  const handleToggleChat = (next?: boolean) => {
    setChatOpen((prev) => (typeof next === 'boolean' ? next : !prev))
  }

  return (
    <div className="min-h-screen bg-white text-[#0B0B0F] flex flex-col">
      <Navbar onOpenChat={() => handleToggleChat(true)} />
      <main className="flex-1">
        <Outlet />
      </main>
      <FooterCTA onOpenChat={() => handleToggleChat(true)} />
      <FloatingChatbot open={chatOpen} onToggle={handleToggleChat} />
    </div>
  )
}

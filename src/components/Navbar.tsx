import React, { useState } from 'react'
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from 'framer-motion'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ArrowUpRight, Lock, LogOut, Menu, Settings, Sparkles, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { TraceBrandMark } from './AgentMark'
import { PillButton, SPRING_SNAPPY } from './MotionPrimitives'

interface NavbarProps {
  onOpenChat?: () => void
}

const ROUTE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Capabilities', to: '/capabilities' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Agent Chat', to: '/chat', protected: true },
]

export const Navbar: React.FC<NavbarProps> = ({ onOpenChat }) => {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 24)
  })

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-6 pt-4 pointer-events-none">
      <motion.div
        animate={{
          maxWidth: scrolled ? '1060px' : '1220px',
          boxShadow: scrolled
            ? '0 12px 36px -12px rgba(11, 11, 15, 0.12)'
            : '0 0 0 0 rgba(0, 0, 0, 0)',
        }}
        transition={SPRING_SNAPPY}
        className={`mx-auto pointer-events-auto rounded-full border transition-colors duration-300 ${
          scrolled
            ? 'bg-white/92 backdrop-blur-xl border-[#0B0B0F]/10 px-4 py-2'
            : 'bg-white/80 backdrop-blur-md border-[#0B0B0F]/6 px-4 sm:px-5 py-2.5'
        } flex items-center justify-between gap-3`}
      >
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
          <TraceBrandMark size={34} />
          <span className="font-display font-extrabold text-xl tracking-[-0.04em] text-[#0B0B0F]">
            trace
          </span>
          <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EFE8FF] text-[#6039E6] whitespace-nowrap">
            AI Agent
          </span>
        </Link>

        {/* Desktop Route NavLinks */}
        <nav className="hidden md:flex items-center gap-1 shrink-0">
          {ROUTE_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[#EFE8FF] text-[#0B0B0F] font-semibold'
                    : 'text-[#5C5C6E] hover:text-[#0B0B0F] hover:bg-[#F7F7FA]'
                }`
              }
            >
              {item.protected && !isAuthenticated && (
                <Lock className="w-3 h-3 text-[#7348FF]" />
              )}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenChat && (
            <button
              type="button"
              onClick={onOpenChat}
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-[#0B0B0F] hover:bg-[#EFE8FF]/80 whitespace-nowrap transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#7348FF]" />
              Quick Ask
            </button>
          )}

          {isAuthenticated && user ? (
            <>
              <Link
                to="/settings"
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F7F7FA] hover:bg-[#EFE8FF] text-xs font-semibold text-[#0B0B0F] whitespace-nowrap transition-colors"
              >
                <span className="w-6 h-6 rounded-full bg-[#0B0B0F] text-[#C9B8FF] flex items-center justify-center text-[11px] font-bold shrink-0">
                  {user.name[0]?.toUpperCase()}
                </span>
                <span>{user.name.split(' ')[0]}</span>
                <Settings className="w-3.5 h-3.5 text-[#5C5C6E]" />
              </Link>

              <PillButton
                size="sm"
                onClick={() => navigate('/chat')}
                className="hidden sm:inline-flex"
              >
                Workspace
                <ArrowUpRight className="w-4 h-4" />
              </PillButton>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full text-sm font-semibold text-[#0B0B0F] hover:bg-[#F7F7FA] whitespace-nowrap transition-colors"
              >
                Sign in
              </Link>
              <PillButton
                size="sm"
                onClick={() => navigate('/register')}
                className="hidden sm:inline-flex"
              >
                Get Started
                <ArrowUpRight className="w-4 h-4" />
              </PillButton>
            </>
          )}

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-9 h-9 rounded-full border border-[#0B0B0F]/10 flex items-center justify-center text-[#0B0B0F] bg-white cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </motion.div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={SPRING_SNAPPY}
            className="md:hidden pointer-events-auto mt-2 mx-auto max-w-md rounded-3xl bg-white border border-[#0B0B0F]/10 shadow-xl p-4 flex flex-col gap-1"
          >
            {ROUTE_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-2xl text-base font-medium flex items-center justify-between ${
                    isActive
                      ? 'bg-[#EFE8FF] text-[#0B0B0F] font-semibold'
                      : 'text-[#0B0B0F] hover:bg-[#F7F7FA]'
                  }`
                }
              >
                <span>{item.label}</span>
                {item.protected && !isAuthenticated && (
                  <Lock className="w-3.5 h-3.5 text-[#7348FF]" />
                )}
              </NavLink>
            ))}

            <div className="pt-2 mt-2 border-t border-[#0B0B0F]/8 flex gap-2">
              {isAuthenticated ? (
                <>
                  <PillButton
                    variant="lavender"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setMobileOpen(false)
                      navigate('/settings')
                    }}
                  >
                    Settings
                  </PillButton>
                  <PillButton
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      logout()
                      setMobileOpen(false)
                    }}
                  >
                    <LogOut className="w-4 h-4" />
                  </PillButton>
                </>
              ) : (
                <>
                  <PillButton
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setMobileOpen(false)
                      navigate('/login')
                    }}
                  >
                    Sign in
                  </PillButton>
                  <PillButton
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setMobileOpen(false)
                      navigate('/register')
                    }}
                  >
                    Get Started
                  </PillButton>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

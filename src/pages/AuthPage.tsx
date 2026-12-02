import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Github, Lock, Sparkles, UserCheck } from 'lucide-react'
import { API_BASE_URL } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { TraceBrandMark } from '../components/AgentMark'
import { EASE_EDITORIAL, PillButton, SPRING_SNAPPY } from '../components/MotionPrimitives'

interface AuthPageProps {
  mode: 'login' | 'register'
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const isRegister = mode === 'register'
  const { login, register, loginDemo } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const fromPath =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname || '/chat'

  const [name, setName] = useState('')
  const [role, setRole] = useState('Product Engineer')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters (per Trace API policy).')
      return
    }
    if (isRegister && !name.trim()) {
      setError('Please enter your name.')
      return
    }

    setSubmitting(true)
    const res = isRegister
      ? await register(name, email, password, role)
      : await login(email, password)
    setSubmitting(false)

    if (!res.ok) {
      setError(res.error ?? 'Authentication failed.')
      return
    }

    navigate(fromPath, { replace: true })
  }

  const handleDemo = () => {
    loginDemo()
    navigate(fromPath, { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#0B0B0F] flex flex-col justify-between px-4 sm:px-6 py-8 relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[680px] h-[360px] rounded-full bg-[#EFE8FF]/80 blur-[96px]"
      />

      <div className="max-w-6xl w-full mx-auto flex items-center justify-between relative z-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#0B0B0F]/10 text-sm font-semibold text-[#0B0B0F] hover:bg-[#F7F7FA] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Trace
        </Link>

        <div className="flex items-center gap-2">
          <TraceBrandMark size={30} />
          <span className="font-display font-extrabold text-lg tracking-tight">
            trace
          </span>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
        className="max-w-md w-full mx-auto my-8 relative z-10"
      >
        <div className="rounded-[2rem] bg-white border border-[#0B0B0F]/10 p-7 sm:p-9 shadow-[0_28px_80px_-24px_rgba(11,11,15,0.14)]">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFE8FF] text-[#6039E6] text-xs font-bold mb-4">
            <Lock className="w-3 h-3" />
            {isRegister ? 'POST /auth/register' : 'POST /auth/login'}
          </span>

          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-[-0.04em] text-[#0B0B0F]">
            {isRegister ? 'Create your account.' : 'Welcome back.'}
          </h1>
          <p className="mt-2 text-sm text-[#5C5C6E]">
            {isRegister
              ? 'Register with Trace API to access workspaces, RAG knowledge, and AI Agents.'
              : 'Sign in with your Trace API credentials or OAuth provider.'}
          </p>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_SNAPPY}
              className="mt-5 p-3.5 rounded-2xl bg-[#FFE3DA] border border-[#F05438]/25 text-xs font-semibold text-[#A72C16]"
            >
              {error}
            </motion.div>
          )}

          {/* OAuth Buttons */}
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            <a
              href={`${API_BASE_URL}/auth/github`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#F7F7FA] hover:bg-[#EFE8FF] border border-[#0B0B0F]/10 text-xs font-semibold text-[#0B0B0F] transition-colors"
            >
              <Github className="w-4 h-4" />
              GitHub
            </a>
            <a
              href={`${API_BASE_URL}/auth/google`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#F7F7FA] hover:bg-[#EFE8FF] border border-[#0B0B0F]/10 text-xs font-semibold text-[#0B0B0F] transition-colors"
            >
              <span className="font-display font-extrabold text-sm">G</span>
              Google
            </a>
          </div>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#0B0B0F]/8" />
            <span className="text-[11px] font-mono uppercase text-[#5C5C6E]">
              or email
            </span>
            <div className="h-px flex-1 bg-[#0B0B0F]/8" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-bold uppercase tracking-wider text-[#5C5C6E] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Minh Tran"
                    className="w-full px-4 py-3 rounded-2xl bg-[#F7F7FA] border border-[#0B0B0F]/10 text-sm focus:outline-none focus:border-[#7348FF] focus:bg-white transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor="auth-role"
                    className="block text-xs font-bold uppercase tracking-wider text-[#5C5C6E] mb-1.5"
                  >
                    Role
                  </label>
                  <input
                    id="auth-role"
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Developer"
                    className="w-full px-4 py-3 rounded-2xl bg-[#F7F7FA] border border-[#0B0B0F]/10 text-sm focus:outline-none focus:border-[#7348FF] focus:bg-white transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-bold uppercase tracking-wider text-[#5C5C6E] mb-1.5"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full px-4 py-3 rounded-2xl bg-[#F7F7FA] border border-[#0B0B0F]/10 text-sm focus:outline-none focus:border-[#7348FF] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-bold uppercase tracking-wider text-[#5C5C6E] mb-1.5"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 characters"
                className="w-full px-4 py-3 rounded-2xl bg-[#F7F7FA] border border-[#0B0B0F]/10 text-sm focus:outline-none focus:border-[#7348FF] focus:bg-white transition-colors"
              />
            </div>

            <PillButton
              type="submit"
              disabled={submitting}
              className="w-full mt-2"
            >
              {submitting
                ? 'Authenticating...'
                : isRegister
                  ? 'Register & Open Workspace'
                  : 'Sign in to Workspace'}
              <ArrowRight className="w-4 h-4" />
            </PillButton>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#0B0B0F]/8" />
            <span className="text-[11px] font-mono uppercase text-[#5C5C6E]">
              offline preview
            </span>
            <div className="h-px flex-1 bg-[#0B0B0F]/8" />
          </div>

          <PillButton
            type="button"
            variant="lavender"
            onClick={handleDemo}
            className="w-full"
          >
            <UserCheck className="w-4 h-4 text-[#6039E6]" />
            Demo Preview (No Backend Required)
          </PillButton>

          <p className="mt-6 text-center text-xs text-[#5C5C6E]">
            {isRegister ? (
              <>
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-bold text-[#0B0B0F] hover:text-[#7348FF]"
                >
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New to Trace?{' '}
                <Link
                  to="/register"
                  className="font-bold text-[#0B0B0F] hover:text-[#7348FF]"
                >
                  Create an account
                </Link>
              </>
            )}
          </p>
        </div>
      </motion.div>

      <div className="text-center text-xs text-[#5C5C6E] relative z-10 flex items-center justify-center gap-1.5 font-mono">
        <Sparkles className="w-3.5 h-3.5 text-[#7348FF]" />
        API Base: {API_BASE_URL}
      </div>
    </div>
  )
}

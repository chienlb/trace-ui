import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, LogOut, ShieldCheck, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { EASE_EDITORIAL, PillButton } from '../components/MotionPrimitives'

export const WorkspaceSettingsPage: React.FC = () => {
  const { user, updateUser, logout } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState(user?.name ?? '')
  const [role, setRole] = useState(user?.role ?? '')
  const [saved, setSaved] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    updateUser({ name: name.trim(), role: role.trim() || 'Builder' })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1800)
  }

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#0B0B0F] px-4 sm:px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/chat"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#0B0B0F]/10 text-sm font-semibold hover:bg-[#F7F7FA] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Agent Chat
          </Link>

          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/')
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#0B0B0F]/10 text-xs font-semibold text-[#5C5C6E] hover:text-[#0B0B0F] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
          className="rounded-[2rem] bg-white border border-[#0B0B0F]/10 p-7 sm:p-10 shadow-sm space-y-8"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFE8FF] text-[#6039E6] text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Workspace &amp; Auth Profile
            </span>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-[-0.04em]">
              Account Settings
            </h1>
            <p className="mt-2 text-sm text-[#5C5C6E]">
              Manage your authenticated Trace Agent identity and workspace role.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label
                htmlFor="settings-email"
                className="block text-xs font-bold uppercase tracking-wider text-[#5C5C6E] mb-1.5"
              >
                Email
              </label>
              <input
                id="settings-email"
                type="text"
                disabled
                value={user?.email ?? ''}
                className="w-full px-4 py-3 rounded-2xl bg-[#F7F7FA] border border-[#0B0B0F]/8 text-sm text-[#5C5C6E] cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="settings-name"
                  className="block text-xs font-bold uppercase tracking-wider text-[#5C5C6E] mb-1.5"
                >
                  Display Name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#F7F7FA] border border-[#0B0B0F]/10 text-sm font-medium focus:outline-none focus:border-[#7348FF] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="settings-role"
                  className="block text-xs font-bold uppercase tracking-wider text-[#5C5C6E] mb-1.5"
                >
                  Workspace Role
                </label>
                <input
                  id="settings-role"
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#F7F7FA] border border-[#0B0B0F]/10 text-sm font-medium focus:outline-none focus:border-[#7348FF] focus:bg-white"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <PillButton type="submit">
                {saved ? (
                  <>
                    <Check className="w-4 h-4 text-[#4ADE80]" />
                    Saved
                  </>
                ) : (
                  'Save Changes'
                )}
              </PillButton>
            </div>
          </form>

          <div className="p-4 rounded-2xl bg-[#DCFCE7]/60 border border-[#14A45B]/20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#14A45B]" />
              <div>
                <p className="text-sm font-bold text-[#0B0B0F]">
                  Active Plan: {user?.plan}
                </p>
                <p className="text-xs text-[#224A34]">
                  Protected routes `/chat` and `/settings` are authenticated.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

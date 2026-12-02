import React, { createContext, useContext, useEffect, useState } from 'react'
import { authApi } from '../api/traceApi'
import {
  getStoredTokens,
  setStoredTokens,
  TraceApiError,
} from '../api/client'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: string
  plan: 'Starter' | 'Pro Agent'
  isDemo?: boolean
}

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  isDemo: boolean
  login: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>
  register: (
    name: string,
    email: string,
    password: string,
    role: string
  ) => Promise<{ ok: boolean; error?: string }>
  loginDemo: () => void
  logout: () => Promise<void>
  updateUser: (updates: Partial<Pick<AuthUser, 'name' | 'role'>>) => void
}

const USER_PROFILE_KEY = 'trace_user_profile_v2'

const DEMO_USER: AuthUser = {
  id: 'usr_demo_01',
  name: 'Alex Nguyen',
  email: 'demo@trace.ai',
  role: 'Product Engineer',
  plan: 'Pro Agent',
  isDemo: true,
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readSavedProfile(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_PROFILE_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

function saveProfile(user: AuthUser | null): void {
  if (user) {
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(user))
  } else {
    localStorage.removeItem(USER_PROFILE_KEY)
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const bootstrap = async () => {
      try {
        // 1. Check OAuth redirect tokens in URL fragment (#accessToken=...&refreshToken=...)
        const hash = window.location.hash.replace(/^#/, '')
        if (hash) {
          const params = new URLSearchParams(hash)
          const hashAccess =
            params.get('accessToken') ?? params.get('access_token')
          const hashRefresh =
            params.get('refreshToken') ?? params.get('refresh_token')

          if (hashAccess) {
            setStoredTokens(hashAccess, hashRefresh ?? null)
            window.history.replaceState(
              null,
              '',
              window.location.pathname + window.location.search
            )
          }
        }

        const { accessToken } = getStoredTokens()
        const cached = readSavedProfile()

        if (accessToken) {
          const me = await authApi.me()
          const hydrated: AuthUser = {
            id: me.id,
            email: me.email,
            name:
              me.name ||
              cached?.name ||
              me.email.split('@')[0] ||
              'Trace User',
            role: me.role || cached?.role || 'Member',
            plan: 'Pro Agent',
            isDemo: false,
          }
          setUser(hydrated)
          saveProfile(hydrated)
        } else if (cached?.isDemo) {
          setUser(cached)
        }
      } catch {
        // Token invalid/expired or backend unreachable -> fall back only if explicit demo
        const cached = readSavedProfile()
        if (cached?.isDemo) {
          setUser(cached)
        } else {
          setStoredTokens(null, null)
          saveProfile(null)
          setUser(null)
        }
      } finally {
        setIsLoading(false)
      }
    }

    bootstrap()
  }, [])

  const login = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const tokens = await authApi.login({
        email: email.trim().toLowerCase(),
        password,
      })
      setStoredTokens(tokens.accessToken, tokens.refreshToken)

      let meEmail = email.trim().toLowerCase()
      let meId = tokens.user?.id ?? `usr_${Date.now()}`
      let meName = tokens.user?.name ?? undefined
      let meRole = tokens.user?.role ?? undefined

      try {
        const me = await authApi.me()
        meId = me.id
        meEmail = me.email
        meName = me.name ?? meName
        meRole = me.role ?? meRole
      } catch {
        // use token payload fallback if /auth/me not needed
      }

      const nextUser: AuthUser = {
        id: meId,
        email: meEmail,
        name: meName || meEmail.split('@')[0],
        role: meRole || 'Member',
        plan: 'Pro Agent',
        isDemo: false,
      }
      setUser(nextUser)
      saveProfile(nextUser)
      return { ok: true }
    } catch (err) {
      const message =
        err instanceof TraceApiError
          ? err.message
          : 'Login failed. Please verify your credentials.'
      return { ok: false, error: message }
    }
  }

  const register = async (
    name: string,
    email: string,
    password: string,
    role: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const normalized = email.trim().toLowerCase()
      const tokens = await authApi.register({
        email: normalized,
        password,
      })
      setStoredTokens(tokens.accessToken, tokens.refreshToken)

      let meId = tokens.user?.id ?? `usr_${Date.now()}`
      try {
        const me = await authApi.me()
        meId = me.id
      } catch {
        // ignore
      }

      const nextUser: AuthUser = {
        id: meId,
        email: normalized,
        name: name.trim() || normalized.split('@')[0],
        role: role.trim() || 'Builder',
        plan: 'Pro Agent',
        isDemo: false,
      }
      setUser(nextUser)
      saveProfile(nextUser)
      return { ok: true }
    } catch (err) {
      const message =
        err instanceof TraceApiError
          ? err.message
          : 'Registration failed. Please check your details.'
      return { ok: false, error: message }
    }
  }

  const loginDemo = () => {
    setStoredTokens(null, null)
    setUser(DEMO_USER)
    saveProfile(DEMO_USER)
  }

  const logout = async () => {
    const { refreshToken } = getStoredTokens()
    if (refreshToken && !user?.isDemo) {
      try {
        await authApi.logout(refreshToken)
      } catch {
        // always clear client state even if network fails
      }
    }
    setStoredTokens(null, null)
    saveProfile(null)
    setUser(null)
  }

  const updateUser = (updates: Partial<Pick<AuthUser, 'name' | 'role'>>) => {
    if (!user) return
    const updated: AuthUser = { ...user, ...updates }
    setUser(updated)
    saveProfile(updated)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        isDemo: Boolean(user?.isDemo),
        login,
        register,
        loginDemo,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return ctx
}

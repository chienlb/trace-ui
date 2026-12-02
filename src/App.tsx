import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute, PublicOnlyRoute } from './components/RouteGuards'
import { PublicLayout } from './components/PublicLayout'
import { HomePage } from './pages/HomePage'
import { CapabilitiesPage } from './pages/CapabilitiesPage'
import { PricingPage } from './pages/PricingPage'
import { AuthPage } from './pages/AuthPage'
import { AgentChatPage } from './pages/AgentChatPage'
import { WorkspaceSettingsPage } from './pages/WorkspaceSettingsPage'
import { NotFoundPage } from './pages/NotFoundPage'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public pages with shared Navbar + Footer */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/capabilities" element={<CapabilitiesPage />} />
              <Route path="/pricing" element={<PricingPage />} />
            </Route>

            {/* Public-only auth routes */}
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/register" element={<AuthPage mode="register" />} />
            </Route>

            {/* Protected workspace routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/chat" element={<AgentChatPage />} />
              <Route path="/settings" element={<WorkspaceSettingsPage />} />
            </Route>

            {/* Fallback 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  )
}

export default App

import { useEffect, useRef } from "react"
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom"
import ChatPage from "./features/conversation/ui/pages/ChatPage.jsx"
import { useAuth } from "./features/auth/hooks/useAuth.js"
import AuthPage from "./features/auth/ui/pages/AuthPage.jsx"
import LogoutPage from "./features/auth/ui/pages/LogoutPage.jsx"
import AppLoader from "./features/auth/ui/AppLoader.jsx"
import LandingPage from "./features/landing/LandingPage.jsx"

export default function App() {
  const { status, restoreSession } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const handledInitialConversationRoute = useRef(false)

  useEffect(() => {
    restoreSession()
  }, [restoreSession])

  useEffect(() => {
    if (status !== "authenticated" || handledInitialConversationRoute.current) return

    handledInitialConversationRoute.current = true
    if (location.pathname.startsWith("/conversation/") && location.pathname !== "/conversation/new") {
      navigate("/conversation/new", { replace: true })
    }
  }, [location.pathname, navigate, status])

  if (status === "loading") {
    return <AppLoader />
  }

  return (
    <Routes>
      <Route path="/auth" element={status === "authenticated" ? <Navigate to="/conversation/" replace /> : <AuthPage />} />
      <Route path="/logout" element={status === "authenticated" ? <LogoutPage /> : <Navigate to="/" replace />} />
      <Route path="/" element={status === "authenticated" ? <Navigate to="/conversation/new" replace /> : <LandingPage />} />
      <Route path="/home" element={<LandingPage />} />
      <Route path="/conversation/new" element={status === "authenticated" ? <ChatPage /> : <Navigate to="/auth" replace />} />
      <Route path="/conversation/:conversationId" element={status === "authenticated" ? <ChatPage /> : <Navigate to="/auth" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
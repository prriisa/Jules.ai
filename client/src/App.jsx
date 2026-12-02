import { useEffect } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import ChatPage from "./features/conversation/ui/pages/ChatPage.jsx"
import { useAuth } from "./features/auth/hooks/useAuth.js"
import AuthPage from "./features/auth/ui/pages/AuthPage.jsx"
import AppLoader from "./features/auth/ui/AppLoader.jsx"

export default function App() {
  const { status, restoreSession } = useAuth()

  useEffect(() => {
    restoreSession()
  }, [restoreSession])

  if (status === "loading") {
    return <AppLoader />
  }

  return (
    <Routes>
      <Route path="/auth" element={status === "authenticated" ? <Navigate to="/" replace /> : <AuthPage />} />
      <Route path="/" element={status === "authenticated" ? <ChatPage /> : <Navigate to="/auth" replace />} />
      <Route path="/conversation/:conversationId" element={status === "authenticated" ? <ChatPage /> : <Navigate to="/auth" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
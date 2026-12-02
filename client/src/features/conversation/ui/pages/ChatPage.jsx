import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Menu } from "lucide-react"
import gsap from "gsap"
import { useNavigate, useParams } from "react-router-dom"
import { useAuth } from "../../../auth/hooks/useAuth.js"
import { useConversations } from "../../hooks/useConversations.js"
import { Flame } from "../components/BrandMark.jsx"
import ChatComposer from "../components/ChatComposer.jsx"
import ConversationSidebar from "../components/ConversationSidebar.jsx"
import MessageThread from "../components/MessageThread.jsx"

const suggestions = [
  { title: "Find a fresh perspective", prompt: "Help me look at a challenge from a new perspective." },
  { title: "Make a plan", prompt: "Help me turn a big goal into a simple, realistic plan." },
  { title: "Write something together", prompt: "Help me get started on a piece of writing." },
  { title: "Learn something new", prompt: "Explain a topic I’ve been curious about in a simple way." }
]

export default function ChatPage() {
  const navigate = useNavigate()
  const { conversationId: routeConversationId } = useParams()
  const { user, logout, error: authError } = useAuth()
  const {
    activeConversation,
    activeId,
    clearError,
    deleteConversation,
    error: conversationError,
    items,
    loading: conversationsLoading,
    sendMessage,
    selectConversation,
    startConversation,
    sending
  } = useConversations()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia("(min-width: 1024px)").matches)
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState(null)
  const [conversationToDelete, setConversationToDelete] = useState(null)
  const [deletingConversation, setDeletingConversation] = useState(false)
  const [draft, setDraft] = useState("")
  const [newConversationTransition, setNewConversationTransition] = useState(0)
  const pageRef = useRef(null)
  const bottomRef = useRef(null)
  const lastActiveIdRef = useRef(null)

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)")
    const updateViewport = (event) => setIsDesktop(event.matches)
    media.addEventListener("change", updateViewport)
    return () => media.removeEventListener("change", updateViewport)
  }, [])

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined
    const context = gsap.context(() => {
      const topbar = pageRef.current?.querySelector(".chat-topbar")
      const intro = pageRef.current?.querySelectorAll(".chat-intro")
      const cards = pageRef.current?.querySelectorAll(".suggestion-card")
      if (topbar) gsap.fromTo(topbar, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" })
      if (intro?.length) gsap.fromTo(intro, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.72, stagger: 0.1, delay: 0.08, ease: "power3.out" })
      if (cards?.length) gsap.fromTo(cards, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, delay: 0.25, ease: "power2.out" })
    }, pageRef)
    return () => context.revert()
  }, [])

  useLayoutEffect(() => {
    if (!newConversationTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined
    const context = gsap.context(() => {
      const intro = pageRef.current?.querySelectorAll(".chat-intro")
      const cards = pageRef.current?.querySelectorAll(".suggestion-card")
      if (intro?.length) {
        gsap.fromTo(
          intro,
          { autoAlpha: 0, y: 14 },
          { autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.055, ease: "power2.out" }
        )
      }
      if (cards?.length) {
        gsap.fromTo(
          cards,
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.32, stagger: 0.045, delay: 0.12, ease: "power2.out" }
        )
      }
    }, pageRef)
    return () => context.revert()
  }, [newConversationTransition])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [activeId, activeConversation?.messages.length])

  useEffect(() => {
    if (conversationsLoading) return

    if (routeConversationId === "new") {
      const pendingConversation = items.find((item) => item.id.startsWith("pending-"))
      if (pendingConversation) {
        lastActiveIdRef.current = pendingConversation.id
        if (activeId !== pendingConversation.id) selectConversation(pendingConversation.id)
        return
      }

      if (lastActiveIdRef.current?.startsWith("pending-") && activeId && !activeId.startsWith("pending-")) {
        lastActiveIdRef.current = activeId
        navigate(`/conversation/${encodeURIComponent(activeId)}`, { replace: true })
        return
      }
      lastActiveIdRef.current = startConversation()
      return
    }

    if (routeConversationId) {
      const routedConversation = items.find((item) => item.id === routeConversationId)
      if (routedConversation) {
        lastActiveIdRef.current = routedConversation.id
        if (activeId !== routedConversation.id) selectConversation(routedConversation.id)
        return
      }

      const fallback = items[0]
      navigate(
        fallback
          ? `/conversation/${encodeURIComponent(fallback.id)}`
          : "/",
        { replace: true }
      )
      return
    }

    const activeConversationFromList = items.find((item) => item.id === activeId) || items[0]
    if (activeConversationFromList) {
      lastActiveIdRef.current = activeConversationFromList.id
      navigate(
        activeConversationFromList.id.startsWith("pending-")
          ? "/conversation/new"
          : `/conversation/${encodeURIComponent(activeConversationFromList.id)}`,
        { replace: true }
      )
    }
  }, [
    activeId,
    conversationsLoading,
    items,
    navigate,
    routeConversationId,
    selectConversation,
    startConversation
  ])

  const handleNewConversation = useCallback(() => {
    clearError()
    lastActiveIdRef.current = startConversation()
    navigate("/conversation/new")
    setNewConversationTransition((transition) => transition + 1)
    setSidebarOpen(false)
  }, [clearError, navigate, startConversation])

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        handleNewConversation()
      }
      if (event.key === "Escape" && !deletingConversation) setConversationToDelete(null)
    }
    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [deletingConversation, handleNewConversation])

  const closeSidebar = useCallback(() => {
    if (isDesktop) setSidebarCollapsed(true)
    else setSidebarOpen(false)
  }, [isDesktop])

  const openSidebar = useCallback(() => {
    if (isDesktop) setSidebarCollapsed(false)
    else setSidebarOpen(true)
  }, [isDesktop])

  const handleSelectConversation = useCallback((id) => {
    selectConversation(id)
    navigate(id.startsWith("pending-") ? "/conversation/new" : `/conversation/${encodeURIComponent(id)}`)
  }, [navigate, selectConversation])

  const handleSend = useCallback(async (content) => {
    clearError()
    const saved = await sendMessage(content)
    if (saved) setDraft("")
    return saved
  }, [clearError, sendMessage])

  const handleDeleteConversation = (conversation) => {
    clearError()
    setConversationToDelete(conversation)
  }

  const confirmDeleteConversation = async () => {
    if (!conversationToDelete || deletingConversation) return
    setDeletingConversation(true)
    const deleted = await deleteConversation(conversationToDelete.id)
    setDeletingConversation(false)
    if (deleted) setConversationToDelete(null)
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    setLogoutError(null)
    try {
      await logout()
    } catch (error) {
      setLogoutError(error.message)
    } finally {
      setLoggingOut(false)
    }
  }

  const firstName = user?.name?.split(" ")[0] || "friend"

  return (
    <div className="app ember-chat" ref={pageRef}>
      <svg aria-hidden="true" height="0" style={{ position: "absolute" }} width="0">
        <defs>
          <linearGradient id="ember-chat-flame" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#9E2A47" />
            <stop offset="1" stopColor="#D47A8E" />
          </linearGradient>
        </defs>
      </svg>

      <ConversationSidebar
        activeId={activeId}
        className={`${sidebarOpen ? "open" : ""} ${sidebarCollapsed ? "hide" : ""}`}
        conversations={items}
        onClose={closeSidebar}
        onDeleteConversation={handleDeleteConversation}
        onLogout={handleLogout}
        onNewConversation={handleNewConversation}
        onOpenSidebar={openSidebar}
        onSelectConversation={handleSelectConversation}
        user={user}
      />
      <button
        aria-label="Close sidebar"
        className="scrim"
        onClick={() => setSidebarOpen(false)}
        tabIndex={sidebarOpen ? 0 : -1}
        type="button"
      />

      <main className="main">
        <header className="top chat-topbar">
          <button
            aria-label="Open sidebar"
            className={`ib openbtn ${isDesktop ? (sidebarCollapsed ? "show" : "") : (!sidebarOpen ? "show" : "")}`}
            onClick={openSidebar}
            title="Open sidebar"
            type="button"
          >
            <Menu size={20} />
          </button>
          <span className="title">{activeConversation?.title || "Ember"}</span>
        </header>

        <div className="scroll">
          {activeConversation?.messages.length ? (
            <>
              <MessageThread conversation={activeConversation} typing={sending} />
              <div className="bottom-anchor" ref={bottomRef} />
            </>
          ) : (
            <section className="hero">
              <div className="flame"><Flame size={28} /></div>
              <p className="eyebrow chat-intro">Ember AI</p>
              <h1 className="chat-intro">What’s on your mind, {firstName}?</h1>
              <p className="sub chat-intro">
                Ask anything, think out loud, or start something new. I’m here when you’re ready.
              </p>
              <div className="cards">
                {suggestions.map((suggestion) => (
                  <button
                    className="card suggestion-card"
                    key={suggestion.title}
                    onClick={() => setDraft(suggestion.prompt)}
                    type="button"
                  >
                    <b>{suggestion.title}</b>
                    <span>{suggestion.prompt}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="dock-area">
          {conversationError && <p className="chat-error" role="alert">{conversationError}</p>}
          {logoutError && <p className="chat-error" role="alert">{logoutError}</p>}
          {authError && <p className="chat-error" role="alert">{authError}</p>}
          {loggingOut && <p className="sr-only" role="status">Signing out…</p>}
          <ChatComposer draft={draft} onDraftChange={setDraft} onSend={handleSend} disabled={sending} />
        </div>
      </main>

      {conversationToDelete && (
        <div
          className="modal"
          onClick={(event) => {
            if (event.target === event.currentTarget && !deletingConversation) {
              setConversationToDelete(null)
              clearError()
            }
          }}
        >
          <section
            aria-describedby="delete-conversation-description"
            aria-labelledby="delete-conversation-title"
            aria-modal="true"
            className="dlg"
            role="dialog"
          >
            <h2 id="delete-conversation-title">Delete conversation?</h2>
            <p id="delete-conversation-description">
              “{conversationToDelete.title}” and its message history will be permanently deleted.
            </p>
            {conversationError && <p className="chat-error" role="alert">{conversationError}</p>}
            <div className="acts">
              <button
                className="b2"
                disabled={deletingConversation}
                onClick={() => {
                  setConversationToDelete(null)
                  clearError()
                }}
                type="button"
              >
                Cancel
              </button>
              <button
                className="b1"
                disabled={deletingConversation}
                onClick={confirmDeleteConversation}
                type="button"
              >
                {deletingConversation ? "Deleting…" : "Delete"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

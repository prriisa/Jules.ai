import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { LogOut, Plus, Search, X } from "lucide-react"
import { NavLink } from "react-router-dom"
import gsap from "gsap"
import BrandMark from "./BrandMark.jsx"

function ConversationItem({ conversation, active, onSelect, onDelete }) {
  const titleButtonRef = useRef(null)
  const titleRef = useRef(null)
  const deleteButtonRef = useRef(null)
  const canDelete = !conversation.id.startsWith("pending-")

  const animateDeleteButton = (isVisible) => {
    if (!deleteButtonRef.current || !titleButtonRef.current || window.matchMedia("(hover: none)").matches) return
    gsap.killTweensOf([deleteButtonRef.current, titleButtonRef.current, titleRef.current])

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(deleteButtonRef.current, { autoAlpha: isVisible ? 1 : 0, x: 0 })
      gsap.set(titleButtonRef.current, { paddingRight: isVisible ? 76 : 12 })
      gsap.set(titleRef.current, { x: 0 })
      return
    }

    if (isVisible) {
      gsap.fromTo(
        deleteButtonRef.current,
        { autoAlpha: 0, x: 14 },
        { autoAlpha: 1, x: 0, duration: 0.26, ease: "power2.out" }
      )
    } else {
      gsap.to(deleteButtonRef.current, {
        autoAlpha: 0,
        x: 10,
        duration: 0.2,
        ease: "power2.inOut"
      })
    }

    gsap.to(titleButtonRef.current, {
      paddingRight: isVisible ? 76 : 12,
      duration: 0.26,
      ease: "power2.out"
    })
    gsap.to(titleRef.current, {
      x: isVisible ? -3 : 0,
      duration: 0.26,
      ease: "power2.out"
    })
  }

  useLayoutEffect(() => () => {
    gsap.killTweensOf([deleteButtonRef.current, titleButtonRef.current, titleRef.current])
  }, [])

  return (
    <div
      className="row conversation-row"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) animateDeleteButton(false)
      }}
      onFocus={() => animateDeleteButton(true)}
      onMouseEnter={() => animateDeleteButton(true)}
      onMouseLeave={() => animateDeleteButton(false)}
    >
      <button
        ref={titleButtonRef}
        aria-current={active ? "page" : undefined}
        className={`link ${active ? "on" : ""}`}
        onClick={() => onSelect(conversation.id)}
        title={conversation.title}
        type="button"
      >
        <span ref={titleRef}>{conversation.title}</span>
      </button>
      {canDelete && (
        <button
          ref={deleteButtonRef}
          aria-label={`Delete ${conversation.title}`}
          className="del"
          onClick={() => onDelete(conversation)}
          title="Delete conversation"
          type="button"
        >
          DELETE
        </button>
      )}
    </div>
  )
}

export default function ConversationSidebar({
  activeId,
  className = "",
  conversations,
  onClose,
  onDeleteConversation,
  onLogout,
  onNewConversation,
  onOpenSidebar,
  onSelectConversation,
  user
}) {
  const [query, setQuery] = useState("")
  const conversationListRef = useRef(null)
  const searchRef = useRef(null)
  const filteredConversations = useMemo(
    () => conversations.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())),
    [conversations, query]
  )
  const initials = user?.name
    ?.split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "E"

  useEffect(() => {
    const focusSearch = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "f") {
        event.preventDefault()
        const mobile = window.matchMedia("(max-width: 1023px)").matches
        const hidden = className.split(/\s+/).includes("hide")
        const closedOnMobile = mobile && !className.split(/\s+/).includes("open")
        if (hidden || closedOnMobile) {
          onOpenSidebar()
          window.requestAnimationFrame(() => searchRef.current?.focus())
        } else {
          searchRef.current?.focus()
        }
      }
    }
    window.addEventListener("keydown", focusSearch)
    return () => window.removeEventListener("keydown", focusSearch)
  }, [className, onOpenSidebar])

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined
    const rows = conversationListRef.current?.querySelectorAll(".conversation-row")
    if (!rows?.length) return undefined
    gsap.killTweensOf(rows)
    gsap.fromTo(
      rows,
      { autoAlpha: 0, x: 8 },
      { autoAlpha: 1, x: 0, duration: 0.2, stagger: 0.025, ease: "power2.out" }
    )
    return () => gsap.killTweensOf(rows)
  }, [filteredConversations.length, query])

  return (
    <aside className={`side ${className}`}>
      <div className="brand">
        <NavLink aria-label="Ember home" className="home-brand" to="/home">
          <BrandMark />
        </NavLink>
        <button aria-label="Close sidebar" className="ib" onClick={onClose} type="button">
          <X size={18} />
        </button>
      </div>

      <button className="newchat" onClick={onNewConversation} type="button">
        <Plus size={16} strokeWidth={2} />
        New chat
        <kbd>⌘ K</kbd>
      </button>

      <label className="search">
        <Search aria-hidden="true" className="search-icon" size={15} />
        <input
          aria-label="Search conversations"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search conversations"
          ref={searchRef}
          value={query}
        />
        <kbd>⌘ F</kbd>
      </label>

      <div className="lh"><span>Recent</span><span>{filteredConversations.length}</span></div>

      <nav aria-label="Recent conversations" className="list" ref={conversationListRef}>
        {filteredConversations.map((conversation) => (
          <ConversationItem
            key={conversation.id}
            active={activeId === conversation.id}
            conversation={conversation}
            onDelete={onDeleteConversation}
            onSelect={(id) => {
              onSelectConversation(id)
              if (window.matchMedia("(max-width: 1023px)").matches) onClose()
            }}
          />
        ))}
        {filteredConversations.length === 0 && (
          <p className="empty">
            {query ? "No chats match that search." : "Your chats will show up here."}
          </p>
        )}
      </nav>

      <div className="me">
        <span className="av">{initials}</span>
        <span className="me-info">
          <b>{user?.name}</b>
          <small>Saved to your account</small>
        </span>
        <button
          aria-label="Sign out"
          className="ib"
          onClick={onLogout}
          title="Sign out"
          type="button"
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  )
}

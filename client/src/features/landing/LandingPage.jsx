import { useCallback, useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { NavLink, useNavigate } from "react-router-dom"
import { useAuth } from "../auth/hooks/useAuth.js"
import { refreshRequest } from "../auth/api/authApi.js"
import { sessionEnded, sessionStarted } from "../auth/state/authSlice.js"
import {
  extractAssistantText,
  sendPreviewMessageStream
} from "../conversation/api/conversationApi.js"
import "./landingPage.css"

const DEMOS = [
  "Write a polite email asking my boss for Friday off.",
  "Explain compound interest simply.",
  "Help me plan a focused week."
]

const INTRO = "Ask a question, or try an example below."

const USES = [
  { title: "Write", text: "Emails, cover letters, speeches, social posts and messages. Set the tone and shape a draft together." },
  { title: "Learn", text: "Break down unfamiliar topics step by step, then ask follow-up questions until they make sense." },
  { title: "Plan", text: "Turn trips, study schedules, projects and goals into practical next steps." },
  { title: "Solve", text: "Describe a problem and work through possible approaches one step at a time." },
  { title: "Create", text: "Brainstorm names, stories, outlines and new directions for an idea." },
  { title: "Code and analyze", text: "Get help understanding code, comparing options or organizing a complex task. Check important details before relying on them." }
]

const STEPS = [
  { title: "Create your account", text: "Sign up with your email and password to start a saved conversation." },
  { title: "Ask in your words", text: "Type what you need the way you would say it to a friend. No special commands required." },
  { title: "Keep the conversation going", text: "Ask for changes, add context or start a new chat. Your saved conversations stay in your account." }
]

const TRUST = [
  { title: "Your saved conversations are yours", text: "Regular chats are saved to your account, and you can delete a conversation from the sidebar." },
  { title: "The homepage preview is temporary", text: "The signed-in preview is not saved. It disappears when you leave or refresh this page." },
  { title: "Honest about mistakes", text: "Ember can be wrong. For medical, legal, financial or safety decisions, verify important details with a qualified professional." },
  { title: "Share thoughtfully", text: "Avoid entering passwords, payment details or private information you do not need to share." }
]

const FAQ = [
  { q: "What is Ember?", a: "Ember is an AI assistant for writing, learning, planning, problem-solving and everyday questions." },
  { q: "Do I need technical skills?", a: "No. Ask in ordinary language, share context when it helps, and follow up with questions." },
  { q: "Does the homepage preview save my questions?", a: "No. The signed-in preview is temporary, is not added to your chat history, and its replies are limited to 100 words. Regular chats are saved to your account." },
  { q: "Does Ember remember details between separate chats?", a: "Ember uses messages in the current saved conversation as context. It does not carry personal memory from one separate chat into another." },
  { q: "Can Ember check current websites or news?", a: "Ember does not browse the web in this version. Check a current, reliable source when you need up-to-date information." },
  { q: "Can I use Ember for coding or complex work?", a: "Yes. Share your goal, constraints and examples, then ask for revisions or an explanation. Verify important details before relying on the result." },
  { q: "Can I trust every answer?", a: "No AI is perfect. Double-check important facts and seek qualified advice for medical, legal, financial or safety decisions." },
  { q: "How do I remove a saved conversation?", a: "Use the delete control beside a conversation in the sidebar. Deleting a saved chat removes its conversation and message history from your account." },
  { q: "Who created Ember?", a: "Ember was created by Priya Sharma." }
]

function Logo() {
  return (
    <svg
      aria-label="Ember"
      className="ld-logo"
      role="img"
      viewBox="0 25 610 150"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="ld-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#9E2A47" />
          <stop offset="1" stopColor="#D47A8E" />
        </linearGradient>
      </defs>
      <g transform="translate(20 25) scale(.29297)">
        <rect width="512" height="512" rx="112" fill="#170E11" stroke="rgba(247,236,238,.14)" strokeWidth="6" />
        <g transform="translate(106 90) scale(1.5)">
          <path
            d="M104 14C118 52 156 84 156 126C156 156 132 180 100 180C68 180 44 156 44 124C44 98 58 80 72 64C76 80 84 90 92 92C100 70 98 40 104 14ZM100 112C108 126 122 134 122 150C122 160 112 167 100 167C88 167 78 160 78 150C78 134 92 126 100 112Z"
            fill="url(#ld-flame)"
            fillRule="evenodd"
          />
        </g>
      </g>
      <g transform="translate(204 2.5) scale(.85)" fill="none" stroke="#F7ECEE" strokeWidth="9.5">
        <path d="M4.5 115H66.5A31 31 0 1 0 59.2 134.9" />
        <path d="M92.5 80V150M92.5 108A24 24 0 0 1 140.5 108V150M140.5 108A24 24 0 0 1 188.5 108V150" />
        <path d="M213.5 28V150" />
        <circle cx="244.5" cy="115" r="31" />
        <path d="M300.5 115H362.5A31 31 0 1 0 355.2 134.9" />
        <path d="M387.5 80V150M387.5 112A28 28 0 0 1 415.5 84H424" />
      </g>
    </svg>
  )
}

function Icon({ children }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="22"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width="22"
    >
      {children}
    </svg>
  )
}

const ICONS = {
  Write: <Icon><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" /></Icon>,
  Learn: <Icon><path d="M3 6.5 12 3l9 3.5-9 3.5-9-3.5Z" /><path d="M7 11v4.5c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V11" /></Icon>,
  Plan: <Icon><rect x="3" y="4.5" width="18" height="16" rx="2.5" /><path d="M3 9.5h18M8 3v3M16 3v3" /></Icon>,
  Solve: <Icon><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></Icon>,
  Create: <Icon><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" /></Icon>,
  "Code and analyze": <Icon><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></Icon>
}

export default function LandingPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { accessToken, status } = useAuth()
  const authenticated = status === "authenticated"
  const [query, setQuery] = useState("")
  const [selectedExample, setSelectedExample] = useState(null)
  const [messages, setMessages] = useState([])
  const [pendingQuestion, setPendingQuestion] = useState("")
  const [streamingReply, setStreamingReply] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const questionsUsed = messages.filter((message) => message.role === "user").length
  const previewFinished = questionsUsed >= 2

  const handleHomeClick = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(authenticated ? "/home" : "/", { replace: true })
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    })
  }

  const refreshPreviewSession = useCallback(async () => {
    try {
      const session = await refreshRequest()
      dispatch(sessionStarted(session))
      return session
    } catch (refreshError) {
      dispatch(sessionEnded())
      throw refreshError
    }
  }, [dispatch])

  useEffect(() => {
    const root = document.documentElement
    const previousScrollBehavior = root.style.scrollBehavior
    root.style.scrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth"

    const elements = document.querySelectorAll(".ld-reveal")
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("ld-in"))
      return () => {
        root.style.scrollBehavior = previousScrollBehavior
      }
    }

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add("ld-in")
        observer.unobserve(entry.target)
      }),
      { threshold: 0.12 }
    )
    elements.forEach((element) => observer.observe(element))
    return () => {
      observer.disconnect()
      root.style.scrollBehavior = previousScrollBehavior
    }
  }, [])

  const pickDemo = (index) => {
    setQuery(DEMOS[index])
    setSelectedExample(index)
  }

  const handleAsk = async (event) => {
    event.preventDefault()
    const content = query.trim()
    if (!content || sending) return

    if (!authenticated) {
      navigate("/auth")
      return
    }

    if (previewFinished) return

    const nextMessages = [...messages, { role: "user", content }]
    let responseText = ""
    setError("")
    setSending(true)
    setPendingQuestion(content)
    setStreamingReply("")

    try {
      await sendPreviewMessageStream({
        accessToken,
        messages: nextMessages,
        onRefresh: refreshPreviewSession,
        onEvent: (event) => {
          if (event.chunk === undefined) return
          const text = typeof event.chunk === "string"
            ? event.chunk
            : extractAssistantText(event.chunk)
          responseText += text
          setStreamingReply(responseText)
        }
      })

      if (!responseText.trim()) throw new Error("Ember couldn't generate a response. Please try again.")

      setMessages([
        ...nextMessages,
        { role: "assistant", content: responseText }
      ])
      setQuery("")
      setSelectedExample(null)
    } catch (previewError) {
      setError(previewError.message || "Could not send your preview question. Please try again.")
    } finally {
      setSending(false)
      setPendingQuestion("")
      setStreamingReply("")
    }
  }

  const typing = sending

  return (
    <div className="ld-page">
      <nav className="ld-nav">
        <div className="ld-wrap ld-nav-inner">
          <NavLink
            aria-label="Ember home"
            className="ld-brand"
            onClick={handleHomeClick}
            to={authenticated ? "/home" : "/"}
          >
            <Logo />
          </NavLink>
          <div className="ld-links">
            <a href="#uses">What it does</a>
            <a href="#conversation">How it works</a>
            <a href="#start">Get started</a>
            <a href="#trust">Trust</a>
            <a href="#faq">FAQ</a>
          </div>
          <div className="ld-nav-right">
            {authenticated ? (
              <NavLink className="ld-btn ld-btn--sm" to="/conversation/new">Open chat</NavLink>
            ) : (
              <>
                <NavLink className="ld-btn ld-btn--ghost ld-btn--sm" to="/auth">Log in</NavLink>
                <NavLink className="ld-btn ld-btn--sm" to="/auth">Sign up free</NavLink>
              </>
            )}
          </div>
        </div>
      </nav>

      <header className="ld-hero" id="top">
        <div className="ld-wrap">
          <p className="ld-eyebrow ld-reveal">Meet Ember</p>
          <h1 className="ld-h1 ld-reveal">Your ideas, <em>ignited.</em></h1>
          <p className="ld-lead ld-reveal">
            Ask Ember anything in plain words. Get help writing, learning, planning and solving problems, one conversation at a time.
          </p>
          <div className="ld-cta ld-reveal">
            <NavLink className="ld-btn" to={authenticated ? "/conversation/new" : "/auth"}>
              {authenticated ? "Start a saved chat" : "Start for free"}
            </NavLink>
            <a className="ld-btn ld-btn--ghost" href="#uses">See what it can do</a>
          </div>
          <p className="ld-by">Created by Priya Sharma</p>

          <section aria-label="Try Ember" className="ld-askbox ld-reveal">
            <form className="ld-ask-in" onSubmit={handleAsk}>
              <input
                aria-label="Your question"
                disabled={sending || previewFinished}
                maxLength={4000}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setSelectedExample(null)
                }}
                placeholder={previewFinished ? "Your preview is complete" : "Ask Ember anything…"}
                value={query}
              />
              <button
                className="ld-btn ld-btn--sm"
                disabled={sending || previewFinished || !query.trim()}
                type="submit"
              >
                {sending ? "Thinking…" : authenticated ? "Ask" : "Log in to ask"}
              </button>
            </form>

            <div aria-live="polite" className="ld-answer">
              <span className="ld-who">Ember</span>
              {messages.length === 0 && !pendingQuestion ? (
                <p className={typing ? "ld-typing" : ""}>{INTRO}</p>
              ) : (
                <div className="ld-transcript">
                  {messages.map((message, index) => (
                    <div className={`ld-preview-message ld-preview-message--${message.role}`} key={`${message.role}-${index}`}>
                      <span>{message.role === "user" ? "You" : "Ember"}</span>
                      <p>{message.content}</p>
                    </div>
                  ))}
                  {pendingQuestion && (
                    <div className="ld-preview-message ld-preview-message--user">
                      <span>You</span>
                      <p>{pendingQuestion}</p>
                    </div>
                  )}
                  {sending && (
                    <div className="ld-preview-message ld-preview-message--assistant">
                      <span>Ember</span>
                      <p className={typing ? "ld-typing" : ""}>{streamingReply || "Thinking through that…"}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div aria-label="Try an example" className="ld-chips" role="group">
              {DEMOS.map((demo, index) => (
                <button
                  aria-pressed={selectedExample === index}
                  className="ld-chip"
                  disabled={sending || previewFinished}
                  key={demo}
                  onClick={() => pickDemo(index)}
                  type="button"
                >
                  {demo.length > 38 ? `${demo.slice(0, 38)}…` : demo}
                </button>
              ))}
            </div>
            {error && <p className="ld-error" role="alert">{error}</p>}
            {previewFinished ? (
              <div className="ld-preview-continue">
                <p>That’s the end of the temporary preview. Continue with a saved conversation.</p>
                <NavLink className="ld-btn ld-btn--sm" to="/conversation/new">Continue to chat</NavLink>
              </div>
            ) : (
              <p className="ld-preview-note">
                {authenticated
                  ? `${questionsUsed} of 2 preview questions used. Replies are limited to 100 words and aren't saved.`
                  : "Sign in to ask Ember two temporary questions. Replies are limited to 100 words and aren't saved."}
              </p>
            )}
          </section>
        </div>
      </header>

      <section className="ld-section" id="uses">
        <div className="ld-wrap">
          <div className="ld-reveal">
            <p className="ld-eyebrow">What you can do</p>
            <h2 className="ld-h2">One assistant for <em>everyday problems.</em></h2>
            <p className="ld-lead">Bring a rough thought, a specific question or a problem you haven’t untangled yet.</p>
          </div>
          <div className="ld-uses">
            {USES.map((use) => (
              <article className="ld-card ld-reveal" key={use.title}>
                <div className="ld-ico">{ICONS[use.title]}</div>
                <h3>{use.title}</h3>
                <p>{use.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <hr className="ld-rule" />

      <section className="ld-section" id="conversation">
        <div className="ld-wrap ld-split">
          <div className="ld-reveal">
            <p className="ld-eyebrow">A useful conversation</p>
            <h2 className="ld-h2">Start anywhere.<br /><em>Keep going.</em></h2>
            <p className="ld-lead">
              Add context, ask for a different angle or say what didn’t work. Ember uses the messages in a conversation to respond to follow-ups. Saved chats stay in your account so you can return to them.
            </p>
            <NavLink className="ld-text-link" to={authenticated ? "/conversation/new" : "/auth"}>
              {authenticated ? "Start a conversation" : "Create your account"}
              <span aria-hidden="true">→</span>
            </NavLink>
          </div>
          <div aria-label="Example conversation" className="ld-talk ld-reveal">
            <div className="ld-bub ld-bub--me">I have a big project and keep putting it off. Can you help me get started?</div>
            <div className="ld-bub ld-bub--ai">Let’s make the first step small. What does “done” look like, and when is it due?</div>
            <div className="ld-note">A little more context</div>
            <div className="ld-bub ld-bub--me">It’s a presentation for next Friday. I haven’t even made an outline.</div>
            <div className="ld-bub ld-bub--ai">We can build a simple outline first, then turn it into a plan for the week.</div>
          </div>
        </div>
      </section>
      <hr className="ld-rule" />

      <section className="ld-section" id="start">
        <div className="ld-wrap">
          <div className="ld-reveal">
            <p className="ld-eyebrow">Get started</p>
            <h2 className="ld-h2">Ready in <em>under a minute.</em></h2>
          </div>
          <div className="ld-steps">
            {STEPS.map((step, index) => (
              <article className="ld-step ld-reveal" key={step.title}>
                <span className="ld-num">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <hr className="ld-rule" />

      <section className="ld-section" id="trust">
        <div className="ld-wrap">
          <div className="ld-reveal">
            <p className="ld-eyebrow">Your trust</p>
            <h2 className="ld-h2">Simple rules, <em>written plainly.</em></h2>
            <p className="ld-lead">Here’s what to expect when you use Ember.</p>
          </div>
          <div className="ld-trust">
            {TRUST.map((item) => (
              <article className="ld-tr ld-reveal" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <hr className="ld-rule" />

      <section className="ld-section" id="faq">
        <div className="ld-wrap">
          <div className="ld-center ld-reveal">
            <p className="ld-eyebrow">Questions</p>
            <h2 className="ld-h2">Good to <em>know.</em></h2>
          </div>
          <div className="ld-faq ld-reveal">
            {FAQ.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="ld-section ld-closing">
        <div className="ld-wrap ld-reveal">
          <p className="ld-eyebrow">Start today</p>
          <h2 className="ld-h2">Bring the <em>first spark.</em></h2>
          <p className="ld-lead">Ask Ember your first question. It’s free to try.</p>
          <div className="ld-cta">
            <NavLink className="ld-btn" to={authenticated ? "/conversation/new" : "/auth"}>
              {authenticated ? "Open a new chat" : "Start for free"}
            </NavLink>
            {!authenticated && <NavLink className="ld-btn ld-btn--ghost" to="/auth">Log in</NavLink>}
          </div>
        </div>
      </section>

      <footer className="ld-footer">
        <div className="ld-wrap ld-footer-inner">
          <div className="ld-credit"><b>Ember</b><span>Created by Priya Sharma</span></div>
          <a href="#faq">FAQ and product details</a>
        </div>
      </footer>
    </div>
  )
}

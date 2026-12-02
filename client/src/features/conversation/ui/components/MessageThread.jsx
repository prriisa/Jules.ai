import { useLayoutEffect, useRef } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import gsap from "gsap"
import { Flame } from "./BrandMark.jsx"

const markdownComponents = {
  table: ({ children }) => (
    <div className="table-wrap">
      <table>{children}</table>
    </div>
  )
}

export default function MessageThread({ conversation, typing = false }) {
  const lastMessageRef = useRef(null)
  const lastMessage = conversation.messages[conversation.messages.length - 1]

  useLayoutEffect(() => {
    if (!lastMessageRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const tween = gsap.fromTo(
      lastMessageRef.current,
      { autoAlpha: 0, y: 12, scale: 0.99 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.36, ease: "power2.out" }
    )
    return () => tween.kill()
  }, [conversation.id, lastMessage?.id])

  return (
    <div className="thread">
      {conversation.messages.map((message, index) => (
        message.role === "user" ? (
          <article
            className="msg user"
            key={message.id}
            ref={index === conversation.messages.length - 1 ? lastMessageRef : undefined}
          >
            <p className="bub">{message.content}</p>
          </article>
        ) : (
          <article
            className="msg"
            key={message.id}
            ref={index === conversation.messages.length - 1 ? lastMessageRef : undefined}
          >
            <span className="bot-av"><Flame /></span>
            <div className="bot">
              <div className="nm">Ember</div>
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                {message.content}
              </ReactMarkdown>
            </div>
          </article>
        )
      ))}
      {typing && (
        <article className="msg">
          <span className="bot-av"><Flame /></span>
          <div className="bot">
            <div className="nm">Ember</div>
            <span aria-label="Ember is thinking" className="dots" role="status">
              <i /><i /><i />
            </span>
          </div>
        </article>
      )}
    </div>
  )
}

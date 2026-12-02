import { useLayoutEffect, useRef } from "react"
import { ArrowUp, Plus } from "lucide-react"

export default function ChatComposer({ draft, onDraftChange, onSend, disabled = false }) {
  const textareaRef = useRef(null)

  useLayoutEffect(() => {
    if (!textareaRef.current) return
    textareaRef.current.style.height = "auto"
    textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`
  }, [draft])

  const submit = async (event) => {
    event.preventDefault()
    if (!draft.trim() || disabled) return
    const saved = await onSend(draft)
    if (saved) {
      onDraftChange("")
      if (textareaRef.current) textareaRef.current.style.height = "auto"
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  const resize = (event) => {
    onDraftChange(event.target.value)
    event.target.style.height = "auto"
    event.target.style.height = `${Math.min(event.target.scrollHeight, 180)}px`
  }

  return (
    <div className="dock">
      <form className="comp" onSubmit={submit}>
        <textarea
          aria-label="Message Ember"
          disabled={disabled}
          maxLength={8000}
          onChange={resize}
          onKeyDown={handleKeyDown}
          placeholder="Message Ember…"
          ref={textareaRef}
          rows={1}
          value={draft}
        />
        <div className="crow">
          <div className="l">
            <button
              aria-label="Attachments are not available"
              className="ib"
              disabled
              title="Attachments unavailable"
              type="button"
            >
              <Plus size={17} />
            </button>
            <span className="chip">Ember</span>
          </div>
          <div className="r">
            <span className="hint">Shift + Enter for a new line</span>
            <button
              aria-label="Send message"
              className="send"
              disabled={!draft.trim() || disabled}
              type="submit"
            >
              <ArrowUp size={18} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </form>
      <p className="fine">Ember can make mistakes. Check important information.</p>
    </div>
  )
}

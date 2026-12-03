import { useEffect, useRef, useState } from "react"
import { Logo } from "../components/AuthParts.jsx"

export default function LogoutConfirmation({ onConfirm, onCancel, userEmail }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const cancelRef = useRef(null)

  useEffect(() => {
    cancelRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape" && !loading) onCancel?.()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [loading, onCancel])

  const handleConfirm = async () => {
    setError("")
    setLoading(true)
    try {
      await onConfirm?.()
    } catch (err) {
      setError(err?.message || "Couldn't log you out. Please try again.")
      setLoading(false)
    }
  }

  return (
    <main className="lo-page">
      <section className="lo-col" aria-labelledby="lo-title">
        <Logo />
        <h1 id="lo-title" className="lo-title">Log out of Ember?</h1>
        <p className="lo-sub">
          {userEmail ? (
            <>
              You're signed in as <span className="lo-email">{userEmail}</span>. Your conversations will be saved, and you can log back in any time.
            </>
          ) : (
            "Your conversations will be saved, and you can log back in any time."
          )}
        </p>

        <div className="lo-actions">
          <button
            ref={cancelRef}
            type="button"
            className="lo-btn lo-btn--ghost"
            onClick={() => onCancel?.()}
            disabled={loading}
          >
            Stay logged in
          </button>
          <button
            type="button"
            className="lo-btn lo-btn--danger"
            onClick={handleConfirm}
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? "Logging out…" : "Log out"}
          </button>
        </div>

        <p className="lo-error" role="alert">{error}</p>
      </section>
    </main>
  )
}

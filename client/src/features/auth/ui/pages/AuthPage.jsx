import { useState } from "react"
import { NavLink } from "react-router-dom"
import { useAuth } from "../../hooks/useAuth.js"
import { Logo } from "../components/AuthParts.jsx"
import AuthForm from "../components/AuthForm.jsx"

export default function AuthPage() {
  const [mode, setMode] = useState("login")
  const [busy, setBusy] = useState(false)
  const { login, register, error, clearError } = useAuth()
  const isRegister = mode === "register"

  const submit = async (values) => {
    setBusy(true)
    try {
      if (isRegister) await register(values)
      else await login({ email: values.email, password: values.password })
    } catch {
      // The error is already available in Redux for the form.
    } finally {
      setBusy(false)
    }
  }

  const switchMode = (nextMode) => {
    clearError()
    setMode(nextMode)
  }

  return (
    <main className="lg-page">
      <section aria-labelledby="auth-title" className="lg-col">
        <NavLink aria-label="Ember home" className="lg-home-link" to="/">
          <Logo />
        </NavLink>
        <h1 className="lg-title" id="auth-title">
          {isRegister
            ? <>Start your first<br />conversation.</>
            : <>Your ideas,<br />ignited.</>}
        </h1>
        <p className="lg-sub">
          {isRegister
            ? "Create your Ember account and bring your questions, drafts and half-formed ideas."
            : "Ember is a thoughtful AI that helps you write, plan and solve problems, one conversation at a time."}
        </p>

        <AuthForm
          busy={busy}
          error={error}
          key={mode}
          mode={mode}
          onClearError={clearError}
          onSubmit={submit}
        />

        <p className="lg-new">
          {isRegister ? "Already have an account?" : "New to Ember?"}{" "}
          <button
            className="lg-link"
            onClick={() => switchMode(isRegister ? "login" : "register")}
            type="button"
          >
            {isRegister ? "Log in" : "Create an account"}
          </button>
        </p>
        <p className="lg-fine">
          {isRegister
            ? "By creating an account, you agree to Ember’s Terms and Privacy Policy."
            : "By continuing, you agree to keep this a kind and thoughtful space."}
        </p>
      </section>
    </main>
  )
}

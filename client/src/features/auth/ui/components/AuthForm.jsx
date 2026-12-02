import { useEffect, useRef, useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { GoogleIcon } from "./AuthParts.jsx"

export default function AuthForm({ mode, onSubmit, error, onClearError, busy }) {
  const [values, setValues] = useState({ name: "", email: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [step, setStep] = useState(1)
  const emailRef = useRef(null)
  const nameRef = useRef(null)
  const passwordRef = useRef(null)
  const isRegister = mode === "register"

  useEffect(() => {
    if (step === 1) emailRef.current?.focus()
    else if (isRegister) nameRef.current?.focus()
    else passwordRef.current?.focus()
  }, [isRegister, step])

  const update = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
    if (error) onClearError()
  }

  const submit = async (event) => {
    event.preventDefault()
    if (step === 1) {
      setStep(2)
      return
    }
    await onSubmit(values)
  }

  return (
    <form className="lg-form" onSubmit={submit}>
      {step === 1 && (
        <>
          <button
            className="lg-google"
            disabled
            title="Google authentication will be available later"
            type="button"
          >
            <GoogleIcon />
            Continue with Google
          </button>
          <div className="lg-divider" role="separator">or</div>
          <label className="lg-field">
            <input
              aria-label="Email"
              autoComplete="email"
              className="lg-input"
              name="email"
              onChange={update}
              placeholder="Enter your email"
              ref={emailRef}
              required
              type="email"
              value={values.email}
            />
          </label>
        </>
      )}

      {step === 2 && (
        <>
          <div className="lg-who">
            <span>{values.email}</span>
            <button className="lg-link" onClick={() => setStep(1)} type="button">
              Change
            </button>
          </div>

          {isRegister && (
            <label className="lg-field">
              <input
                autoComplete="name"
                className="lg-input"
                maxLength={50}
                minLength={2}
                name="name"
                onChange={update}
                placeholder="Your name"
                ref={nameRef}
                required
                type="text"
                value={values.name}
              />
            </label>
          )}

          <label className="lg-field">
            <span className="lg-input-wrap">
              <input
                aria-label="Password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                className="lg-input lg-input--password"
                minLength={isRegister ? 8 : undefined}
                name="password"
                onChange={update}
                placeholder={isRegister ? "Create a password" : "Enter your password"}
                ref={passwordRef}
                required
                type={showPassword ? "text" : "password"}
                value={values.password}
              />
              <button
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="lg-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                type="button"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
            {isRegister && <span className="lg-hint">Use at least 8 characters.</span>}
          </label>
        </>
      )}

      {error && <p className="lg-error" role="alert">{error}</p>}

      <button className="lg-btn" disabled={busy} type="submit">
        {busy
          ? isRegister ? "Creating account..." : "One moment..."
          : step === 1
            ? "Continue with email"
            : isRegister
              ? "Create account"
              : "Log in"}
      </button>
    </form>
  )
}

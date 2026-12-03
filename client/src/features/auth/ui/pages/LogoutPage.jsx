import { useNavigate } from "react-router-dom"
import { useAuth } from "../../hooks/useAuth.js"
import LogoutConfirmation from "./LogoutPageConfirm.jsx"
import "./LogoutPage.css"

export default function LogoutPage() {
  const navigate = useNavigate()
  const { logout, user } = useAuth()

  const handleConfirm = async () => {
    await logout()
  }

  const handleCancel = () => {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate("/", { replace: true })
    }
  }

  return (
    <LogoutConfirmation
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      userEmail={user?.email}
    />
  )
}

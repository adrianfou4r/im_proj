import { Navigate } from "react-router-dom"
import { useAdminAuth } from "../../context/AdminAuthContext"
import LoadingSpinner from "../LoadingSpinner"

export default function ProtectedRoute({ children }) {
  const { admin, loading } = useAdminAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    )
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />
  }

  return children
}

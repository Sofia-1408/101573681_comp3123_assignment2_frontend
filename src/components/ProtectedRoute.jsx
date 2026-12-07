import { useContext } from 'react'
import { Navigate } from 'react-router-dom'
import AuthContext from '../context/AuthContext.js'

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useContext(AuthContext)
  //redirect users if not logged in
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  //let authenticated users view the page
  return children
}
export default ProtectedRoute
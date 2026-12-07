
import { useState, useLayoutEffect } from 'react'
import AuthContext from './AuthContext.js'
import api from '../services/api.js'

function AuthProvider({ children }) {
  // Restore the JWT token when the application loads
  const [token, setToken] = useState(() => {
    return localStorage.getItem('token')
  })

  // Save the token after a successful login
  function login(newToken) {
    localStorage.setItem('token', newToken)
    setToken(newToken)
  }

  // Remove the token when the user logs out
  function logout() {
    localStorage.removeItem('token')
    setToken(null)
  }

  // Automatically log out when an authenticated API request returns 401
  useLayoutEffect(() => {
    const interceptorId = api.interceptors.response.use(
      (response) => response,

      (error) => {
        const isAuthRequest =
          error.config?.url === '/user/login' ||
          error.config?.url === '/user/signup'

        if (error.response?.status === 401 && !isAuthRequest) {
          localStorage.removeItem('token')
          setToken(null)
        }

        return Promise.reject(error)
      }
    )

    // Remove the interceptor when the provider is unmounted
    return () => {
      api.interceptors.response.eject(interceptorId)
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        token,
        login,
        logout,
        isAuthenticated: Boolean(token)
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider

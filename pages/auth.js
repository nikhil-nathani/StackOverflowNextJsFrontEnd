import { useContext, useEffect } from 'react'
import { useRouter } from 'next/router'

import { AuthContext } from '../store/auth'

import LoginForm from '../components/authForm'

const Login = () => {
  const { isAuthenticated } = useContext(AuthContext)
  const router = useRouter()

  const authenticated = isAuthenticated()

  useEffect(() => {
    if (authenticated) router.replace('/')
  }, [authenticated, router])

  return (
    <div className="auth-container">
      <div className="card">
        <LoginForm screen="signup" />
      </div>
    </div>
  )
}

export default Login


import { useState } from 'react'
import axios from 'axios'
import API_URL from './api'
import './Login.css'

function Login({ onLogin, onShowRegister }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const response = await axios.post(`${API_URL}/login`, {
        email,
        password
      })

      localStorage.setItem('token', response.data.access_token)
      onLogin()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Login failed. Please check your details.'
      )
    }
  }

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleLogin}>
        <h1>Task Manager</h1>
        <h2>Login</h2>

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="password-box">
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="button"
            className="toggle-password"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>

        {error && <p className="login-error">{error}</p>}

        <button type="submit">Login</button>

        <p>
          Don't have an account?{' '}
          <span
            onClick={onShowRegister}
            style={{ color: '#4f46e5', cursor: 'pointer' }}
          >
            Register
          </span>
        </p>
      </form>
    </div>
  )
}

export default Login

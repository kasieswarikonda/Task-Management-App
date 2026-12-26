import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")

if not SECRET_KEY:
    raise ValueError("SECRET_KEY is missing. Check your .env file.")
import { useState } from 'react'
import axios from 'axios'
import API_URL from './api'
import './Login.css'

function Register({ onRegister }) {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    try {
      await axios.post(`${API_URL}/register`, {
        username,
        email,
        password
      })

      setMessage('Registration successful! Please login.')

      setTimeout(() => {
        onRegister(email)
      }, 1000)

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Registration failed. Please try again.'
      )
    }
  }

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleRegister}>

        <h1>Task Manager</h1>
        <h2>Create Account</h2>

        <input
          type="text"
          placeholder="Enter Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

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

        {error && (
          <p className="login-error">{error}</p>
        )}

        {message && (
          <p style={{ color: 'green' }}>{message}</p>
        )}

        <button type="submit">Register</button>

        <p>
          Already have an account?
          {' '}
          <span
            onClick={() => onRegister(null)}
            style={{ color: '#4f46e5', cursor: 'pointer' }}
          >
            Login
          </span>
        </p>

      </form>
    </div>
  ) 
}

export default Register

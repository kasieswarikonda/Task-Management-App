
import { useState } from 'react'
import Login from './Login'
import Register from './Register'
import Dashboard from './Dashboard'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem('token')
  )

  const [showRegister, setShowRegister] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem('token')
    setIsLoggedIn(false)
    setShowRegister(false)
  }

  return (
    <>
      {isLoggedIn ? (
        <Dashboard onLogout={handleLogout} />
      ) : showRegister ? (
        <Register
          onRegister={() => setShowRegister(false)}
        />
      ) : (
        <Login
          onLogin={() => setIsLoggedIn(true)}
          onShowRegister={() => setShowRegister(true)}
        />
      )}
    </>
  )
}

export default App

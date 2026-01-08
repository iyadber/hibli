import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect, createContext, useContext, useRef } from 'react'
import { App as CapacitorApp } from '@capacitor/app'
import { handleMockApi } from './services/localBackend'

// Theme
import { ThemeProvider } from './contexts/ThemeContext'

// Pages
import SplashScreen from './pages/SplashScreen'
import Welcome from './pages/Welcome'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import NewOrder from './pages/NewOrder'
import Orders from './pages/Orders'
import OrderTracking from './pages/OrderTracking'
import Profile from './pages/Profile'

// Components
import PageTransition from './components/PageTransition'
import Navigation from './components/Navigation'

// Auth Context
const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

// Protected Route Component
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center">
        <div className="neu-spinner" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showSplash, setShowSplash] = useState(true)
  const [showWelcome, setShowWelcome] = useState(false)

  // Check for stored auth on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')

    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }

    setLoading(false)
  }, [])

  // Login function
  const login = (userData, authToken) => {
    setUser(userData)
    setToken(authToken)
    localStorage.setItem('token', authToken)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  // Logout function
  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  // Local Mock Backend


  // API call helper
  const apiCall = async (endpoint, options = {}) => {
    // FORCE LOCAL MODE based on user request "avry thing should work on the application local"
    const USE_LOCAL_MODE = true;

    if (USE_LOCAL_MODE) {
      return await handleMockApi(endpoint, options);
    }

    // Original Remote Logic
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers
    }

    const response = await fetch(`${baseUrl}${endpoint}`, {
      ...options,
      headers
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'حدث خطأ')
    }

    return data
  }

  // Hide splash screen after animation and check for welcome
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false)
      // Check if user has seen welcome page
      const hasSeenWelcome = localStorage.getItem('hasSeenWelcome')
      if (!hasSeenWelcome) {
        setShowWelcome(true)
      }
    }, 2500)
    return () => clearTimeout(timer)
  }, [])

  // Handle welcome completion
  const handleWelcomeComplete = () => {
    setShowWelcome(false)
  }

  if (showSplash) {
    return <SplashScreen />
  }

  if (showWelcome) {
    return <Welcome onComplete={handleWelcomeComplete} />
  }

  return (
    <ThemeProvider>
      <AuthContext.Provider value={{ user, token, loading, login, logout, apiCall }}>
        <AppContent user={user} />
      </AuthContext.Provider>
    </ThemeProvider>
  )
}

// Separate component to use useLocation inside Router context
function AppContent({ user }) {
  const location = useLocation()
  const navigate = useNavigate()
  // Keep track of current path for the listener
  const locationRef = useRef(location)

  useEffect(() => {
    locationRef.current = location
  }, [location])

  useEffect(() => {
    let listenerHandle

    const setupListener = async () => {
      listenerHandle = await CapacitorApp.addListener('backButton', ({ canGoBack }) => {
        const currentPath = locationRef.current.pathname
        if (!['/', '/login', '/welcome'].includes(currentPath)) {
          navigate(-1)
        } else {
          CapacitorApp.exitApp()
        }
      })
    }

    setupListener()

    return () => {
      if (listenerHandle) {
        listenerHandle.remove()
      }
    }
  }, [navigate])

  // Determine active nav item based on current path
  const getActiveNav = () => {
    if (location.pathname === '/') return 'home'
    if (location.pathname === '/orders') return 'orders'
    if (location.pathname === '/profile') return 'profile'
    return null
  }

  // Pages where we should hide the navigation
  const hideNavPages = ['/login', '/register']
  const showNav = user && !hideNavPages.includes(location.pathname) && !location.pathname.startsWith('/new-order') && !location.pathname.startsWith('/track/')

  return (
    <>
      <PageTransition>
        <Routes location={location}>
          <Route path="/login" element={
            user ? <Navigate to="/" replace /> : <Login />
          } />
          <Route path="/register" element={
            user ? <Navigate to="/" replace /> : <Register />
          } />
          <Route path="/" element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } />
          <Route path="/new-order/:type" element={
            <ProtectedRoute>
              <NewOrder />
            </ProtectedRoute>
          } />
          <Route path="/orders" element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          } />
          <Route path="/track/:id" element={
            <ProtectedRoute>
              <OrderTracking />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PageTransition>

      {/* Navigation outside PageTransition to stay fixed at viewport bottom */}
      {showNav && <Navigation active={getActiveNav()} />}
    </>
  )
}

export default App

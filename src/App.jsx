import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { supabase } from './lib/supabase'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import TakeAttendancePage from './pages/TakeAttendance'
import MembersPage from './pages/MembersPage'
import HistoryPage from './pages/HistoryPage'
import HistoryDetailPage from './pages/HistoryDetailPage'
import FamilyPage from './pages/FamilyPage'
import InstallPrompt from './components/InstallPrompt'  // ← dagdag

import { Navigate } from 'react-router-dom'

function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />
  }
  return children
}

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  if (loading) return <div>Loading...</div>

  return (
    <BrowserRouter>
      <InstallPrompt />
      <Routes>
        <Route path="/" element={<LoginPage user={user} />} />
        <Route path="/dashboard" element={
          <ProtectedRoute user={user}>
            <DashboardPage />
          </ProtectedRoute>
        } />
        <Route path="/attendance/take" element={
          <ProtectedRoute user={user}>
            <TakeAttendancePage />
          </ProtectedRoute>
        } />
        <Route path="/members" element={
          <ProtectedRoute user={user}>
            <MembersPage />
          </ProtectedRoute>
        } />
        <Route path="/families" element={
          <ProtectedRoute user={user}>
            <FamilyPage />
          </ProtectedRoute>
        } />
        <Route path="/history" element={
          <ProtectedRoute user={user}>
            <HistoryPage />
          </ProtectedRoute>
        } />
        <Route path="/history/:sessionId" element={
          <ProtectedRoute user={user}>
            <HistoryDetailPage />
          </ProtectedRoute>
        } />
        <Route path="*" element={
          <ProtectedRoute user={user}>
            <DashboardPage />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  )
}

export default App
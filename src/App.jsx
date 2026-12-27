import { useContext, useEffect, useState } from 'react'
import { createBrowserRouter, RouterProvider, Routes, Route } from 'react-router-dom'
import { supabase } from './lib/supabase'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import TakeAttendancePage from './pages/TakeAttendance'
import MembersPage from './pages/MembersPage'
import HistoryPage from './pages/HistoryPage'
import HistoryDetailPage from './pages/HistoryDetailPage'
import FamilyPage from './pages/FamilyPage'
import AccountPage from './pages/AccountPage'
import { UserContext } from './context/UserContext'
import Skeleton from './components/ui/Skeleton'
import InstallPrompt from './components/InstallPrompt'  // ← dagdag

function ProtectedRoute({ user, children }) {
  if (!user) {
    window.location.href = '/login'
    return null
  }
  return children
}

function AppRoutes() {
  const user = useContext(UserContext)

  return (
    <>
      <InstallPrompt />
      <Routes>
        <Route path="/login" element={<LoginPage user={user} />} />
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
        <Route path="/account" element={
          <ProtectedRoute user={user}>
            <AccountPage />
          </ProtectedRoute>
        } />
        <Route path="*" element={
          <ProtectedRoute user={user}>
            <DashboardPage />
          </ProtectedRoute>
        } />
      </Routes>
    </>
  )
}

// A data router is needed for useBlocker (unsaved attendance warning).
const router = createBrowserRouter([{ path: '*', element: <AppRoutes /> }])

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

  if (loading) return <div style={{ padding: 16 }}><Skeleton /></div>

  return (
    <UserContext.Provider value={user}>
      <RouterProvider router={router} />
    </UserContext.Provider>
  )
}

export default App
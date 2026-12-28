import { useContext, useEffect, useState } from 'react'
import { createBrowserRouter, RouterProvider, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { rememberedUser, rememberUser } from './lib/session'
import { claim, sync } from './lib/offline/sync'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import TakeAttendancePage from './pages/TakeAttendance'
import MembersPage from './pages/MembersPage'
import GroupsPage from './pages/GroupsPage'
import CategoriesPage from './pages/CategoriesPage'
import HistoryPage from './pages/HistoryPage'
import HistoryDetailPage from './pages/HistoryDetailPage'
import AccountPage from './pages/AccountPage'
import { UserContext } from './context/UserContext'
import Skeleton from './components/ui/Skeleton'
import InstallPrompt from './components/InstallPrompt'  // ← dagdag

function ProtectedRoute({ user, children }) {
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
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
        <Route path="/groups/:groupId?" element={
          <ProtectedRoute user={user}>
            <GroupsPage />
          </ProtectedRoute>
        } />
        <Route path="/categories" element={
          <ProtectedRoute user={user}>
            <CategoriesPage />
          </ProtectedRoute>
        } />
        {/* Families are part of People now; old links still work. */}
        <Route path="/families" element={<Navigate to="/members" replace />} />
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
  // Open at once as the person last logged in here; the server is checked in the background.
  const [user, setUser] = useState(rememberedUser)
  const [loading, setLoading] = useState(() => !rememberedUser())

  useEffect(() => {
    const signedIn = (next) => {
      rememberUser(next)
      // Waiting work stays on the phone even if the server rejects the login.
      if (next) claim(next.id)
      setUser(next)
    }

    supabase.auth.getSession().then(({ data: { session }, error }) => {
      // An error here means the login could not be renewed yet (no internet), not a logout.
      if (session) signedIn(session.user)
      else if (!error) signedIn(null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session) signedIn(session.user)
        else if (event === 'SIGNED_OUT') signedIn(null)
        // Send what was waiting for a login (later, as supabase-js asks of callbacks).
        if (event === 'SIGNED_IN') setTimeout(sync, 0)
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
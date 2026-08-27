import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import { AuthPage } from './pages/AuthPage'
import { TasksPage } from './pages/TasksPage'

function AppContent() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-400">
        Loading…
      </div>
    )
  }

  return user ? <TasksPage /> : <AuthPage />
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App

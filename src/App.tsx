import { AuthGate } from './components/auth/AuthGate'
import { DashboardPage } from './app/DashboardPage'

function App() {
  return (
    <AuthGate>
      <DashboardPage />
    </AuthGate>
  )
}

export default App

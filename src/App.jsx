import { useState } from "react"
import { Toaster } from "sonner"
import { AuthProvider, useAuth } from "./context/AuthContext"
import { AppProvider } from "./context/AppContext"
import Layout from "./components/layout/Layout"
import LoginPage from "./components/LoginPage"
import Dashboard from "./components/Dashboard"
import Procesos from "./components/procesos/Procesos"
import Tareas from "./components/tareas/Tareas"
import Terminados from "./components/Terminados"
import Calendario from "./components/Calendario"
import Configuracion from "./components/Configuracion"

function AppInner() {
  const { user } = useAuth()
  const [view, setView] = useState("dashboard")

  if (!user) return <LoginPage />

  const renderView = () => {
    switch (view) {
      case "dashboard":    return <Dashboard onNavigate={setView} />
      case "procesos":     return <Procesos />
      case "tareas":       return <Tareas />
      case "terminados":   return <Terminados />
      case "calendario":   return <Calendario />
      case "configuracion":return <Configuracion />
      default:             return <Dashboard onNavigate={setView} />
    }
  }

  return (
    <Layout activeView={view} onNavigate={setView}>
      <div className="flex-1">
        {renderView()}
      </div>
    </Layout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AppInner />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1C1638",
              color: "#F2F0EB",
              border: "1px solid rgba(198,242,78,0.3)",
              fontFamily: "'Space Grotesk', sans-serif",
            },
          }}
        />
      </AppProvider>
    </AuthProvider>
  )
}

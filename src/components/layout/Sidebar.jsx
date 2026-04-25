import { LayoutDashboard, FolderOpen, CheckSquare, Archive, CalendarDays, Settings, LogOut } from "lucide-react"
import { useAuth } from "../../context/AuthContext"
import { cn } from "../../lib/utils"

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "procesos", label: "Procesos", icon: FolderOpen },
  { id: "tareas", label: "Tareas", icon: CheckSquare },
  { id: "terminados", label: "Terminados", icon: Archive },
  { id: "calendario", label: "Calendario", icon: CalendarDays },
  { id: "configuracion", label: "Configuración", icon: Settings },
]

function EmiliaLogo() {
  return (
    <div className="flex items-center gap-3 px-6 py-5">
      {/* Triangle SVG logo */}
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon
          points="16,3 30,28 2,28"
          fill="#C6F24E"
          stroke="#C6F24E"
          strokeWidth="0"
        />
        <polygon
          points="16,9 26,26 6,26"
          fill="#1C1638"
          stroke="#1C1638"
          strokeWidth="0"
        />
      </svg>
      <div>
        <span className="text-white font-bold text-xl tracking-tight">Emilia</span>
        <p className="text-white/40 text-[10px] leading-tight font-mono mt-0.5">
          Jiménez Peláez
        </p>
      </div>
    </div>
  )
}

export default function Sidebar({ activeView, onNavigate }) {
  const { user, logout } = useAuth()

  return (
    <aside className="w-64 min-h-screen bg-[#1C1638] flex flex-col fixed left-0 top-0 bottom-0 z-30">
      {/* Logo */}
      <EmiliaLogo />

      {/* Divider */}
      <div className="mx-4 h-px bg-white/10 mb-2" />

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeView === id
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left",
                isActive
                  ? "bg-[#C6F24E] text-[#1C1638] font-semibold"
                  : "text-white/70 hover:text-white hover:bg-white/8"
              )}
            >
              <Icon
                size={18}
                className={cn(
                  "shrink-0",
                  isActive ? "text-[#1C1638]" : "text-white/50"
                )}
              />
              {label}
            </button>
          )
        })}
      </nav>

      {/* Divider */}
      <div className="mx-4 h-px bg-white/10 mb-3" />

      {/* User section */}
      <div className="px-3 pb-4 space-y-2">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-[#C6F24E] flex items-center justify-center text-[#1C1638] text-xs font-bold shrink-0">
            {user?.avatar}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{user?.nombre}</p>
            <p className="text-white/40 text-xs truncate">{user?.rol}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/8 transition-colors"
        >
          <LogOut size={16} className="shrink-0" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  )
}

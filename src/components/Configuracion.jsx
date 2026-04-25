import { useAuth } from "../context/AuthContext"
import { useApp } from "../context/AppContext"
import { Button } from "./ui/button"
import { Separator } from "./ui/separator"
import { Avatar, AvatarFallback } from "./ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import {
  User, Shield, Database, Info, LogOut, RotateCcw,
} from "lucide-react"
import { toast } from "sonner"

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-[#1C1638]">{value}</span>
    </div>
  )
}

export default function Configuracion() {
  const { user, logout } = useAuth()
  const { resetData, procesos, tareas, terminados } = useApp()

  const handleReset = () => {
    if (!confirm("¿Restablecer todos los datos de ejemplo? Esto eliminará cualquier cambio realizado.")) return
    resetData()
    toast.success("Datos restablecidos correctamente")
  }

  return (
    <div className="p-6 max-w-2xl mx-auto w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1C1638]">Configuración</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Perfil y ajustes del sistema</p>
      </div>

      <div className="space-y-5">
        {/* Profile */}
        <Card className="bg-white border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-[#1C1638]">
              <User size={16} className="text-[#1C1638]/60" /> Perfil de usuario
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border">
              <Avatar className="w-14 h-14">
                <AvatarFallback className="text-lg">{user?.avatar}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-[#1C1638] text-lg">{user?.nombre}</p>
                <p className="text-sm text-muted-foreground">{user?.rol}</p>
              </div>
            </div>
            <InfoRow label="Usuario" value={user?.username} />
            <InfoRow label="Rol" value={user?.rol} />
            <InfoRow label="Despacho" value="Jiménez Peláez Abogados" />
          </CardContent>
        </Card>

        {/* Stats */}
        <Card className="bg-white border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-[#1C1638]">
              <Database size={16} className="text-[#1C1638]/60" /> Resumen de datos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <InfoRow label="Procesos activos" value={procesos.length} />
            <InfoRow label="Tareas registradas" value={tareas.length} />
            <InfoRow label="Procesos terminados" value={terminados.length} />
            <InfoRow
              label="Total registros"
              value={procesos.length + tareas.length + terminados.length}
            />
          </CardContent>
        </Card>

        {/* System info */}
        <Card className="bg-white border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-[#1C1638]">
              <Info size={16} className="text-[#1C1638]/60" /> Información del sistema
            </CardTitle>
          </CardHeader>
          <CardContent>
            <InfoRow label="Aplicación" value="Emilia" />
            <InfoRow label="Versión" value="1.0.0" />
            <InfoRow label="Tecnología" value="React + Vite + shadcn/ui" />
            <InfoRow label="Base de datos" value="Supabase + localStorage" />
          </CardContent>
        </Card>

        {/* Actions */}
        <Card className="bg-white border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-[#1C1638]">
              <Shield size={16} className="text-[#1C1638]/60" /> Acciones
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-[#1C1638]">Restablecer datos de ejemplo</p>
                <p className="text-xs text-muted-foreground">Vuelve a los datos iniciales del sistema</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleReset} className="gap-2 shrink-0">
                <RotateCcw size={14} /> Restablecer
              </Button>
            </div>

            <Separator />

            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-[#1C1638]">Cerrar sesión</p>
                <p className="text-xs text-muted-foreground">Salir del sistema</p>
              </div>
              <Button variant="outline" size="sm" onClick={logout} className="gap-2 shrink-0 text-red-600 border-red-200 hover:bg-red-50">
                <LogOut size={14} /> Salir
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

import { useMemo } from "react"
import { useApp } from "../context/AppContext"
import { useAuth } from "../context/AuthContext"
import { Card, CardContent } from "./ui/card"
import { Badge } from "./ui/badge"
import { FolderOpen, CheckSquare, AlertTriangle, Archive, Clock, CalendarDays } from "lucide-react"
import { format, isPast, isWithinInterval, addDays, parseISO } from "date-fns"
import { es } from "date-fns/locale"
import { ABOGADOS } from "../data/mockData"

function estadoBadgeVariant(estado) {
  const map = {
    "Activo": "activo",
    "En proceso": "en_proceso",
    "Pendiente": "pendiente",
    "Suspendido": "suspendido",
    "Terminado": "terminado",
  }
  return map[estado] || "outline"
}

function prioridadVariant(p) {
  return { Alta: "alta", Media: "media", Baja: "baja" }[p] || "outline"
}

function StatCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <Card className="bg-white border-0 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">{label}</p>
            <p className="text-3xl font-bold text-[#1C1638]">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
          </div>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: accent ? "#C6F24E" : "hsl(251 44% 15% / 0.08)" }}
          >
            <Icon size={20} className={accent ? "text-[#1C1638]" : "text-[#1C1638]/60"} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function Dashboard({ onNavigate }) {
  const { procesos, tareas, terminados } = useApp()
  const { user } = useAuth()

  const today = new Date()
  const in30 = addDays(today, 30)

  const stats = useMemo(() => {
    const activos = procesos.filter((p) => p.estado !== "Terminado").length
    const pendientes = tareas.filter((t) => t.estado !== "Completada").length
    const urgentes = tareas.filter(
      (t) => t.prioridad === "Alta" && t.estado !== "Completada"
    ).length
    const proxVencer = procesos.filter((p) => {
      if (!p.fecha_vencimiento) return false
      const fv = parseISO(p.fecha_vencimiento)
      return isWithinInterval(fv, { start: today, end: in30 })
    }).length
    return { activos, pendientes, urgentes, proxVencer, terminados: terminados.length }
  }, [procesos, tareas, terminados])

  const proxTareas = useMemo(
    () =>
      tareas
        .filter((t) => t.estado !== "Completada" && t.fecha_vencimiento)
        .sort((a, b) => a.fecha_vencimiento.localeCompare(b.fecha_vencimiento))
        .slice(0, 5),
    [tareas]
  )

  const proxProcesos = useMemo(
    () =>
      procesos
        .filter((p) => p.fecha_vencimiento)
        .sort((a, b) => a.fecha_vencimiento.localeCompare(b.fecha_vencimiento))
        .slice(0, 4),
    [procesos]
  )

  const nombreAbogado = (username) =>
    ABOGADOS.find((a) => a.username === username)?.nombre || username

  const fechaStr = format(today, "EEEE, d 'de' MMMM yyyy", { locale: es })
  const fechaCap = fechaStr.charAt(0).toUpperCase() + fechaStr.slice(1)

  return (
    <div className="p-6 max-w-6xl mx-auto w-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1C1638]">
          Bienvenido, {user?.nombre.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{fechaCap}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={FolderOpen}
          label="Procesos activos"
          value={stats.activos}
          sub="en curso"
          accent
        />
        <StatCard
          icon={CheckSquare}
          label="Tareas pendientes"
          value={stats.pendientes}
          sub="sin completar"
        />
        <StatCard
          icon={AlertTriangle}
          label="Tareas urgentes"
          value={stats.urgentes}
          sub="prioridad alta"
        />
        <StatCard
          icon={Archive}
          label="Terminados"
          value={stats.terminados}
          sub="archivados"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Próximas tareas */}
        <Card className="bg-white border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-[#1C1638] flex items-center gap-2">
                <Clock size={16} className="text-[#1C1638]/60" />
                Tareas próximas
              </h2>
              <button
                onClick={() => onNavigate("tareas")}
                className="text-xs text-[#1C1638]/50 hover:text-[#1C1638] font-medium transition-colors"
              >
                Ver todas →
              </button>
            </div>
            {proxTareas.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sin tareas pendientes</p>
            ) : (
              <div className="space-y-2">
                {proxTareas.map((t) => {
                  const vencida = t.fecha_vencimiento && isPast(parseISO(t.fecha_vencimiento))
                  return (
                    <div
                      key={t.id}
                      className="flex items-start gap-3 p-3 rounded-lg bg-[#F2F0EB]/70 hover:bg-[#F2F0EB] transition-colors"
                    >
                      <div
                        className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${
                          t.prioridad === "Alta"
                            ? "bg-red-500"
                            : t.prioridad === "Media"
                            ? "bg-amber-500"
                            : "bg-green-500"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#1C1638] truncate">{t.titulo}</p>
                        <p className={`text-xs mt-0.5 ${vencida ? "text-red-500 font-medium" : "text-muted-foreground"}`}>
                          {vencida ? "Vencida — " : ""}
                          {t.fecha_vencimiento
                            ? format(parseISO(t.fecha_vencimiento), "d MMM yyyy", { locale: es })
                            : "Sin fecha"}
                        </p>
                      </div>
                      <Badge variant={prioridadVariant(t.prioridad)} className="shrink-0 text-[10px]">
                        {t.prioridad}
                      </Badge>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Procesos por vencer */}
        <Card className="bg-white border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-[#1C1638] flex items-center gap-2">
                <CalendarDays size={16} className="text-[#1C1638]/60" />
                Procesos — próximas fechas
              </h2>
              <button
                onClick={() => onNavigate("procesos")}
                className="text-xs text-[#1C1638]/50 hover:text-[#1C1638] font-medium transition-colors"
              >
                Ver todos →
              </button>
            </div>
            {proxProcesos.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sin procesos</p>
            ) : (
              <div className="space-y-2">
                {proxProcesos.map((p) => {
                  const vencido = p.fecha_vencimiento && isPast(parseISO(p.fecha_vencimiento))
                  const prox30 =
                    p.fecha_vencimiento &&
                    isWithinInterval(parseISO(p.fecha_vencimiento), { start: today, end: in30 })
                  return (
                    <div
                      key={p.id}
                      className="flex items-start gap-3 p-3 rounded-lg bg-[#F2F0EB]/70 hover:bg-[#F2F0EB] transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#1C1638] truncate">{p.cliente}</p>
                        <p className="text-xs font-mono text-muted-foreground mt-0.5 truncate">{p.radicado}</p>
                        <p
                          className={`text-xs mt-0.5 ${
                            vencido
                              ? "text-red-500 font-medium"
                              : prox30
                              ? "text-amber-600 font-medium"
                              : "text-muted-foreground"
                          }`}
                        >
                          Vence:{" "}
                          {p.fecha_vencimiento
                            ? format(parseISO(p.fecha_vencimiento), "d MMM yyyy", { locale: es })
                            : "—"}
                        </p>
                      </div>
                      <Badge variant={estadoBadgeVariant(p.estado)} className="shrink-0 text-[10px]">
                        {p.estado}
                      </Badge>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Vencimiento alerta */}
      {stats.proxVencer > 0 && (
        <div className="mt-4 flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <AlertTriangle size={18} className="text-amber-600 shrink-0" />
          <p className="text-sm text-amber-800 font-medium">
            {stats.proxVencer} proceso{stats.proxVencer > 1 ? "s" : ""} vence{stats.proxVencer === 1 ? "" : "n"} en los próximos 30 días
          </p>
        </div>
      )}
    </div>
  )
}

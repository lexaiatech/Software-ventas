import { useState, useMemo } from "react"
import { useApp } from "../context/AppContext"
import { Calendar } from "./ui/calendar"
import { Badge } from "./ui/badge"
import { Card, CardContent } from "./ui/card"
import { format, parseISO, isSameDay } from "date-fns"
import { es } from "date-fns/locale"
import { CalendarDays, CheckSquare, FolderOpen } from "lucide-react"

function prioridadColor(p) {
  return { Alta: "text-red-600", Media: "text-amber-600", Baja: "text-green-600" }[p] || "text-muted-foreground"
}

export default function Calendario() {
  const { tareas, procesos } = useApp()
  const [selectedDate, setSelectedDate] = useState(new Date())

  // Build a map of dates that have events
  const eventDates = useMemo(() => {
    const dates = new Set()
    tareas.forEach((t) => {
      if (t.fecha_vencimiento && t.estado !== "Completada") dates.add(t.fecha_vencimiento)
    })
    procesos.forEach((p) => {
      if (p.fecha_vencimiento) dates.add(p.fecha_vencimiento)
    })
    return dates
  }, [tareas, procesos])

  // Events for the selected day
  const dayTareas = useMemo(
    () =>
      tareas.filter(
        (t) =>
          t.fecha_vencimiento &&
          t.estado !== "Completada" &&
          isSameDay(parseISO(t.fecha_vencimiento), selectedDate)
      ),
    [tareas, selectedDate]
  )

  const dayProcesos = useMemo(
    () =>
      procesos.filter(
        (p) =>
          p.fecha_vencimiento &&
          isSameDay(parseISO(p.fecha_vencimiento), selectedDate)
      ),
    [procesos, selectedDate]
  )

  // Modifier: days with events
  const modifiers = {
    hasEvent: (date) => {
      const iso = format(date, "yyyy-MM-dd")
      return eventDates.has(iso)
    },
  }

  const modifiersClassNames = {
    hasEvent: "relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:rounded-full after:bg-[#C6F24E]",
  }

  const selectedLabel = format(selectedDate, "EEEE, d 'de' MMMM", { locale: es })
  const selectedLabelCap = selectedLabel.charAt(0).toUpperCase() + selectedLabel.slice(1)

  return (
    <div className="p-6 max-w-5xl mx-auto w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1C1638]">Calendario</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Fechas clave de tareas y procesos
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[auto,1fr] gap-6">
        {/* Calendar */}
        <Card className="bg-white border-0 shadow-sm self-start">
          <CardContent className="p-4">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(d) => d && setSelectedDate(d)}
              modifiers={modifiers}
              modifiersClassNames={modifiersClassNames}
              locale={es}
              className="rounded-md"
            />
            <div className="mt-3 flex items-center gap-2 px-2">
              <span className="w-2 h-2 rounded-full bg-[#C6F24E] inline-block" />
              <span className="text-xs text-muted-foreground">Días con eventos</span>
            </div>
          </CardContent>
        </Card>

        {/* Day events */}
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#1C1638]">{selectedLabelCap}</h2>
            <p className="text-xs text-muted-foreground">
              {dayTareas.length + dayProcesos.length === 0
                ? "Sin eventos para este día"
                : `${dayTareas.length + dayProcesos.length} evento${dayTareas.length + dayProcesos.length !== 1 ? "s" : ""}`}
            </p>
          </div>

          {/* Tareas */}
          {dayTareas.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <CheckSquare size={14} className="text-[#1C1638]/60" />
                <h3 className="text-sm font-semibold text-[#1C1638]">Tareas vencen hoy</h3>
              </div>
              <div className="space-y-2">
                {dayTareas.map((t) => (
                  <div key={t.id} className="bg-white rounded-xl border border-border p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-sm text-[#1C1638]">{t.titulo}</p>
                      <Badge
                        variant={{ Alta: "alta", Media: "media", Baja: "baja" }[t.prioridad] || "outline"}
                        className="text-[10px] shrink-0"
                      >
                        {t.prioridad}
                      </Badge>
                    </div>
                    {t.descripcion && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{t.descripcion}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Procesos */}
          {dayProcesos.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FolderOpen size={14} className="text-[#1C1638]/60" />
                <h3 className="text-sm font-semibold text-[#1C1638]">Procesos — fecha clave</h3>
              </div>
              <div className="space-y-2">
                {dayProcesos.map((p) => (
                  <div key={p.id} className="bg-white rounded-xl border border-border p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-[#1C1638] truncate">{p.cliente}</p>
                        <p className="text-xs font-mono text-muted-foreground mt-0.5">{p.radicado}</p>
                      </div>
                      <Badge
                        variant={{ Activo: "activo", "En proceso": "en_proceso", Pendiente: "pendiente", Suspendido: "suspendido" }[p.estado] || "outline"}
                        className="text-[10px] shrink-0"
                      >
                        {p.estado}
                      </Badge>
                    </div>
                    {p.juzgado && (
                      <p className="text-xs text-muted-foreground mt-2">{p.juzgado}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {dayTareas.length === 0 && dayProcesos.length === 0 && (
            <div className="bg-white rounded-xl border border-dashed border-border p-8 text-center">
              <CalendarDays size={32} className="mx-auto text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground">
                No hay tareas ni procesos con vencimiento en este día
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Los días con eventos tienen un punto verde debajo
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

import { useState, useMemo } from "react"
import { useApp } from "../../context/AppContext"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../ui/select"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import TareaModal from "./TareaModal"
import { Plus, Search, MoreVertical, Pencil, CheckCheck, Trash2, X, CheckSquare } from "lucide-react"
import { format, parseISO, isPast } from "date-fns"
import { es } from "date-fns/locale"
import { PRIORIDADES, ESTADOS_TAREA, ABOGADOS } from "../../data/mockData"
import { toast } from "sonner"
import { cn } from "../../lib/utils"

function prioridadVariant(p) {
  return { Alta: "alta", Media: "media", Baja: "baja" }[p] || "outline"
}

function estadoVariant(e) {
  return { Pendiente: "pendiente", "En progreso": "en_progreso", Completada: "completada" }[e] || "outline"
}

function PrioridadDot({ prioridad }) {
  const colors = { Alta: "bg-red-500", Media: "bg-amber-500", Baja: "bg-green-500" }
  return <span className={`inline-block w-2 h-2 rounded-full ${colors[prioridad] || "bg-gray-400"}`} />
}

function TareaCard({ tarea, proceso, onEdit, onDelete, onToggleCompletada }) {
  const vencida = tarea.fecha_vencimiento && isPast(parseISO(tarea.fecha_vencimiento)) && tarea.estado !== "Completada"
  const nombreAbogado = ABOGADOS.find((a) => a.username === tarea.asignado_a)?.nombre || tarea.asignado_a

  return (
    <div
      className={cn(
        "bg-white rounded-xl border p-4 transition-all hover:shadow-sm",
        tarea.estado === "Completada"
          ? "border-emerald-100 opacity-70"
          : vencida
          ? "border-red-200"
          : "border-border"
      )}
    >
      <div className="flex items-start gap-3">
        {/* Priority indicator */}
        <div className="mt-1">
          <PrioridadDot prioridad={tarea.prioridad} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p
              className={cn(
                "font-medium text-sm text-[#1C1638]",
                tarea.estado === "Completada" && "line-through text-muted-foreground"
              )}
            >
              {tarea.titulo}
            </p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 -mt-0.5">
                  <MoreVertical size={14} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {tarea.estado !== "Completada" && (
                  <DropdownMenuItem onClick={() => onToggleCompletada(tarea)}>
                    <CheckCheck size={14} className="mr-2 text-emerald-600" /> Marcar completada
                  </DropdownMenuItem>
                )}
                {tarea.estado === "Completada" && (
                  <DropdownMenuItem onClick={() => onToggleCompletada(tarea)}>
                    <CheckSquare size={14} className="mr-2" /> Marcar pendiente
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => onEdit(tarea)}>
                  <Pencil size={14} className="mr-2" /> Editar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-red-600 focus:text-red-700"
                  onClick={() => onDelete(tarea)}
                >
                  <Trash2 size={14} className="mr-2" /> Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {tarea.descripcion && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{tarea.descripcion}</p>
          )}

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <Badge variant={prioridadVariant(tarea.prioridad)} className="text-[10px]">
              {tarea.prioridad}
            </Badge>
            <Badge variant={estadoVariant(tarea.estado)} className="text-[10px]">
              {tarea.estado}
            </Badge>

            {tarea.fecha_vencimiento && (
              <span className={cn("text-[10px] font-mono", vencida ? "text-red-500 font-semibold" : "text-muted-foreground")}>
                {vencida ? "⚠ " : ""}
                {format(parseISO(tarea.fecha_vencimiento), "d MMM yyyy", { locale: es })}
              </span>
            )}

            <span className="text-[10px] text-muted-foreground ml-auto">
              {nombreAbogado}
            </span>
          </div>

          {proceso && (
            <div className="mt-2 text-[10px] text-muted-foreground bg-[#F2F0EB] rounded-md px-2 py-1 font-mono truncate">
              {proceso.cliente} · {proceso.radicado}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Tareas() {
  const { tareas, procesos, addTarea, updateTarea, deleteTarea } = useApp()
  const [search, setSearch] = useState("")
  const [filtroEstado, setFiltroEstado] = useState("todos")
  const [filtroPrioridad, setFiltroPrioridad] = useState("todas")
  const [filtroAbogado, setFiltroAbogado] = useState("todos")
  const [modalOpen, setModalOpen] = useState(false)
  const [editando, setEditando] = useState(null)

  const filtered = useMemo(() => {
    let list = tareas
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((t) => t.titulo?.toLowerCase().includes(q) || t.descripcion?.toLowerCase().includes(q))
    }
    if (filtroEstado !== "todos") list = list.filter((t) => t.estado === filtroEstado)
    if (filtroPrioridad !== "todas") list = list.filter((t) => t.prioridad === filtroPrioridad)
    if (filtroAbogado !== "todos") list = list.filter((t) => t.asignado_a === filtroAbogado)
    return list
  }, [tareas, search, filtroEstado, filtroPrioridad, filtroAbogado])

  const grouped = useMemo(() => {
    const pendientes = filtered.filter((t) => t.estado === "Pendiente")
    const enProgreso = filtered.filter((t) => t.estado === "En progreso")
    const completadas = filtered.filter((t) => t.estado === "Completada")
    return { pendientes, enProgreso, completadas }
  }, [filtered])

  const handleSave = async (data) => {
    if (editando) {
      await updateTarea(editando.id, data)
      toast.success("Tarea actualizada")
    } else {
      await addTarea(data)
      toast.success("Tarea creada")
    }
    setEditando(null)
  }

  const handleEdit = (t) => { setEditando(t); setModalOpen(true) }

  const handleDelete = async (t) => {
    if (!confirm(`¿Eliminar la tarea "${t.titulo}"?`)) return
    await deleteTarea(t.id)
    toast.success("Tarea eliminada")
  }

  const handleToggle = async (t) => {
    const nuevoEstado = t.estado === "Completada" ? "Pendiente" : "Completada"
    await updateTarea(t.id, { estado: nuevoEstado })
    toast.success(nuevoEstado === "Completada" ? "Tarea completada ✓" : "Tarea reabierta")
  }

  const getProcess = (id) => procesos.find((p) => p.id === id)

  const hasFilters = filtroEstado !== "todos" || filtroPrioridad !== "todas" || filtroAbogado !== "todos" || search

  function Columna({ titulo, tareas: list, color }) {
    return (
      <div className="flex-1 min-w-0">
        <div className={`flex items-center gap-2 mb-3 px-1`}>
          <div className={`w-2 h-2 rounded-full ${color}`} />
          <h3 className="font-semibold text-sm text-[#1C1638]">{titulo}</h3>
          <span className="text-xs text-muted-foreground bg-muted rounded-full px-2 py-0.5">
            {list.length}
          </span>
        </div>
        <div className="space-y-3">
          {list.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8 bg-white/60 rounded-xl border border-dashed border-border">
              Sin tareas
            </p>
          ) : (
            list.map((t) => (
              <TareaCard
                key={t.id}
                tarea={t}
                proceso={t.proceso_id ? getProcess(t.proceso_id) : null}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleCompletada={handleToggle}
              />
            ))
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1638]">Tareas</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {tareas.filter((t) => t.estado !== "Completada").length} pendiente{tareas.filter((t) => t.estado !== "Completada").length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          variant="lime"
          onClick={() => { setEditando(null); setModalOpen(true) }}
          className="gap-2"
        >
          <Plus size={16} />
          Nueva tarea
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-border p-4 mb-6">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar tareas..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Select value={filtroEstado} onValueChange={setFiltroEstado}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              {ESTADOS_TAREA.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={filtroPrioridad} onValueChange={setFiltroPrioridad}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Prioridad" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas</SelectItem>
              {PRIORIDADES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={filtroAbogado} onValueChange={setFiltroAbogado}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Abogado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              {ABOGADOS.map((a) => (
                <SelectItem key={a.username} value={a.username}>{a.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("")
                setFiltroEstado("todos")
                setFiltroPrioridad("todas")
                setFiltroAbogado("todos")
              }}
              className="gap-1 text-muted-foreground"
            >
              <X size={14} /> Limpiar
            </Button>
          )}
        </div>
      </div>

      {/* Kanban-style columns */}
      <div className="flex gap-5 overflow-x-auto pb-4">
        <Columna titulo="Pendiente" tareas={grouped.pendientes} color="bg-amber-400" />
        <Columna titulo="En progreso" tareas={grouped.enProgreso} color="bg-blue-400" />
        <Columna titulo="Completada" tareas={grouped.completadas} color="bg-emerald-400" />
      </div>

      <TareaModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        tarea={editando}
        procesos={procesos}
        onSave={handleSave}
      />
    </div>
  )
}

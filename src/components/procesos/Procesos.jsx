import { useState, useMemo } from "react"
import { useApp } from "../../context/AppContext"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../ui/table"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../ui/select"
import ProcesoModal from "./ProcesoModal"
import MoverTerminadoModal from "./MoverTerminadoModal"
import { Plus, Search, MoreVertical, Pencil, Archive, Trash2, X } from "lucide-react"
import { format, parseISO, isPast, isWithinInterval, addDays } from "date-fns"
import { es } from "date-fns/locale"
import { TIPOS_PROCESO, ESTADOS_PROCESO, ABOGADOS } from "../../data/mockData"
import { toast } from "sonner"

function estadoBadgeVariant(estado) {
  const map = { Activo: "activo", "En proceso": "en_proceso", Pendiente: "pendiente", Suspendido: "suspendido" }
  return map[estado] || "outline"
}

function tipoBadgeVariant(tipo) {
  const map = {
    Civil: "outline",
    Penal: "outline",
    Laboral: "outline",
    Familia: "outline",
    Comercial: "outline",
    Administrativo: "outline",
    Constitucional: "outline",
  }
  return "outline"
}

function FechaVencimiento({ fecha }) {
  if (!fecha) return <span className="text-muted-foreground">—</span>
  const d = parseISO(fecha)
  const vencida = isPast(d)
  const prox = isWithinInterval(d, { start: new Date(), end: addDays(new Date(), 30) })
  return (
    <span
      className={`text-sm font-mono ${
        vencida ? "text-red-600 font-semibold" : prox ? "text-amber-600 font-semibold" : "text-muted-foreground"
      }`}
    >
      {format(d, "dd/MM/yyyy")}
    </span>
  )
}

export default function Procesos() {
  const { procesos, addProceso, updateProceso, deleteProceso, moverATerminados } = useApp()
  const [search, setSearch] = useState("")
  const [filtroTipo, setFiltroTipo] = useState("todos")
  const [filtroEstado, setFiltroEstado] = useState("todos")
  const [filtroAbogado, setFiltroAbogado] = useState("todos")
  const [modalOpen, setModalOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [moverModal, setMoverModal] = useState(false)
  const [procesoAMover, setProcesoAMover] = useState(null)

  const filtered = useMemo(() => {
    let list = procesos
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (p) =>
          p.radicado?.toLowerCase().includes(q) ||
          p.cliente?.toLowerCase().includes(q) ||
          p.juzgado?.toLowerCase().includes(q)
      )
    }
    if (filtroTipo !== "todos") list = list.filter((p) => p.tipo === filtroTipo)
    if (filtroEstado !== "todos") list = list.filter((p) => p.estado === filtroEstado)
    if (filtroAbogado !== "todos") list = list.filter((p) => p.abogado === filtroAbogado)
    return list
  }, [procesos, search, filtroTipo, filtroEstado, filtroAbogado])

  const handleSave = async (data) => {
    if (editando) {
      await updateProceso(editando.id, data)
      toast.success("Proceso actualizado")
    } else {
      await addProceso(data)
      toast.success("Proceso creado")
    }
    setEditando(null)
  }

  const handleEdit = (p) => { setEditando(p); setModalOpen(true) }

  const handleDelete = async (p) => {
    if (!confirm(`¿Eliminar el proceso de "${p.cliente}"?`)) return
    await deleteProceso(p.id)
    toast.success("Proceso eliminado")
  }

  const handleMoverClick = (p) => { setProcesoAMover(p); setMoverModal(true) }

  const handleMoverConfirm = async (resultado, notas) => {
    await moverATerminados(procesoAMover, resultado, notas)
    toast.success("Proceso movido a terminados")
    setProcesoAMover(null)
  }

  const nombreAbogado = (u) => ABOGADOS.find((a) => a.username === u)?.nombre || u

  const hasFilters = filtroTipo !== "todos" || filtroEstado !== "todos" || filtroAbogado !== "todos" || search

  return (
    <div className="p-6 max-w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1638]">Procesos</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {filtered.length} proceso{filtered.length !== 1 ? "s" : ""} activo{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          variant="lime"
          onClick={() => { setEditando(null); setModalOpen(true) }}
          className="gap-2"
        >
          <Plus size={16} />
          Nuevo proceso
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-border p-4 mb-4">
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por radicado, cliente, juzgado..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Select value={filtroTipo} onValueChange={setFiltroTipo}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los tipos</SelectItem>
              {TIPOS_PROCESO.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={filtroEstado} onValueChange={setFiltroEstado}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los estados</SelectItem>
              {ESTADOS_PROCESO.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={filtroAbogado} onValueChange={setFiltroAbogado}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Abogado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los abogados</SelectItem>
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
                setFiltroTipo("todos")
                setFiltroEstado("todos")
                setFiltroAbogado("todos")
              }}
              className="gap-1 text-muted-foreground"
            >
              <X size={14} /> Limpiar
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#F2F0EB]/60 hover:bg-[#F2F0EB]/60">
              <TableHead>Radicado</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Vencimiento</TableHead>
              <TableHead>Abogado</TableHead>
              <TableHead>Juzgado</TableHead>
              <TableHead className="text-right">Honorarios</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                  No se encontraron procesos
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <span className="font-mono text-xs text-[#1C1638]/70">{p.radicado}</span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-[#1C1638] text-sm">{p.cliente}</p>
                      {p.ciudad && (
                        <p className="text-xs text-muted-foreground">{p.ciudad}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs font-medium">{p.tipo}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={estadoBadgeVariant(p.estado)} className="text-xs">
                      {p.estado}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <FechaVencimiento fecha={p.fecha_vencimiento} />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{nombreAbogado(p.abogado)}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground max-w-[160px] block truncate">
                      {p.juzgado || "—"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-sm font-mono text-muted-foreground">
                      {p.honorarios
                        ? `$${Number(p.honorarios).toLocaleString("es-CO")}`
                        : "—"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical size={15} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(p)}>
                          <Pencil size={14} className="mr-2" /> Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleMoverClick(p)}>
                          <Archive size={14} className="mr-2" /> Mover a terminados
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-red-600 focus:text-red-700"
                          onClick={() => handleDelete(p)}
                        >
                          <Trash2 size={14} className="mr-2" /> Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ProcesoModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        proceso={editando}
        onSave={handleSave}
      />

      <MoverTerminadoModal
        open={moverModal}
        onOpenChange={setMoverModal}
        proceso={procesoAMover}
        onConfirm={handleMoverConfirm}
      />
    </div>
  )
}

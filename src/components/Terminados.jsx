import { useState, useMemo } from "react"
import { useApp } from "../context/AppContext"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "./ui/table"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "./ui/dropdown-menu"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "./ui/select"
import { Search, MoreVertical, RotateCcw, Trash2, X } from "lucide-react"
import { format, parseISO } from "date-fns"
import { es } from "date-fns/locale"
import { TIPOS_PROCESO, ABOGADOS } from "../data/mockData"
import { toast } from "sonner"

function resultadoVariant(r) {
  const map = { Favorable: "favorable", Desfavorable: "desfavorable", Conciliación: "conciliacion" }
  return map[r] || "terminado"
}

function TipoTag({ tipo }) {
  const colors = {
    Civil: "bg-blue-50 text-blue-700",
    Penal: "bg-red-50 text-red-700",
    Laboral: "bg-purple-50 text-purple-700",
    Familia: "bg-pink-50 text-pink-700",
    Comercial: "bg-orange-50 text-orange-700",
    Administrativo: "bg-teal-50 text-teal-700",
    Constitucional: "bg-indigo-50 text-indigo-700",
  }
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${colors[tipo] || "bg-gray-100 text-gray-700"}`}>
      {tipo}
    </span>
  )
}

export default function Terminados() {
  const { terminados, reactivarProceso, deleteTerminado } = useApp()
  const [search, setSearch] = useState("")
  const [filtroTipo, setFiltroTipo] = useState("todos")
  const [filtroResultado, setFiltroResultado] = useState("todos")

  const RESULTADOS = ["Favorable", "Desfavorable", "Conciliación", "Desistimiento", "Archivo"]

  const filtered = useMemo(() => {
    let list = terminados
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (p) =>
          p.radicado?.toLowerCase().includes(q) ||
          p.cliente?.toLowerCase().includes(q)
      )
    }
    if (filtroTipo !== "todos") list = list.filter((p) => p.tipo === filtroTipo)
    if (filtroResultado !== "todos") list = list.filter((p) => p.resultado === filtroResultado)
    return list
  }, [terminados, search, filtroTipo, filtroResultado])

  const handleReactivar = async (t) => {
    if (!confirm(`¿Reactivar el proceso de "${t.cliente}"?`)) return
    await reactivarProceso(t)
    toast.success("Proceso reactivado")
  }

  const handleDelete = async (t) => {
    if (!confirm(`¿Eliminar definitivamente el proceso de "${t.cliente}"?`)) return
    await deleteTerminado(t.id)
    toast.success("Proceso eliminado del archivo")
  }

  const nombreAbogado = (u) => ABOGADOS.find((a) => a.username === u)?.nombre || u

  const hasFilters = filtroTipo !== "todos" || filtroResultado !== "todos" || search

  const stats = useMemo(() => {
    const total = terminados.length
    const favorables = terminados.filter((t) => t.resultado === "Favorable").length
    const conciliaciones = terminados.filter((t) => t.resultado === "Conciliación").length
    return { total, favorables, conciliaciones }
  }, [terminados])

  return (
    <div className="p-6 max-w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1638]">Terminados</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Archivo de procesos cerrados
          </p>
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total archivados", value: stats.total },
          { label: "Resultados favorables", value: stats.favorables },
          { label: "Conciliaciones", value: stats.conciliaciones },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-border p-4 text-center">
            <p className="text-2xl font-bold text-[#1C1638]">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-border p-4 mb-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por radicado, cliente..."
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

          <Select value={filtroResultado} onValueChange={setFiltroResultado}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Resultado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los resultados</SelectItem>
              {RESULTADOS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>

          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setSearch(""); setFiltroTipo("todos"); setFiltroResultado("todos") }}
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
              <TableHead>Resultado</TableHead>
              <TableHead>F. Inicio</TableHead>
              <TableHead>F. Cierre</TableHead>
              <TableHead>Abogado</TableHead>
              <TableHead className="text-right">Honorarios</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                  No se encontraron procesos terminados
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
                      {p.ciudad && <p className="text-xs text-muted-foreground">{p.ciudad}</p>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <TipoTag tipo={p.tipo} />
                  </TableCell>
                  <TableCell>
                    {p.resultado ? (
                      <Badge variant={resultadoVariant(p.resultado)} className="text-xs">
                        {p.resultado}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground font-mono">
                      {p.fecha_inicio ? format(parseISO(p.fecha_inicio), "dd/MM/yyyy") : "—"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-mono text-[#1C1638]/70">
                      {p.fecha_terminacion ? format(parseISO(p.fecha_terminacion), "dd/MM/yyyy") : "—"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{nombreAbogado(p.abogado)}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-sm font-mono text-muted-foreground">
                      {p.honorarios ? `$${Number(p.honorarios).toLocaleString("es-CO")}` : "—"}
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
                        <DropdownMenuItem onClick={() => handleReactivar(p)}>
                          <RotateCcw size={14} className="mr-2 text-emerald-600" /> Reactivar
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
    </div>
  )
}

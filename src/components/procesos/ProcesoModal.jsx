import { useState, useEffect } from "react"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "../ui/dialog"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Textarea } from "../ui/textarea"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../ui/select"
import { TIPOS_PROCESO, ESTADOS_PROCESO, ABOGADOS } from "../../data/mockData"

const EMPTY = {
  radicado: "",
  cliente: "",
  tipo: "",
  estado: "Activo",
  fecha_inicio: "",
  fecha_vencimiento: "",
  abogado: "",
  juzgado: "",
  ciudad: "",
  descripcion: "",
  honorarios: "",
  notas: "",
}

export default function ProcesoModal({ open, onOpenChange, proceso, onSave }) {
  const isEdit = !!proceso
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      setForm(
        proceso
          ? { ...proceso, honorarios: proceso.honorarios?.toString() || "" }
          : EMPTY
      )
      setErrors({})
    }
  }, [open, proceso])

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  const validate = () => {
    const e = {}
    if (!form.radicado.trim()) e.radicado = "Requerido"
    if (!form.cliente.trim()) e.cliente = "Requerido"
    if (!form.tipo) e.tipo = "Requerido"
    if (!form.estado) e.estado = "Requerido"
    if (!form.abogado) e.abogado = "Requerido"
    return e
  }

  const handleSave = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    onSave({
      ...form,
      honorarios: form.honorarios ? Number(form.honorarios) : 0,
    })
    onOpenChange(false)
  }

  const field = (label, key, opts = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={key}>{label}</Label>
      <Input
        id={key}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        className={errors[key] ? "border-red-400" : ""}
        {...opts}
      />
      {errors[key] && <p className="text-xs text-red-500">{errors[key]}</p>}
    </div>
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar proceso" : "Nuevo proceso"}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
          {field("Radicado", "radicado", { placeholder: "11001-31-03-001-2024-00001", className: "font-mono text-sm" })}
          {field("Cliente", "cliente", { placeholder: "Nombre del cliente" })}

          {/* Tipo */}
          <div className="space-y-1.5">
            <Label>Tipo de proceso</Label>
            <Select value={form.tipo} onValueChange={(v) => set("tipo", v)}>
              <SelectTrigger className={errors.tipo ? "border-red-400" : ""}>
                <SelectValue placeholder="Seleccionar tipo" />
              </SelectTrigger>
              <SelectContent>
                {TIPOS_PROCESO.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
            {errors.tipo && <p className="text-xs text-red-500">{errors.tipo}</p>}
          </div>

          {/* Estado */}
          <div className="space-y-1.5">
            <Label>Estado</Label>
            <Select value={form.estado} onValueChange={(v) => set("estado", v)}>
              <SelectTrigger className={errors.estado ? "border-red-400" : ""}>
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                {ESTADOS_PROCESO.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {field("Fecha de inicio", "fecha_inicio", { type: "date" })}
          {field("Fecha de vencimiento", "fecha_vencimiento", { type: "date" })}

          {/* Abogado */}
          <div className="space-y-1.5">
            <Label>Abogado responsable</Label>
            <Select value={form.abogado} onValueChange={(v) => set("abogado", v)}>
              <SelectTrigger className={errors.abogado ? "border-red-400" : ""}>
                <SelectValue placeholder="Seleccionar abogado" />
              </SelectTrigger>
              <SelectContent>
                {ABOGADOS.map((a) => (
                  <SelectItem key={a.username} value={a.username}>{a.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.abogado && <p className="text-xs text-red-500">{errors.abogado}</p>}
          </div>

          {field("Honorarios (COP)", "honorarios", { type: "number", placeholder: "0" })}
          {field("Juzgado", "juzgado", { placeholder: "Juzgado 1 Civil del Circuito" })}
          {field("Ciudad", "ciudad", { placeholder: "Bogotá D.C." })}

          {/* Descripción — full width */}
          <div className="sm:col-span-2 space-y-1.5">
            <Label>Descripción del proceso</Label>
            <Textarea
              value={form.descripcion}
              onChange={(e) => set("descripcion", e.target.value)}
              placeholder="Descripción del caso..."
              className="min-h-[80px]"
            />
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <Label>Notas internas</Label>
            <Textarea
              value={form.notas}
              onChange={(e) => set("notas", e.target.value)}
              placeholder="Notas, observaciones..."
              className="min-h-[60px]"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button variant="lime" onClick={handleSave}>
            {isEdit ? "Guardar cambios" : "Crear proceso"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

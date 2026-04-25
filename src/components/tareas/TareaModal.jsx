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
import { PRIORIDADES, ESTADOS_TAREA, ABOGADOS } from "../../data/mockData"

const EMPTY = {
  titulo: "",
  descripcion: "",
  proceso_id: "",
  asignado_a: "",
  prioridad: "Media",
  estado: "Pendiente",
  fecha_vencimiento: "",
}

export default function TareaModal({ open, onOpenChange, tarea, procesos, onSave }) {
  const isEdit = !!tarea
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      setForm(tarea ? { ...tarea, proceso_id: tarea.proceso_id?.toString() || "" } : EMPTY)
      setErrors({})
    }
  }, [open, tarea])

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  const validate = () => {
    const e = {}
    if (!form.titulo.trim()) e.titulo = "Requerido"
    if (!form.asignado_a) e.asignado_a = "Requerido"
    return e
  }

  const handleSave = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    onSave({
      ...form,
      proceso_id: form.proceso_id ? Number(form.proceso_id) : null,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar tarea" : "Nueva tarea"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Título */}
          <div className="space-y-1.5">
            <Label htmlFor="titulo">Título de la tarea</Label>
            <Input
              id="titulo"
              value={form.titulo}
              onChange={(e) => set("titulo", e.target.value)}
              placeholder="Ej: Preparar escrito de demanda"
              className={errors.titulo ? "border-red-400" : ""}
            />
            {errors.titulo && <p className="text-xs text-red-500">{errors.titulo}</p>}
          </div>

          {/* Descripción */}
          <div className="space-y-1.5">
            <Label>Descripción</Label>
            <Textarea
              value={form.descripcion}
              onChange={(e) => set("descripcion", e.target.value)}
              placeholder="Descripción detallada de la tarea..."
              className="min-h-[80px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Prioridad */}
            <div className="space-y-1.5">
              <Label>Prioridad</Label>
              <Select value={form.prioridad} onValueChange={(v) => set("prioridad", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORIDADES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {/* Estado */}
            <div className="space-y-1.5">
              <Label>Estado</Label>
              <Select value={form.estado} onValueChange={(v) => set("estado", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ESTADOS_TAREA.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Asignado a */}
            <div className="space-y-1.5">
              <Label>Asignado a</Label>
              <Select value={form.asignado_a} onValueChange={(v) => set("asignado_a", v)}>
                <SelectTrigger className={errors.asignado_a ? "border-red-400" : ""}>
                  <SelectValue placeholder="Seleccionar" />
                </SelectTrigger>
                <SelectContent>
                  {ABOGADOS.map((a) => (
                    <SelectItem key={a.username} value={a.username}>{a.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.asignado_a && <p className="text-xs text-red-500">{errors.asignado_a}</p>}
            </div>

            {/* Fecha vencimiento */}
            <div className="space-y-1.5">
              <Label>Fecha límite</Label>
              <Input
                type="date"
                value={form.fecha_vencimiento}
                onChange={(e) => set("fecha_vencimiento", e.target.value)}
              />
            </div>
          </div>

          {/* Proceso vinculado */}
          <div className="space-y-1.5">
            <Label>Proceso vinculado (opcional)</Label>
            <Select
              value={form.proceso_id || "ninguno"}
              onValueChange={(v) => set("proceso_id", v === "ninguno" ? "" : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Ninguno" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ninguno">Ninguno</SelectItem>
                {procesos.map((p) => (
                  <SelectItem key={p.id} value={p.id.toString()}>
                    {p.cliente} — {p.radicado}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button variant="lime" onClick={handleSave}>
            {isEdit ? "Guardar cambios" : "Crear tarea"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

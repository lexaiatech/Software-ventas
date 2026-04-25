import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
        outline: "text-foreground",
        // Estado proceso badges
        activo: "border-transparent bg-emerald-100 text-emerald-800",
        en_proceso: "border-transparent bg-blue-100 text-blue-800",
        pendiente: "border-transparent bg-amber-100 text-amber-800",
        suspendido: "border-transparent bg-red-100 text-red-800",
        terminado: "border-transparent bg-gray-100 text-gray-700",
        // Prioridad badges
        alta: "border-transparent bg-red-100 text-red-800",
        media: "border-transparent bg-amber-100 text-amber-800",
        baja: "border-transparent bg-green-100 text-green-800",
        // Resultado
        favorable: "border-transparent bg-emerald-100 text-emerald-800",
        conciliacion: "border-transparent bg-blue-100 text-blue-800",
        desfavorable: "border-transparent bg-red-100 text-red-800",
        // Tarea estado
        completada: "border-transparent bg-emerald-100 text-emerald-800",
        en_progreso: "border-transparent bg-blue-100 text-blue-800",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({ className, variant, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }

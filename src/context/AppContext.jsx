import { createContext, useContext, useState, useEffect, useCallback } from "react"
import { supabase } from "../lib/supabase"
import { mockProcesos, mockTareas, mockTerminados } from "../data/mockData"

const AppContext = createContext(null)

const load = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

export function AppProvider({ children }) {
  const [procesos, setProcesos] = useState(() => load("emilia_procesos", mockProcesos))
  const [tareas, setTareas] = useState(() => load("emilia_tareas", mockTareas))
  const [terminados, setTerminados] = useState(() => load("emilia_terminados", mockTerminados))
  const [loading, setLoading] = useState(false)

  // Try to sync with Supabase on mount
  useEffect(() => {
    const syncFromSupabase = async () => {
      setLoading(true)
      try {
        const [{ data: p }, { data: t }, { data: term }] = await Promise.all([
          supabase.from("procesos").select("*").order("id", { ascending: false }),
          supabase.from("tareas").select("*").order("id", { ascending: false }),
          supabase.from("terminados").select("*").order("id", { ascending: false }),
        ])
        if (p && p.length > 0) { setProcesos(p); save("emilia_procesos", p) }
        if (t && t.length > 0) { setTareas(t); save("emilia_tareas", t) }
        if (term && term.length > 0) { setTerminados(term); save("emilia_terminados", term) }
      } catch {
        // Supabase unavailable — keep local data
      } finally {
        setLoading(false)
      }
    }
    syncFromSupabase()
  }, [])

  // Persist to localStorage
  useEffect(() => { save("emilia_procesos", procesos) }, [procesos])
  useEffect(() => { save("emilia_tareas", tareas) }, [tareas])
  useEffect(() => { save("emilia_terminados", terminados) }, [terminados])

  // ── Procesos ─────────────────────────────────────────
  const addProceso = useCallback(async (data) => {
    const nuevo = { ...data, id: Date.now() }
    setProcesos((prev) => [nuevo, ...prev])
    try { await supabase.from("procesos").insert([nuevo]) } catch {}
    return nuevo
  }, [])

  const updateProceso = useCallback(async (id, data) => {
    setProcesos((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)))
    try { await supabase.from("procesos").update(data).eq("id", id) } catch {}
  }, [])

  const deleteProceso = useCallback(async (id) => {
    setProcesos((prev) => prev.filter((p) => p.id !== id))
    try { await supabase.from("procesos").delete().eq("id", id) } catch {}
  }, [])

  const moverATerminados = useCallback(async (proceso, resultado, notas) => {
    const terminado = {
      ...proceso,
      estado: "Terminado",
      fecha_terminacion: new Date().toISOString().split("T")[0],
      resultado,
      notas: notas || proceso.notas,
    }
    setTerminados((prev) => [terminado, ...prev])
    setProcesos((prev) => prev.filter((p) => p.id !== proceso.id))
    try {
      await supabase.from("terminados").insert([terminado])
      await supabase.from("procesos").delete().eq("id", proceso.id)
    } catch {}
  }, [])

  // ── Tareas ────────────────────────────────────────────
  const addTarea = useCallback(async (data) => {
    const nueva = { ...data, id: Date.now(), fecha_creacion: new Date().toISOString().split("T")[0] }
    setTareas((prev) => [nueva, ...prev])
    try { await supabase.from("tareas").insert([nueva]) } catch {}
    return nueva
  }, [])

  const updateTarea = useCallback(async (id, data) => {
    setTareas((prev) => prev.map((t) => (t.id === id ? { ...t, ...data } : t)))
    try { await supabase.from("tareas").update(data).eq("id", id) } catch {}
  }, [])

  const deleteTarea = useCallback(async (id) => {
    setTareas((prev) => prev.filter((t) => t.id !== id))
    try { await supabase.from("tareas").delete().eq("id", id) } catch {}
  }, [])

  // ── Terminados ────────────────────────────────────────
  const reactivarProceso = useCallback(async (terminado) => {
    const { fecha_terminacion, resultado, ...proceso } = terminado
    const reactivado = { ...proceso, estado: "Activo" }
    setProcesos((prev) => [reactivado, ...prev])
    setTerminados((prev) => prev.filter((t) => t.id !== terminado.id))
    try {
      await supabase.from("procesos").insert([reactivado])
      await supabase.from("terminados").delete().eq("id", terminado.id)
    } catch {}
  }, [])

  const deleteTerminado = useCallback(async (id) => {
    setTerminados((prev) => prev.filter((t) => t.id !== id))
    try { await supabase.from("terminados").delete().eq("id", id) } catch {}
  }, [])

  const resetData = () => {
    setProcesos(mockProcesos)
    setTareas(mockTareas)
    setTerminados(mockTerminados)
    save("emilia_procesos", mockProcesos)
    save("emilia_tareas", mockTareas)
    save("emilia_terminados", mockTerminados)
  }

  return (
    <AppContext.Provider
      value={{
        procesos, tareas, terminados, loading,
        addProceso, updateProceso, deleteProceso, moverATerminados,
        addTarea, updateTarea, deleteTarea,
        reactivarProceso, deleteTerminado,
        resetData,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)

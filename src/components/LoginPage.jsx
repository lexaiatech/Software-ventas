import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Label } from "./ui/label"

function TriangleLogo({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="28,4 52,50 4,50" fill="#C6F24E" />
      <polygon points="28,14 44,46 12,46" fill="#1C1638" />
    </svg>
  )
}

export default function LoginPage() {
  const { login } = useAuth()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    await new Promise((r) => setTimeout(r, 400))
    const result = login(username.trim(), password)
    setLoading(false)
    if (!result.success) {
      setError(result.error)
    }
  }

  return (
    <div className="min-h-screen bg-[#F2F0EB] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo & firm name */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <TriangleLogo />
          </div>
          <h1 className="text-3xl font-bold text-[#1C1638] tracking-tight">Emilia</h1>
          <p className="text-sm text-[#1C1638]/60 mt-1 font-medium">
            Jiménez Peláez Abogados
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-border p-8">
          <h2 className="text-lg font-semibold text-[#1C1638] mb-6">Iniciar sesión</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="username">Usuario</Label>
              <Input
                id="username"
                type="text"
                placeholder="usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <p className="text-sm text-destructive font-medium bg-red-50 border border-red-100 rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="lime"
              className="w-full mt-2 h-10 font-semibold"
              disabled={loading}
            >
              {loading ? "Ingresando…" : "Ingresar"}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-[#1C1638]/40 mt-6">
          Sistema de gestión jurídica v1.0
        </p>
      </div>
    </div>
  )
}

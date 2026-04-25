import { createContext, useContext, useState } from "react"
import { USUARIOS } from "../data/mockData"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("emilia_user")
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const login = (username, password) => {
    const found = USUARIOS.find(
      (u) => u.username === username && u.password === password
    )
    if (found) {
      const userInfo = {
        username: found.username,
        nombre: found.nombre,
        rol: found.rol,
        avatar: found.avatar,
      }
      localStorage.setItem("emilia_user", JSON.stringify(userInfo))
      setUser(userInfo)
      return { success: true }
    }
    return { success: false, error: "Usuario o contraseña incorrectos" }
  }

  const logout = () => {
    localStorage.removeItem("emilia_user")
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

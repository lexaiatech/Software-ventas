import { createContext, useContext, useState, useEffect } from "react";
import { clientesIniciales, pedidosIniciales, productosIniciales } from "../data/mockData";

const AppContext = createContext(null);

const load = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

export function AppProvider({ children }) {
  const [clientes, setClientes] = useState(() => load("clientes", clientesIniciales));
  const [pedidos, setPedidos] = useState(() => load("pedidos", pedidosIniciales));
  const [productos] = useState(() => load("productos", productosIniciales));

  useEffect(() => { localStorage.setItem("clientes", JSON.stringify(clientes)); }, [clientes]);
  useEffect(() => { localStorage.setItem("pedidos", JSON.stringify(pedidos)); }, [pedidos]);

  const agregarCliente = (data) => {
    const nuevo = { ...data, id: Date.now(), fecha_creacion: new Date().toISOString().split("T")[0] };
    setClientes((prev) => [nuevo, ...prev]);
    return nuevo;
  };

  const actualizarCliente = (id, data) => {
    setClientes((prev) => prev.map((c) => (c.id === id ? { ...c, ...data } : c)));
  };

  const eliminarCliente = (id) => {
    setClientes((prev) => prev.filter((c) => c.id !== id));
  };

  const agregarPedido = (data) => {
    const nuevo = { ...data, id: Date.now(), fecha: new Date().toISOString().split("T")[0] };
    setPedidos((prev) => [nuevo, ...prev]);
    return nuevo;
  };

  const actualizarEstadoPedido = (id, estado) => {
    setPedidos((prev) => prev.map((p) => (p.id === id ? { ...p, estado } : p)));
  };

  const getClienteById = (id) => clientes.find((c) => c.id === id);
  const getProductoById = (id) => productos.find((p) => p.id === id);
  const getPedidosByCliente = (clienteId) =>
    pedidos.filter((p) => p.cliente_id === clienteId).sort((a, b) => b.fecha.localeCompare(a.fecha));

  return (
    <AppContext.Provider
      value={{
        clientes, pedidos, productos,
        agregarCliente, actualizarCliente, eliminarCliente,
        agregarPedido, actualizarEstadoPedido,
        getClienteById, getProductoById, getPedidosByCliente,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);

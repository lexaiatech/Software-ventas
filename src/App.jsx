import { useState } from "react";
import { AppProvider } from "./context/AppContext";
import BottomNav from "./components/BottomNav";
import BuscarCliente from "./components/BuscarCliente";
import PerfilCliente from "./components/PerfilCliente";
import NuevoPedido from "./components/NuevoPedido";
import HistorialCliente from "./components/HistorialCliente";
import ListaClientes from "./components/ListaClientes";
import ListaPedidos from "./components/ListaPedidos";
import ListaProductos from "./components/ListaProductos";
import FormCliente from "./components/FormCliente";

function AppInner() {
  const [tabActiva, setTabActiva] = useState("pedidos");
  const [pila, setPila] = useState([]);

  const push = (pantalla) => setPila((prev) => [...prev, pantalla]);
  const pop = () => setPila((prev) => prev.slice(0, -1));
  const popAll = () => setPila([]);

  const pantalla = pila[pila.length - 1];

  const renderPantalla = () => {
    if (pantalla) {
      switch (pantalla.tipo) {
        case "perfil":
          return (
            <PerfilCliente
              cliente={pantalla.cliente}
              onBack={pop}
              onNuevoPedido={() => push({ tipo: "nuevo-pedido", cliente: pantalla.cliente })}
              onVerHistorial={() => push({ tipo: "historial", cliente: pantalla.cliente })}
              onClienteEliminado={popAll}
            />
          );
        case "nuevo-pedido":
          return (
            <NuevoPedido
              cliente={pantalla.cliente}
              onBack={pop}
              onGuardado={() => { popAll(); setTabActiva("pedidos"); }}
            />
          );
        case "historial":
          return (
            <HistorialCliente
              cliente={pantalla.cliente}
              onBack={pop}
            />
          );
        case "nuevo-cliente":
          return (
            <FormCliente
              onBack={pop}
              onGuardado={(cliente) => { pop(); push({ tipo: "perfil", cliente }); }}
            />
          );
      }
    }

    switch (tabActiva) {
      case "pedidos":
        return (
          <ListaPedidos
            onVerCliente={(cliente) => cliente && push({ tipo: "perfil", cliente })}
          />
        );
      case "clientes":
        return (
          <ListaClientes
            onSeleccionarCliente={(c) => push({ tipo: "perfil", cliente: c })}
            onNuevoCliente={() => push({ tipo: "nuevo-cliente" })}
          />
        );
      case "productos":
        return <ListaProductos />;
      case "mas":
        return <PantallaMas />;
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      <div className="app-content">{renderPantalla()}</div>
      {!pantalla && <BottomNav vista={tabActiva} setVista={setTabActiva} />}
    </div>
  );
}

function PantallaMas() {
  const resetData = () => {
    if (confirm("¿Restablecer datos de ejemplo? Esto borrará todos los cambios.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="screen screen-full">
      <div className="screen-header">
        <h2 className="screen-title">Más</h2>
      </div>
      <div className="screen-body">
        <div className="mas-card">
          <h3 className="mas-title">Sistema Agenda de Ventas</h3>
          <p className="mas-subtitle">Gestión de clientes y pedidos</p>
        </div>
        <div className="mas-section">
          <p className="section-label">Información</p>
          <div className="mas-item"><span>Versión</span><span>1.0.0</span></div>
          <div className="mas-item"><span>Tecnología</span><span>React + Vite</span></div>
        </div>
        <div className="mas-section">
          <p className="section-label">Datos</p>
          <button className="btn btn-outline btn-full" onClick={resetData}>
            Restablecer datos de ejemplo
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}

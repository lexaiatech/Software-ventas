import { useApp } from "../context/AppContext";

const iconPedidos = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
    <rect x="9" y="3" width="6" height="4" rx="1" />
    <path d="M9 12h6M9 16h4" />
  </svg>
);

const iconClientes = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const iconProductos = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
  </svg>
);

const iconMas = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" />
  </svg>
);

export default function BottomNav({ vista, setVista }) {
  const { pedidos } = useApp();
  const pendientes = pedidos.filter((p) => p.estado === "Pendiente").length;

  const tabs = [
    { id: "pedidos", label: "Pedidos", icon: iconPedidos, badge: pendientes },
    { id: "clientes", label: "Clientes", icon: iconClientes },
    { id: "productos", label: "Productos", icon: iconProductos },
    { id: "mas", label: "Más", icon: iconMas },
  ];

  return (
    <nav className="bottom-nav">
      {tabs.map((t) => (
        <button
          key={t.id}
          className={`bottom-nav-btn${vista === t.id ? " active" : ""}`}
          onClick={() => setVista(t.id)}
        >
          <span className="bottom-nav-icon">
            {t.icon}
            {t.badge > 0 && <span className="badge">{t.badge}</span>}
          </span>
          <span className="bottom-nav-label">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

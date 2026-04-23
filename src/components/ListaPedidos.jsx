import { useState } from "react";
import { useApp } from "../context/AppContext";

const ESTADOS = ["Todos", "Pendiente", "Preparado", "Entregado"];
const ESTADO_CLASE = { Pendiente: "badge-warning", Preparado: "badge-success", Entregado: "badge-neutral" };
const ESTADO_SIGUIENTE = { Pendiente: "Preparado", Preparado: "Entregado" };

export default function ListaPedidos({ onVerCliente }) {
  const { pedidos, getClienteById, getProductoById, actualizarEstadoPedido } = useApp();
  const [filtro, setFiltro] = useState("Pendiente");
  const [filtroAbierto, setFiltroAbierto] = useState(false);

  const filtrados = filtro === "Todos"
    ? pedidos
    : pedidos.filter((p) => p.estado === filtro);

  const formatFecha = (f) => {
    const [y, m, d] = f.split("-");
    return `${d}/${m}/${y}`;
  };

  const formatPrecio = (n) => `$${n.toLocaleString("es-CL")}`;

  return (
    <div className="screen screen-full">
      <div className="screen-header">
        <h2 className="screen-title">
          Pedidos {filtro !== "Todos" ? filtro + "s" : ""}
        </h2>
        <div className="header-menu-wrapper">
          <button className="btn-menu" onClick={() => setFiltroAbierto(!filtroAbierto)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 20, height: 20 }}>
              <path d="M3 6h18M7 12h10M11 18h2" />
            </svg>
          </button>
          {filtroAbierto && (
            <div className="dropdown-menu">
              {ESTADOS.map((e) => (
                <button
                  key={e}
                  className={filtro === e ? "active" : ""}
                  onClick={() => { setFiltro(e); setFiltroAbierto(false); }}
                >
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="screen-body">
        {filtrados.length === 0 && (
          <p className="empty-state">No hay pedidos {filtro !== "Todos" ? filtro.toLowerCase() + "s" : ""}</p>
        )}
        {filtrados.map((pedido) => {
          const cliente = getClienteById(pedido.cliente_id);
          const siguiente = ESTADO_SIGUIENTE[pedido.estado];
          return (
            <div className="pedido-card" key={pedido.id}>
              <div className="pedido-card-header">
                <button className="pedido-cliente-btn" onClick={() => onVerCliente(cliente)}>
                  {cliente?.nombre || "Cliente eliminado"}
                </button>
                <span className="pedido-fecha">{formatFecha(pedido.fecha)}</span>
              </div>
              <div className="pedido-items">
                {pedido.items.map((item) => {
                  const prod = getProductoById(item.producto_id);
                  return (
                    <span key={item.id} className="pedido-item-tag">
                      • {item.cantidad} {prod?.nombre || "Producto"}
                    </span>
                  );
                })}
              </div>
              <div className="pedido-card-footer">
                <span className="pedido-total">{formatPrecio(pedido.total)}</span>
                <div className="pedido-actions">
                  {siguiente && (
                    <button
                      className={`btn-estado ${ESTADO_CLASE[pedido.estado]}`}
                      onClick={() => actualizarEstadoPedido(pedido.id, siguiente)}
                    >
                      {pedido.estado}
                    </button>
                  )}
                  {!siguiente && (
                    <span className={`estado-badge ${ESTADO_CLASE[pedido.estado]}`}>
                      {pedido.estado}
                    </span>
                  )}
                </div>
              </div>
              {pedido.notas && (
                <p className="pedido-notas">📝 {pedido.notas}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

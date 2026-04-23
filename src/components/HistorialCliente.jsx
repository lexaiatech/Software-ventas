import { useApp } from "../context/AppContext";

const ESTADO_CLASE = { Pendiente: "badge-warning", Preparado: "badge-success", Entregado: "badge-neutral" };

export default function HistorialCliente({ cliente, onBack }) {
  const { getPedidosByCliente, getProductoById } = useApp();
  const historial = getPedidosByCliente(cliente.id);

  const formatFecha = (f) => {
    const [y, m, d] = f.split("-");
    return `${d}/${m}/${y}`;
  };

  const formatPrecio = (n) => `$${n.toLocaleString("es-CL")}`;

  return (
    <div className="screen">
      <div className="screen-header">
        <button className="btn-back" onClick={onBack}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
        </button>
        <h2 className="screen-title">Historial</h2>
        <div style={{ width: 32 }} />
      </div>

      <div className="screen-body">
        <p className="section-label" style={{ marginBottom: 12 }}>{cliente.nombre}</p>

        {historial.length === 0 && (
          <p className="empty-state">Sin pedidos registrados</p>
        )}

        {historial.map((pedido) => (
          <div className="historial-card" key={pedido.id}>
            <div className="historial-header">
              <span className="historial-fecha">{formatFecha(pedido.fecha)}</span>
              <span className={`estado-badge ${ESTADO_CLASE[pedido.estado]}`}>{pedido.estado}</span>
            </div>
            <div className="historial-items">
              {pedido.items.map((item) => {
                const prod = getProductoById(item.producto_id);
                return (
                  <div key={item.id} className="historial-item-row">
                    <span>• {item.cantidad} {prod?.nombre || "Producto"}</span>
                    <span className="historial-subtotal">{`$${item.subtotal.toLocaleString("es-CL")}`}</span>
                  </div>
                );
              })}
            </div>
            <div className="historial-total">
              Total: <strong>{formatPrecio(pedido.total)}</strong>
            </div>
            {pedido.notas && <p className="pedido-notas">📝 {pedido.notas}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

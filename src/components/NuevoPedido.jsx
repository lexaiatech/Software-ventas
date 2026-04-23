import { useState } from "react";
import { useApp } from "../context/AppContext";

export default function NuevoPedido({ cliente, onBack, onGuardado }) {
  const { productos, agregarPedido } = useApp();
  const [cantidades, setCantidades] = useState({});
  const [notas, setNotas] = useState("");

  const cambiarCantidad = (productoId, delta) => {
    setCantidades((prev) => {
      const actual = prev[productoId] || 0;
      const nueva = Math.max(0, actual + delta);
      return { ...prev, [productoId]: nueva };
    });
  };

  const productosActivos = productos.filter((p) => p.activo);

  const items = productosActivos
    .filter((p) => (cantidades[p.id] || 0) > 0)
    .map((p) => ({
      id: Date.now() + p.id,
      producto_id: p.id,
      cantidad: cantidades[p.id],
      precio_unitario: p.precio,
      subtotal: p.precio * cantidades[p.id],
    }));

  const total = items.reduce((sum, i) => sum + i.subtotal, 0);

  const guardar = () => {
    if (items.length === 0) return alert("Agregue al menos un producto");
    const pedido = agregarPedido({
      cliente_id: cliente.id,
      estado: "Pendiente",
      notas,
      total,
      items,
    });
    onGuardado(pedido);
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
        <h2 className="screen-title">Nuevo Pedido</h2>
        <div style={{ width: 32 }} />
      </div>

      <div className="screen-body">
        <div className="profile-field">
          <span className="profile-field-label">Cliente</span>
          <span className="profile-field-value">{cliente.nombre}</span>
        </div>

        <p className="section-label" style={{ marginTop: 16 }}>Productos</p>

        <div className="productos-list">
          {productosActivos.map((p) => (
            <div className="producto-row" key={p.id}>
              <div className="producto-info">
                <span className="producto-nombre">{p.nombre}</span>
                <span className="producto-precio">{formatPrecio(p.precio)}</span>
              </div>
              <div className="qty-control">
                <button
                  className="qty-btn"
                  onClick={() => cambiarCantidad(p.id, -1)}
                  disabled={(cantidades[p.id] || 0) === 0}
                >−</button>
                <span className="qty-value">{cantidades[p.id] || 0}</span>
                <button className="qty-btn" onClick={() => cambiarCantidad(p.id, 1)}>+</button>
              </div>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="total-row">
            <span>Total</span>
            <span className="total-value">{formatPrecio(total)}</span>
          </div>
        )}

        <div className="form-group" style={{ marginTop: 16 }}>
          <label className="form-label">Notas</label>
          <textarea
            className="form-input form-textarea"
            placeholder="Entrega en la tarde..."
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
          />
        </div>
      </div>

      <div className="screen-footer">
        <button
          className="btn btn-primary btn-full"
          onClick={guardar}
          disabled={items.length === 0}
        >
          Guardar Pedido
        </button>
      </div>
    </div>
  );
}

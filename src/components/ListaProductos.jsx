import { useApp } from "../context/AppContext";

const CATEGORIAS_ICON = {
  Cabello: "💈",
  Equipos: "⚙️",
  Accesorios: "✂️",
};

export default function ListaProductos() {
  const { productos } = useApp();

  const porCategoria = productos.reduce((acc, p) => {
    if (!acc[p.categoria]) acc[p.categoria] = [];
    acc[p.categoria].push(p);
    return acc;
  }, {});

  const formatPrecio = (n) => `$${n.toLocaleString("es-CL")}`;

  return (
    <div className="screen screen-full">
      <div className="screen-header">
        <h2 className="screen-title">Productos</h2>
      </div>
      <div className="screen-body">
        {Object.entries(porCategoria).map(([cat, prods]) => (
          <div key={cat} className="categoria-section">
            <p className="section-label">
              {CATEGORIAS_ICON[cat] || "📦"} {cat}
            </p>
            {prods.map((p) => (
              <div className="producto-card" key={p.id}>
                <div>
                  <div className="producto-card-nombre">{p.nombre}</div>
                  <div className="producto-card-cat">{p.categoria}</div>
                </div>
                <div className="producto-card-precio">{formatPrecio(p.precio)}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

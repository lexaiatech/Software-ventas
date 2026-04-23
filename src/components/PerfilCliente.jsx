import { useState } from "react";
import { useApp } from "../context/AppContext";

export default function PerfilCliente({ cliente, onBack, onNuevoPedido, onVerHistorial, onClienteEliminado }) {
  const { actualizarCliente, eliminarCliente } = useApp();
  const [editando, setEditando] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [form, setForm] = useState({ ...cliente });

  const guardar = () => {
    actualizarCliente(cliente.id, form);
    setEditando(false);
  };

  const eliminar = () => {
    if (confirm(`¿Eliminar a ${cliente.nombre}?`)) {
      eliminarCliente(cliente.id);
      onClienteEliminado();
    }
    setMenuAbierto(false);
  };

  return (
    <div className="screen">
      <div className="screen-header">
        <button className="btn-back" onClick={onBack}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
        </button>
        <h2 className="screen-title">{cliente.nombre}</h2>
        <div className="header-menu-wrapper">
          <button className="btn-menu" onClick={() => setMenuAbierto(!menuAbierto)}>⋮</button>
          {menuAbierto && (
            <div className="dropdown-menu">
              <button onClick={() => { setEditando(true); setMenuAbierto(false); }}>Editar</button>
              <button className="danger" onClick={eliminar}>Eliminar</button>
            </div>
          )}
        </div>
      </div>

      <div className="screen-body">
        {editando ? (
          <div className="form-group-list">
            {[
              { label: "Nombre", key: "nombre" },
              { label: "Dirección", key: "direccion" },
              { label: "Teléfono", key: "telefono" },
              { label: "Zona", key: "zona" },
            ].map(({ label, key }) => (
              <div className="form-group" key={key}>
                <label className="form-label">{label}</label>
                <input
                  className="form-input"
                  value={form[key] || ""}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">Notas</label>
              <textarea
                className="form-input form-textarea"
                value={form.notas || ""}
                onChange={(e) => setForm({ ...form, notas: e.target.value })}
              />
            </div>
            <div className="btn-row">
              <button className="btn btn-outline" onClick={() => setEditando(false)}>Cancelar</button>
              <button className="btn btn-success" onClick={guardar}>Guardar</button>
            </div>
          </div>
        ) : (
          <div className="profile-fields">
            {[
              { label: "Dirección", value: cliente.direccion },
              { label: "Teléfono", value: cliente.telefono },
              { label: "Zona", value: cliente.zona },
              { label: "Notas", value: cliente.notas },
            ].map(({ label, value }) =>
              value ? (
                <div className="profile-field" key={label}>
                  <span className="profile-field-label">{label}</span>
                  <span className="profile-field-value">{value}</span>
                </div>
              ) : null
            )}
          </div>
        )}
      </div>

      {!editando && (
        <div className="screen-footer">
          <button className="btn btn-success btn-full" onClick={onNuevoPedido}>
            Nuevo Pedido
          </button>
          <button className="btn btn-outline btn-full" onClick={onVerHistorial}>
            Ver Historial
          </button>
        </div>
      )}
    </div>
  );
}

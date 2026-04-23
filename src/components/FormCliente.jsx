import { useState } from "react";
import { useApp } from "../context/AppContext";

export default function FormCliente({ onBack, onGuardado }) {
  const { agregarCliente } = useApp();
  const [form, setForm] = useState({ nombre: "", direccion: "", telefono: "", zona: "", notas: "" });
  const [error, setError] = useState("");

  const guardar = () => {
    if (!form.nombre.trim()) return setError("El nombre es requerido");
    const nuevo = agregarCliente(form);
    onGuardado(nuevo);
  };

  return (
    <div className="screen">
      <div className="screen-header">
        <button className="btn-back" onClick={onBack}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
        </button>
        <h2 className="screen-title">Nuevo Cliente</h2>
        <div style={{ width: 32 }} />
      </div>

      <div className="screen-body">
        <div className="form-group-list">
          {[
            { label: "Nombre *", key: "nombre", placeholder: "Barbería..." },
            { label: "Dirección", key: "direccion", placeholder: "Av. ..." },
            { label: "Teléfono", key: "telefono", placeholder: "+56 9 ..." },
            { label: "Zona", key: "zona", placeholder: "Centro, Norte..." },
          ].map(({ label, key, placeholder }) => (
            <div className="form-group" key={key}>
              <label className="form-label">{label}</label>
              <input
                className="form-input"
                placeholder={placeholder}
                value={form[key]}
                onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setError(""); }}
              />
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">Notas</label>
            <textarea
              className="form-input form-textarea"
              placeholder="Observaciones..."
              value={form.notas}
              onChange={(e) => setForm({ ...form, notas: e.target.value })}
            />
          </div>
          {error && <p className="form-error">{error}</p>}
        </div>
      </div>

      <div className="screen-footer">
        <button className="btn btn-primary btn-full" onClick={guardar}>
          Guardar Cliente
        </button>
      </div>
    </div>
  );
}

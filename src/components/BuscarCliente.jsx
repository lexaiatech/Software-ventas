import { useState } from "react";
import { useApp } from "../context/AppContext";

export default function BuscarCliente({ onSeleccionarCliente, onNuevoCliente }) {
  const { clientes } = useApp();
  const [busqueda, setBusqueda] = useState("");

  const filtrados = busqueda.trim()
    ? clientes.filter((c) =>
        c.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        c.zona?.toLowerCase().includes(busqueda.toLowerCase())
      )
    : clientes;

  return (
    <div className="screen">
      <div className="screen-header">
        <h2 className="screen-title">Buscar cliente</h2>
      </div>
      <div className="screen-body">
        <div className="search-bar">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Buscar..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="search-input"
          />
          {busqueda && (
            <button className="search-clear" onClick={() => setBusqueda("")}>✕</button>
          )}
        </div>

        {!busqueda && (
          <p className="section-label">Clientes recientes</p>
        )}
        {busqueda && filtrados.length === 0 && (
          <p className="empty-state">No se encontraron clientes</p>
        )}

        <div className="client-list">
          {filtrados.map((c) => (
            <button
              key={c.id}
              className="client-item"
              onClick={() => onSeleccionarCliente(c)}
            >
              <span className="client-avatar">{c.nombre.charAt(0)}</span>
              <span className="client-name">{c.nombre}</span>
              <span className="client-zone">{c.zona}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="screen-footer">
        <button className="btn btn-primary btn-full" onClick={onNuevoCliente}>
          + Nuevo Cliente
        </button>
      </div>
    </div>
  );
}

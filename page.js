"use client";

import { useState, useEffect } from "react";
import * as XLSX from "xlsx";

const STORAGE_KEY = "registrosBano";

function formatTime(date) {
  return new Date(date).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function formatDateTime(date) {
  return new Date(date).toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RegistroBano() {
  const [registros, setRegistros] = useState([]);
  const [nombre, setNombre] = useState("");
  const [curso, setCurso] = useState("");
  const [error, setError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [now, setNow] = useState(new Date());

  // Reloj en tiempo real
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Cargar desde localStorage al inicio
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setRegistros(JSON.parse(stored));
    } catch {}
  }, []);

  // Guardar en localStorage cuando cambian los registros
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(registros));
  }, [registros]);

  const registrarSalida = () => {
    if (!nombre.trim() || !curso.trim()) {
      setError("Por favor, rellena el nombre y el curso.");
      return;
    }
    setError("");
    const nuevo = {
      id: Date.now(),
      nombre: nombre.trim(),
      curso: curso.trim(),
      salida: new Date().toISOString(),
      entrada: null,
    };
    setRegistros((prev) => [nuevo, ...prev]);
    setNombre("");
    setCurso("");
  };

  const registrarEntrada = (id) => {
    setRegistros((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, entrada: new Date().toISOString() } : r
      )
    );
  };

  const exportarExcel = () => {
    const datos = registros.map((r) => ({
      Alumno: r.nombre,
      Curso: r.curso,
      Salida: formatDateTime(r.salida),
      Entrada: r.entrada ? formatDateTime(r.entrada) : "Todavía fuera",
    }));
    const ws = XLSX.utils.json_to_sheet(datos);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Registros");

    // Ancho de columnas
    ws["!cols"] = [{ wch: 25 }, { wch: 15 }, { wch: 20 }, { wch: 20 }];

    XLSX.writeFile(wb, "registro_bano.xlsx");
  };

  const borrarHistorial = () => {
    setRegistros([]);
    localStorage.removeItem(STORAGE_KEY);
    setShowConfirm(false);
  };

  const fuera = registros.filter((r) => r.entrada === null);
  const historial = registros;

  // Tiempo transcurrido
  const tiempoTranscurrido = (salida) => {
    const diff = Math.floor((now - new Date(salida)) / 1000);
    const mins = Math.floor(diff / 60);
    const secs = diff % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        .badge-fuera {
          animation: pulse-badge 2s infinite;
        }
        @keyframes pulse-badge {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
        .card-hover {
          transition: all 0.2s ease;
        }
        .card-hover:hover {
          transform: translateY(-2px);
        }
        .btn-press:active {
          transform: scale(0.97);
        }
        input:focus {
          outline: none;
        }
        .scrollbar-thin::-webkit-scrollbar { width: 4px; }
        .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
        .scrollbar-thin::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
        .timer-mono { font-family: 'DM Mono', monospace; }
      `}</style>

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 flex items-center justify-center text-xl">
              🚻
            </div>
            <div>
              <h1 className="text-lg font-700 text-white leading-none" style={{ fontWeight: 700 }}>
                Registro de Baño
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">Control de salidas de aula</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {fuera.length > 0 && (
              <span className="badge-fuera flex items-center gap-1.5 bg-amber-500/20 text-amber-400 text-xs font-500 px-3 py-1.5 rounded-full border border-amber-500/30" style={{ fontWeight: 500 }}>
                <span className="w-2 h-2 rounded-full bg-amber-400 inline-block"></span>
                {fuera.length} fuera
              </span>
            )}
            <span className="timer-mono text-slate-400 text-sm hidden sm:block">
              {now.toLocaleTimeString("es-ES")}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* Formulario de salida */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-sm font-600 text-slate-400 uppercase tracking-widest mb-5" style={{ fontWeight: 600, letterSpacing: "0.1em" }}>
            Nueva salida
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Nombre del alumno"
              value={nombre}
              onChange={(e) => { setNombre(e.target.value); setError(""); }}
              onKeyDown={(e) => e.key === "Enter" && registrarSalida()}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
            <input
              type="text"
              placeholder="Curso / clase"
              value={curso}
              onChange={(e) => { setCurso(e.target.value); setError(""); }}
              onKeyDown={(e) => e.key === "Enter" && registrarSalida()}
              className="sm:w-44 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
            <button
              onClick={registrarSalida}
              className="btn-press bg-blue-600 hover:bg-blue-500 text-white font-600 text-sm px-6 py-3 rounded-xl transition-all whitespace-nowrap"
              style={{ fontWeight: 600 }}
            >
              Registrar salida →
            </button>
          </div>
          {error && (
            <p className="mt-3 text-sm text-red-400 flex items-center gap-2">
              <span>⚠️</span> {error}
            </p>
          )}
        </section>

        {/* Alumnos fuera ahora */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-600 text-slate-400 uppercase tracking-widest" style={{ fontWeight: 600, letterSpacing: "0.1em" }}>
              Fuera ahora
            </h2>
            <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs px-2.5 py-1 rounded-full timer-mono">
              {fuera.length} alumno{fuera.length !== 1 ? "s" : ""}
            </span>
          </div>

          {fuera.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800/50 border-dashed rounded-2xl p-10 text-center">
              <span className="text-4xl mb-3 block">✅</span>
              <p className="text-slate-500 text-sm">Todos los alumnos están en clase</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {fuera.map((r) => (
                <div
                  key={r.id}
                  className="card-hover bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-600 text-white text-base leading-tight" style={{ fontWeight: 600 }}>
                        {r.nombre}
                      </p>
                      <p className="text-amber-400/70 text-xs mt-0.5">{r.curso}</p>
                    </div>
                    <span className="bg-amber-500/20 text-amber-300 text-xs px-2 py-0.5 rounded-full border border-amber-500/20 flex-shrink-0">
                      Fuera
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-500 text-xs">Salió a las</p>
                      <p className="timer-mono text-slate-300 text-sm">{formatTime(r.salida)}</p>
                      <p className="timer-mono text-amber-400/60 text-xs mt-0.5">{tiempoTranscurrido(r.salida)}</p>
                    </div>
                    <button
                      onClick={() => registrarEntrada(r.id)}
                      className="btn-press bg-green-600 hover:bg-green-500 text-white text-xs font-600 px-4 py-2.5 rounded-xl transition-all"
                      style={{ fontWeight: 600 }}
                    >
                      Ha vuelto ✓
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Historial + acciones */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-sm font-600 text-slate-400 uppercase tracking-widest" style={{ fontWeight: 600, letterSpacing: "0.1em" }}>
              Historial completo
            </h2>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={exportarExcel}
                disabled={registros.length === 0}
                className="btn-press bg-slate-700 hover:bg-slate-600 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-500 px-4 py-2 rounded-xl transition-all flex items-center gap-2"
                style={{ fontWeight: 500 }}
              >
                <span>📥</span> Descargar Excel
              </button>
              <button
                onClick={() => setShowConfirm(true)}
                disabled={registros.length === 0}
                className="btn-press bg-red-600/20 hover:bg-red-600/40 border border-red-600/30 disabled:opacity-30 disabled:cursor-not-allowed text-red-400 text-xs font-500 px-4 py-2 rounded-xl transition-all flex items-center gap-2"
                style={{ fontWeight: 500 }}
              >
                <span>🗑️</span> Borrar historial
              </button>
            </div>
          </div>

          {registros.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800/50 border-dashed rounded-2xl p-10 text-center">
              <span className="text-4xl mb-3 block">📋</span>
              <p className="text-slate-500 text-sm">Aún no hay registros para hoy</p>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto scrollbar-thin">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="text-left text-xs text-slate-500 font-500 px-5 py-3.5" style={{ fontWeight: 500 }}>Alumno</th>
                      <th className="text-left text-xs text-slate-500 font-500 px-5 py-3.5 hidden sm:table-cell" style={{ fontWeight: 500 }}>Curso</th>
                      <th className="text-left text-xs text-slate-500 font-500 px-5 py-3.5" style={{ fontWeight: 500 }}>Salida</th>
                      <th className="text-left text-xs text-slate-500 font-500 px-5 py-3.5" style={{ fontWeight: 500 }}>Entrada</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historial.map((r, i) => (
                      <tr
                        key={r.id}
                        className={`border-b border-slate-800/50 transition-colors hover:bg-slate-800/30 ${i === historial.length - 1 ? "border-b-0" : ""}`}
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-500 text-white" style={{ fontWeight: 500 }}>{r.nombre}</p>
                          <p className="text-slate-500 text-xs sm:hidden">{r.curso}</p>
                        </td>
                        <td className="px-5 py-3.5 text-slate-400 hidden sm:table-cell">{r.curso}</td>
                        <td className="px-5 py-3.5">
                          <span className="timer-mono text-slate-300 text-xs">{formatTime(r.salida)}</span>
                        </td>
                        <td className="px-5 py-3.5">
                          {r.entrada ? (
                            <span className="timer-mono text-green-400 text-xs bg-green-500/10 px-2.5 py-1 rounded-full border border-green-500/20">
                              {formatTime(r.entrada)}
                            </span>
                          ) : (
                            <span className="text-amber-400 text-xs bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20 badge-fuera inline-block">
                              Todavía fuera
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-3 border-t border-slate-800 text-xs text-slate-600 timer-mono">
                {registros.length} registro{registros.length !== 1 ? "s" : ""} · ordenados por más reciente
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Modal de confirmación */}
      {showConfirm && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="text-center mb-5">
              <span className="text-4xl mb-3 block">⚠️</span>
              <h3 className="text-white font-700 text-lg mb-2" style={{ fontWeight: 700 }}>¿Borrar historial?</h3>
              <p className="text-slate-400 text-sm">
                Se eliminarán todos los registros del día. Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="btn-press flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-500 text-sm py-3 rounded-xl transition-all"
                style={{ fontWeight: 500 }}
              >
                Cancelar
              </button>
              <button
                onClick={borrarHistorial}
                className="btn-press flex-1 bg-red-600 hover:bg-red-500 text-white font-600 text-sm py-3 rounded-xl transition-all"
                style={{ fontWeight: 600 }}
              >
                Sí, borrar todo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-12 py-6">
        <p className="text-center text-slate-700 text-xs timer-mono">
          registro_bano · datos guardados localmente · {now.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </footer>
    </div>
  );
}

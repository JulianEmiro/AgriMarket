import { useContext, useEffect, useMemo, useState } from "react";
import { BookmarkIcon, PencilSquareIcon, PlusIcon, TrashIcon, XMarkIcon } from "@heroicons/react/24/outline";
import AdminLayout from "../components/AdminLayout";
import { ProductContext } from "../context/ProductContext";
import { obtenerDescuento, esOferta } from "../utils/ofertas";

const inputClass =
  "w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all";

// Mismos colores que la tarjeta de producto (components/Producto.jsx)
const Chip = ({ nombre }) => (
  <span
    className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${
      esOferta({ etiqueta: nombre }) ? "bg-[#FBD9C9] text-[#6B2A0E]" : "bg-[#F6D77A] text-[#4A3500]"
    }`}
  >
    {nombre}
  </span>
);

const tipoEtiqueta = (nombre) => {
  const descuento = obtenerDescuento(nombre);
  if (descuento !== null) return `Descuento del ${descuento}%`;
  if (esOferta({ etiqueta: nombre })) return "Oferta sin porcentaje";
  return "Etiqueta normal";
};

const AdminEtiquetas = () => {
  const { listaEtiquetas, recargarEtiquetas, guardarEtiqueta, eliminarEtiqueta } = useContext(ProductContext);

  // null = sin formulario, {} = nueva, {id, nombre} = editando
  const [editando, setEditando] = useState(null);
  const [nombre, setNombre] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  // Al entrar se actualizan los conteos de productos
  useEffect(() => {
    recargarEtiquetas();
  }, [recargarEtiquetas]);

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return q ? listaEtiquetas.filter((e) => e.nombre.toLowerCase().includes(q)) : listaEtiquetas;
  }, [listaEtiquetas, busqueda]);

  const abrir = (etiqueta = {}) => {
    setEditando(etiqueta);
    setNombre(etiqueta.nombre || "");
  };

  const cerrar = () => {
    setEditando(null);
    setNombre("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    const ok = await guardarEtiqueta({ id: editando?.id, nombre: nombre.trim() });
    setGuardando(false);
    if (ok) cerrar();
  };

  const handleEliminar = async (etiqueta) => {
    if (etiqueta.total_productos > 0) return;
    if (window.confirm(`¿Eliminar la etiqueta "${etiqueta.nombre}"?`)) {
      await eliminarEtiqueta(etiqueta.id);
    }
  };

  return (
    <AdminLayout activeTab="etiquetas">
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              <BookmarkIcon className="h-8 w-8 text-[#14432F]" />
              Gestión de Etiquetas
            </h1>
            <p className="text-slate-500 mt-2 font-medium">
              Las etiquetas que registres aquí son las que se pueden elegir al crear un producto.
            </p>
          </div>

          {!editando && (
            <button
              onClick={() => abrir()}
              className="flex items-center gap-2 px-5 py-3 bg-[#14432F] hover:bg-[#0E3323] text-white rounded-2xl text-sm font-bold transition-all shadow-lg shadow-green-900/20"
            >
              <PlusIcon className="h-5 w-5" />
              Nueva Etiqueta
            </button>
          )}
        </div>

        {editando && (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-3xl shadow-sm p-5 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-slate-900">
                {editando.id ? "Editar Etiqueta" : "Registrar Nueva Etiqueta"}
              </h2>
              <button
                type="button"
                onClick={cerrar}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Cerrar formulario"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="nombre-etiqueta" className="block text-xs font-bold uppercase text-slate-500 mb-2">
                  Nombre de la etiqueta
                </label>
                <input
                  id="nombre-etiqueta"
                  type="text"
                  required
                  autoFocus
                  maxLength={30}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej: Orgánico, Oferta o -30%"
                  className={inputClass}
                />
                {editando.id && editando.total_productos > 0 && (
                  <p className="mt-2 text-xs text-slate-500">
                    La usan {editando.total_productos} producto(s); todos mostrarán el nombre nuevo.
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-600 space-y-2">
                <p className="font-bold text-slate-800">Vista previa</p>
                {nombre.trim() ? (
                  <div className="flex items-center gap-3">
                    <Chip nombre={nombre.trim()} />
                    <span>{tipoEtiqueta(nombre.trim())}</span>
                  </div>
                ) : (
                  <p className="text-slate-400">Escribe un nombre para verla.</p>
                )}
                <p className="text-xs text-slate-500">
                  <b>-20%</b> = descuento del 20% (el precio del producto es el precio final) ·{" "}
                  <b>Oferta</b> = oferta sin porcentaje · cualquier otro texto = etiqueta normal.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
              <button
                type="button"
                onClick={cerrar}
                className="px-6 py-3 border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando || !nombre.trim()}
                className="px-6 py-3 bg-[#14432F] hover:bg-[#0E3323] text-white rounded-2xl text-sm font-bold transition-all shadow-lg shadow-green-900/20 disabled:opacity-60"
              >
                {guardando ? "Guardando..." : editando.id ? "Guardar cambios" : "Crear etiqueta"}
              </button>
            </div>
          </form>
        )}

        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <div className="flex flex-col gap-1 w-full lg:w-72">
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Buscar</label>
              <input
                type="text"
                placeholder="Nombre de la etiqueta..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {filtradas.length === 0 ? (
            <div className="py-16 text-center text-slate-500 font-medium">
              {listaEtiquetas.length === 0 ? "Aún no hay etiquetas registradas." : "Ninguna etiqueta coincide con la búsqueda."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-6 py-4 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Etiqueta</th>
                    <th className="px-6 py-4 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Tipo</th>
                    <th className="px-6 py-4 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Productos</th>
                    <th className="px-6 py-4 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtradas.map((et) => {
                    const bloqueada = et.total_productos > 0;
                    return (
                      <tr key={et.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <Chip nombre={et.nombre} />
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{tipoEtiqueta(et.nombre)}</td>
                        <td className="px-6 py-4 text-sm text-slate-700 font-medium">{et.total_productos}</td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-1">
                            <button
                              onClick={() => abrir(et)}
                              className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-[#14432F]"
                              title="Editar"
                              aria-label={`Editar ${et.nombre}`}
                            >
                              <PencilSquareIcon className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => handleEliminar(et)}
                              disabled={bloqueada}
                              className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-slate-500"
                              title={bloqueada ? "No se puede eliminar: la usan productos" : "Eliminar"}
                              aria-label={`Eliminar ${et.nombre}`}
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminEtiquetas;

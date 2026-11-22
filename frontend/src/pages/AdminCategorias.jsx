import { useContext, useEffect, useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  PencilSquareIcon,
  PlusIcon,
  TagIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import AdminLayout from "../components/AdminLayout";
import { ProductContext } from "../context/ProductContext";

const obtenerUrlImagen = (ruta) => {
  if (!ruta) return null;
  if (ruta.startsWith("/uploads/")) return `https://agrimarket-yfbo.onrender.com${ruta}`;
  return ruta;
};

const inputClass =
  "w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all";

// Formulario para crear o editar una categoría (nombre + imagen)
const CategoriaForm = ({ categoria, onSave, onCancel }) => {
  const isEditing = Boolean(categoria?.id);
  const [nombre, setNombre] = useState(categoria?.nombre || "");
  const [archivo, setArchivo] = useState(null);
  const [preview, setPreview] = useState(obtenerUrlImagen(categoria?.imagen));
  const [guardando, setGuardando] = useState(false);

  // Libera la URL temporal de la vista previa
  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    const ok = await onSave({
      ...(isEditing && { id: categoria.id, imagenExistente: categoria.imagen || "" }),
      nombre: nombre.trim(),
      imagen: archivo,
    });
    setGuardando(false);
    if (ok) onCancel();
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-5 sm:p-8 w-full">
      <button
        type="button"
        onClick={onCancel}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm font-semibold mb-6 transition-colors"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Volver a la lista
      </button>

      <div className="flex items-center gap-3 mb-8">
        {isEditing ? (
          <PencilSquareIcon className="h-7 w-7 text-[#14432F]" />
        ) : (
          <TagIcon className="h-7 w-7 text-[#14432F]" />
        )}
        <h2 className="text-2xl font-black text-slate-900">
          {isEditing ? "Editar Categoría" : "Registrar Nueva Categoría"}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
              Nombre de la categoría
            </label>
            <input
              type="text"
              required
              maxLength={60}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Hierbas aromáticas"
              className={inputClass}
            />
            {isEditing && categoria.total_productos > 0 && (
              <p className="mt-2 text-xs text-slate-500">
                Si cambias el nombre, sus {categoria.total_productos} producto(s) quedan con el nombre nuevo.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
              Imagen de la categoría
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setArchivo(file);
                  setPreview(URL.createObjectURL(file));
                }
              }}
              className={`${inputClass} file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-[#14432F] hover:file:bg-emerald-100`}
            />
            {preview && (
              <div className="mt-4">
                <p className="text-xs text-slate-500 mb-2">Vista previa:</p>
                <img
                  src={preview}
                  alt="Vista previa"
                  className="h-32 w-32 object-cover rounded-xl border border-slate-200 shadow-sm"
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando || !nombre.trim()}
            className="px-6 py-3 bg-[#14432F] hover:bg-[#0E3323] text-white rounded-2xl text-sm font-bold transition-all shadow-lg shadow-green-900/20 disabled:opacity-60"
          >
            {guardando ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear categoría"}
          </button>
        </div>
      </form>
    </div>
  );
};

const AdminCategorias = () => {
  const { listaCategorias, recargarCategorias, guardarCategoria, eliminarCategoria } =
    useContext(ProductContext);

  const [vista, setVista] = useState("lista");
  const [editando, setEditando] = useState(null);
  const [busqueda, setBusqueda] = useState("");

  // Al entrar se actualizan los conteos de productos
  useEffect(() => {
    recargarCategorias();
  }, [recargarCategorias]);

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return q ? listaCategorias.filter((c) => c.nombre.toLowerCase().includes(q)) : listaCategorias;
  }, [listaCategorias, busqueda]);

  const abrirFormulario = (categoria = null) => {
    setEditando(categoria);
    setVista("formulario");
  };

  const handleEliminar = async (categoria) => {
    if (categoria.total_productos > 0) return;
    if (window.confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) {
      await eliminarCategoria(categoria.id);
    }
  };

  return (
    <AdminLayout activeTab="categorias">
      <div className="space-y-8">
        {vista === "formulario" ? (
          <CategoriaForm
            categoria={editando}
            onSave={guardarCategoria}
            onCancel={() => setVista("lista")}
          />
        ) : (
          <>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                  <TagIcon className="h-8 w-8 text-[#14432F]" />
                  Gestión de Categorías
                </h1>
                <p className="text-slate-500 mt-2 font-medium">
                  Las categorías que registres aquí son las que se pueden elegir al crear un producto.
                </p>
              </div>

              <button
                onClick={() => abrirFormulario()}
                className="flex items-center gap-2 px-5 py-3 bg-[#14432F] hover:bg-[#0E3323] text-white rounded-2xl text-sm font-bold transition-all shadow-lg shadow-green-900/20"
              >
                <PlusIcon className="h-5 w-5" />
                Nueva Categoría
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <div className="flex flex-col gap-1 w-full lg:w-72">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    Buscar
                  </label>
                  <input
                    type="text"
                    placeholder="Nombre de la categoría..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              {filtradas.length === 0 ? (
                <div className="py-16 text-center text-slate-500 font-medium">
                  {listaCategorias.length === 0 ? "Aún no hay categorías registradas." : "Ninguna categoría coincide con la búsqueda."}
                </div>
              ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 p-6">
                  {filtradas.map((cat) => {
                    const imagen = obtenerUrlImagen(cat.imagen);
                    const bloqueada = cat.total_productos > 0;
                    return (
                      <li
                        key={cat.id}
                        className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4 hover:bg-slate-50 transition-colors"
                      >
                        {imagen ? (
                          <img
                            src={imagen}
                            alt=""
                            loading="lazy"
                            className="h-16 w-16 shrink-0 rounded-xl object-cover border border-slate-200"
                          />
                        ) : (
                          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-2xl font-black text-[#14432F]/50">
                            {cat.nombre.charAt(0).toUpperCase()}
                          </span>
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold text-slate-900">{cat.nombre}</p>
                          <p className="text-xs text-slate-500">
                            {cat.productos_activos} activo(s) · {cat.total_productos} en total
                          </p>
                          {!imagen && <p className="text-xs text-amber-600">Sin imagen</p>}
                        </div>

                        <div className="flex shrink-0 gap-1">
                          <button
                            onClick={() => abrirFormulario(cat)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-[#14432F]"
                            title="Editar"
                            aria-label={`Editar ${cat.nombre}`}
                          >
                            <PencilSquareIcon className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleEliminar(cat)}
                            disabled={bloqueada}
                            className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-slate-500"
                            title={bloqueada ? "No se puede eliminar: tiene productos" : "Eliminar"}
                            aria-label={`Eliminar ${cat.nombre}`}
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCategorias;

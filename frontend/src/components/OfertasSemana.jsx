import { useContext, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, TagIcon } from "@heroicons/react/24/outline";
import Producto from "./Producto";
import { CarritoContext } from "../context/CarritoContext";
import { esOferta, obtenerDescuento } from "../utils/ofertas";

const obtenerUrlImagen = (ruta) => {
  if (!ruta) return "/images/placeholder.jpg";
  if (ruta.startsWith("/uploads/")) return `https://agrimarket-yfbo.onrender.com${ruta}`;
  return ruta;
};

/**
 * Vitrina del inicio con las mejores ofertas (mayor descuento primero).
 * El stock que se muestra descuenta lo que el comprador ya tiene en el carrito.
 */
const OfertasSemana = ({ onAgregar, limite = 4 }) => {
  const { productos, carrito, agregarAlCarrito } = useContext(CarritoContext);

  const ofertas = useMemo(
    () =>
      productos
        .filter((p) => Number(p.estado_id) === 1 && esOferta(p))
        .map((p) => ({
          ...p,
          imagen: obtenerUrlImagen(p.imagen),
          stock: Math.max(0, p.stock - (carrito.find((c) => c.id === p.id)?.cantidad || 0)),
        }))
        .filter((p) => p.stock > 0)
        .sort((a, b) => (obtenerDescuento(b.etiqueta) || 0) - (obtenerDescuento(a.etiqueta) || 0))
        .slice(0, limite),
    [productos, carrito, limite]
  );

  if (ofertas.length === 0) return null;

  const mayorDescuento = Math.max(0, ...ofertas.map((p) => obtenerDescuento(p.etiqueta) || 0));

  return (
    <section id="ofertas-semana" aria-labelledby="titulo-ofertas-semana" className="mx-auto max-w-6xl px-4 pt-14">
      <div className="rounded-3xl bg-[#FDF1EA] p-5 sm:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBD9C9] px-3 py-1 text-xs font-bold text-[#6B2A0E]">
              <TagIcon className="h-4 w-4" />
              {mayorDescuento > 0 ? `Hasta ${mayorDescuento}% de descuento` : "Precios especiales"}
            </span>
            <h2
              id="titulo-ofertas-semana"
              className="mt-3 text-2xl font-extrabold tracking-tight text-[#17261D] sm:text-3xl"
            >
              Ofertas de la semana
            </h2>
            <p className="mt-1 text-sm text-[#4F6355]">
              Lo mejor de la cosecha a precio especial, mientras haya disponibilidad.
            </p>
          </div>

          <Link
            to="/ofertas"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#14432F] px-4 text-sm font-bold text-[#14432F] transition-colors hover:bg-[#14432F] hover:text-white"
          >
            Ver todas las ofertas
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ofertas.map((prod) => (
            <Producto key={prod.id} producto={prod} agregarAlCarrito={onAgregar || agregarAlCarrito} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default OfertasSemana;

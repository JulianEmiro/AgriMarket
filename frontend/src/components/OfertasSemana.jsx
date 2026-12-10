import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, PlusIcon } from "@heroicons/react/24/outline";
import { CarritoContext } from "../context/CarritoContext";
import { esOferta } from "../utils/ofertas";

const obtenerUrlImagen = (ruta) => {
  if (!ruta) return "/images/placeholder.jpg";
  if (ruta.startsWith("/uploads/")) return `https://agrimarket-yfbo.onrender.com${ruta}`;
  return ruta;
};

// Una frase por fila; se alternan a izquierda y derecha del producto
const FRASES = [
  {
    titulo: "Fresco de la finca a tu mesa.",
    texto: "Sin bodegas ni intermediarios: el productor cosecha y te lo enviamos.",
  },
  {
    titulo: "Cada compra es un pago justo para quien siembra.",
    texto: "Tu dinero llega directo a las familias campesinas de Cundinamarca.",
  },
  {
    titulo: "Sabor de temporada, precio de cosecha.",
    texto: "Aprovecha las ofertas mientras dure la cosecha.",
  },
];

// Mezcla Fisher-Yates
const mezclar = (lista) => {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};

/** Tarjeta destacada: foto grande, solo el nombre y las acciones. */
const TarjetaDestacada = ({ producto, disponible, onAgregar }) => (
  <article className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-[#E1E8DA] transition-shadow hover:shadow-lg">
    <Link to={`/producto/${producto.id}`} className="relative block overflow-hidden bg-[#DCE6D3]" tabIndex={-1}>
      <img
        src={obtenerUrlImagen(producto.imagen)}
        alt={producto.nombre}
        className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-72"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0E3323]/80 via-transparent to-transparent" />
      <h3 className="absolute bottom-4 left-5 right-5 text-2xl font-extrabold leading-tight text-white drop-shadow">
        {producto.nombre}
      </h3>
    </Link>

    <div className="flex gap-3 p-4">
      <button
        type="button"
        onClick={() => onAgregar(producto)}
        disabled={!disponible}
        className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl text-sm font-bold transition-colors ${
          disponible
            ? "bg-[#14432F] text-white hover:bg-[#0E3323] active:scale-[0.98]"
            : "cursor-not-allowed bg-gray-100 text-gray-400"
        }`}
      >
        {disponible ? (
          <>
            <PlusIcon className="h-4 w-4" />
            Agregar
          </>
        ) : (
          "Agotado"
        )}
      </button>
      <Link
        to={`/producto/${producto.id}`}
        aria-label={`Ver más de ${producto.nombre}`}
        className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#14432F] text-sm font-bold text-[#14432F] transition-colors hover:bg-[#EAF0E2]"
      >
        Ver más
        <ArrowRightIcon className="h-4 w-4" />
      </Link>
    </div>
  </article>
);

/**
 * Ofertas destacadas en zigzag: producto al azar + frase, alternando de lado en cada fila.
 * Los productos se eligen una sola vez al cargar, para que no cambien al agregar al carrito.
 */
const OfertasSemana = ({ onAgregar }) => {
  const { productos, carrito, agregarAlCarrito } = useContext(CarritoContext);
  const [elegidos, setElegidos] = useState([]);

  useEffect(() => {
    if (elegidos.length > 0 || productos.length === 0) return;
    const ofertas = productos.filter((p) => Number(p.estado_id) === 1 && p.stock > 0 && esOferta(p));
    setElegidos(mezclar(ofertas).slice(0, FRASES.length).map((p) => p.id));
  }, [productos, elegidos.length]);

  const filas = elegidos.map((id) => productos.find((p) => p.id === id)).filter(Boolean);
  if (filas.length === 0) return null;

  const agregar = onAgregar || agregarAlCarrito;
  const disponible = (p) => p.stock - (carrito.find((c) => c.id === p.id)?.cantidad || 0) > 0;

  return (
    <section id="ofertas-semana" aria-labelledby="titulo-ofertas-semana" className="mx-auto max-w-6xl px-4 pt-16">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#6B2A0E]">Ofertas de la semana</p>
          <h2 id="titulo-ofertas-semana" className="mt-2 text-2xl font-extrabold tracking-tight text-[#17261D] sm:text-3xl">
            Escogidos para ti
          </h2>
        </div>
        <Link to="/ofertas" className="inline-flex items-center gap-1 text-sm font-bold text-[#14432F] hover:underline">
          Ver todas las ofertas
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>

      <div className="flex flex-col gap-12 md:gap-16">
        {filas.map((producto, i) => {
          const frase = FRASES[i];
          const productoALaDerecha = i % 2 === 1;

          return (
            <div key={producto.id} className="grid items-center gap-6 md:grid-cols-2 md:gap-12">
              <div className={productoALaDerecha ? "md:order-2" : ""}>
                <TarjetaDestacada producto={producto} disponible={disponible(producto)} onAgregar={agregar} />
              </div>

              <blockquote className={`${productoALaDerecha ? "md:order-1 md:text-right" : ""}`}>
                <span aria-hidden="true" className="block text-6xl font-extrabold leading-none text-[#F6D77A]">
                  “
                </span>
                <p className="-mt-4 text-2xl font-extrabold leading-snug tracking-tight text-[#17261D] sm:text-3xl">
                  {frase.titulo}
                </p>
                <p className="mt-3 text-base text-[#4F6355]">{frase.texto}</p>
              </blockquote>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default OfertasSemana;

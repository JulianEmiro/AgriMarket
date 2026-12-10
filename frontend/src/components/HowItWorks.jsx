import { useContext, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  MagnifyingGlassIcon,
  SunIcon,
  CubeIcon,
  HomeIcon,
  ArrowRightIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";
import { CarritoContext } from "../context/CarritoContext";

const pasos = [
  {
    numero: "01",
    titulo: "Eliges",
    texto: "Filtra por municipio, temporada o productor.",
    icono: MagnifyingGlassIcon,
  },
  {
    numero: "02",
    titulo: "El productor cosecha",
    texto: "Recibe tu pedido y cosecha solo lo vendido.",
    icono: SunIcon,
  },
  {
    numero: "03",
    titulo: "Empaquetamos",
    texto: "Cadena de frío y empaque que protege la frescura.",
    icono: CubeIcon,
  },
  {
    numero: "04",
    titulo: "Lo recibes",
    texto: "Paga con PSE, Nequi o contra entrega.",
    icono: HomeIcon,
  },
];

const HowItWorks = () => {
  const { productos } = useContext(CarritoContext);

  // Cifras reales a partir de los productos activos
  const cifras = useMemo(() => {
    const activos = productos.filter((p) => Number(p.estado_id) === 1);
    const distintos = (campo) => new Set(activos.map((p) => p[campo]).filter(Boolean)).size;
    return [
      { valor: activos.length, etiqueta: "productos frescos" },
      { valor: distintos("usuario_id"), etiqueta: "productores" },
      { valor: distintos("municipio_code"), etiqueta: "municipios" },
      { valor: distintos("categoria"), etiqueta: "categorías" },
    ];
  }, [productos]);

  return (
    <>
      <section aria-labelledby="titulo-asi-funciona" className="w-full px-4 pt-16">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[#14432F] p-6 text-white sm:p-10">
          {/* Decoración */}
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/5" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#F6D77A]/10" />

          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-widest text-[#F6D77A]">Del campo a tu mesa</p>
            <h2 id="titulo-asi-funciona" className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Así funciona
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#D8E6DC]">
              Compras directo a quien cultiva, sin intermediarios: el productor recibe un pago justo y tú, productos más frescos.
            </p>

            <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pasos.map(({ numero, titulo, texto, icono }) => {
                const Icono = icono;
                return (
                <li
                  key={numero}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 transition-colors hover:bg-white/10"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F6D77A] text-[#14432F]">
                      <Icono className="h-6 w-6" />
                    </span>
                    <span className="text-3xl font-extrabold text-white/15">{numero}</span>
                  </div>
                  <h3 className="mt-4 text-base font-bold">{titulo}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#D8E6DC]">{texto}</p>
                </li>
                );
              })}
            </ol>

            {/* Cifras */}
            {cifras[0].valor > 0 && (
              <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 lg:grid-cols-4">
                {cifras.map(({ valor, etiqueta }) => (
                  <div key={etiqueta}>
                    <dt className="sr-only">{etiqueta}</dt>
                    <dd>
                      <span className="block text-3xl font-extrabold text-[#F6D77A] tabular-nums">{valor}</span>
                      <span className="text-sm text-[#D8E6DC]">{etiqueta}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </section>

      {/* Llamados a la acción antes del footer */}
      <section aria-label="Vende con nosotros y ayuda" className="w-full px-4 pt-6 pb-16">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
          <div className="flex flex-col justify-between gap-5 rounded-3xl bg-[#F6D77A] p-6 sm:p-8 md:col-span-2 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#17261D] sm:text-2xl">
                ¿Eres productor? Vende con nosotros
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-[#4A3500]">
                Publica tu cosecha, llega a compradores de Cundinamarca y gestiona tus pedidos desde un solo panel.
              </p>
            </div>
            <Link
              to="/registrarse"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#14432F] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0E3323]"
            >
              Registrarme
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#E1E8DA] bg-white p-6 sm:p-8">
            <div>
              <QuestionMarkCircleIcon className="h-8 w-8 text-[#14432F]" />
              <h2 className="mt-3 text-lg font-extrabold text-[#17261D]">¿Tienes dudas?</h2>
              <p className="mt-1 text-sm text-[#4F6355]">Revisa las preguntas frecuentes o radica una PQR.</p>
            </div>
            <Link to="/ayuda" className="inline-flex items-center gap-1 text-sm font-bold text-[#14432F] hover:underline">
              Ir a Ayuda / PQR
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default HowItWorks;

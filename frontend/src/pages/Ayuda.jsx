import { useState } from "react";
import { Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { ChevronDownIcon, ChevronLeftIcon, QuestionMarkCircleIcon } from "@heroicons/react/24/outline";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const PREGUNTAS = [
  {
    pregunta: "¿Cómo hago una compra?",
    respuesta:
      "Agrega los productos al carrito, ábrelo desde el ícono del carrito y presiona «Finalizar compra». Completa tus datos de entrega y confirma el pedido.",
  },
  {
    pregunta: "¿Qué medios de pago aceptan?",
    respuesta: "Por ahora el pago es contra entrega: pagas cuando recibes tus productos.",
  },
  {
    pregunta: "¿Cuánto tarda la entrega?",
    respuesta: "Hacemos envíos a municipios de Cundinamarca en aproximadamente 24 horas.",
  },
  {
    pregunta: "¿Cómo guardo productos para después?",
    respuesta:
      "Toca el corazón de cualquier producto. Los encontrarás en «Favoritos», en la barra superior.",
  },
  {
    pregunta: "Soy productor, ¿cómo vendo en AgriMarket?",
    respuesta:
      "Regístrate y solicita el rol de productor. Desde tu panel podrás publicar tus productos y atender las solicitudes de compra.",
  },
  {
    pregunta: "¿Qué es una PQR?",
    respuesta:
      "Es una Petición, Queja, Reclamo o Sugerencia. Usa el formulario de esta página y te responderemos al correo que indiques.",
  },
];

const TIPOS_PQR = ["Petición", "Queja", "Reclamo", "Sugerencia"];

const FORM_INICIAL = {
  tipo: "Petición",
  pedido: "",
  nombres: "",
  apellidos: "",
  correo: "",
  descripcion: "",
  acepta_politicas: false,
};

const inputClass =
  "min-h-11 w-full rounded-xl border border-[#C9D6C0] bg-white px-3 text-sm outline-none focus:border-[#14432F] focus:ring-2 focus:ring-[#CFE7D6]";
const labelClass = "mb-1.5 block text-sm font-bold text-[#17261D]";

const Ayuda = () => {
  const [form, setForm] = useState(FORM_INICIAL);
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  // La PQR se registra con el mismo endpoint del formulario de contacto
  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);

    const encabezado = `[PQR - ${form.tipo}]${form.pedido.trim() ? ` Pedido #${form.pedido.trim()}` : ""}`;

    try {
      const respuesta = await fetch("https://agrimarket-yfbo.onrender.com/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombres: form.nombres,
          apellidos: form.apellidos,
          correo: form.correo,
          mensaje: `${encabezado}\n${form.descripcion}`,
          acepta_politicas: form.acepta_politicas,
        }),
      });
      const datos = await respuesta.json();

      if (!respuesta.ok) {
        toast.error(datos.mensaje || "No se pudo enviar la PQR.");
        return;
      }

      toast.success("Recibimos tu PQR. Te responderemos al correo indicado.");
      setForm(FORM_INICIAL);
    } catch (error) {
      console.error("Error enviando PQR:", error);
      toast.error("No se pudo enviar la PQR.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7F1]">
      <Navbar />
      <Toaster position="bottom-right" />

      <main className="mx-auto w-full max-w-6xl flex-grow px-4 pb-14 pt-[168px]">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-[#14432F] hover:underline"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Volver al inicio
        </Link>

        <h1 className="text-3xl font-extrabold tracking-tight text-[#17261D] sm:text-4xl">Ayuda y PQR</h1>
        <p className="mt-2 max-w-2xl text-[#4F6355]">
          Resuelve tus dudas frecuentes o envíanos una petición, queja, reclamo o sugerencia.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          {/* Preguntas frecuentes */}
          <section aria-labelledby="titulo-faq">
            <h2 id="titulo-faq" className="mb-4 flex items-center gap-2 text-xl font-extrabold text-[#17261D]">
              <QuestionMarkCircleIcon className="h-6 w-6 text-[#14432F]" />
              Preguntas frecuentes
            </h2>
            <div className="flex flex-col gap-3">
              {PREGUNTAS.map(({ pregunta, respuesta }) => (
                <details key={pregunta} className="group rounded-2xl border border-[#E1E8DA] bg-white p-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold text-[#17261D]">
                    {pregunta}
                    <ChevronDownIcon className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-sm text-[#4F6355]">{respuesta}</p>
                </details>
              ))}
            </div>
          </section>

          {/* Formulario PQR */}
          <section
            id="pqr"
            aria-labelledby="titulo-pqr"
            className="scroll-mt-[160px] rounded-2xl border border-[#E1E8DA] bg-white p-5 sm:p-6"
          >
            <h2 id="titulo-pqr" className="text-xl font-extrabold text-[#17261D]">
              Radicar una PQR
            </h2>

            <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
              <fieldset>
                <legend className={labelClass}>Tipo de solicitud</legend>
                <div className="flex flex-wrap gap-2">
                  {TIPOS_PQR.map((tipo) => (
                    <label
                      key={tipo}
                      className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                        form.tipo === tipo
                          ? "border-[#14432F] bg-[#14432F] text-white"
                          : "border-[#C9D6C0] text-[#17261D] hover:bg-[#EAF0E2]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="tipo"
                        value={tipo}
                        checked={form.tipo === tipo}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      {tipo}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pqr-nombres" className={labelClass}>Nombres</label>
                  <input id="pqr-nombres" name="nombres" value={form.nombres} onChange={handleChange} required className={inputClass} />
                </div>
                <div>
                  <label htmlFor="pqr-apellidos" className={labelClass}>Apellidos</label>
                  <input id="pqr-apellidos" name="apellidos" value={form.apellidos} onChange={handleChange} required className={inputClass} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pqr-correo" className={labelClass}>Correo electrónico</label>
                  <input id="pqr-correo" type="email" name="correo" value={form.correo} onChange={handleChange} required className={inputClass} />
                </div>
                <div>
                  <label htmlFor="pqr-pedido" className={labelClass}>
                    N.º de pedido <span className="font-normal text-[#4F6355]">(opcional)</span>
                  </label>
                  <input id="pqr-pedido" name="pedido" value={form.pedido} onChange={handleChange} className={inputClass} />
                </div>
              </div>

              <div>
                <label htmlFor="pqr-descripcion" className={labelClass}>Descripción</label>
                <textarea
                  id="pqr-descripcion"
                  name="descripcion"
                  rows={5}
                  value={form.descripcion}
                  onChange={handleChange}
                  required
                  placeholder="Cuéntanos qué pasó o qué necesitas"
                  className={`${inputClass} py-2`}
                />
              </div>

              <label className="flex items-start gap-2 text-sm text-[#4F6355]">
                <input
                  type="checkbox"
                  name="acepta_politicas"
                  checked={form.acepta_politicas}
                  onChange={handleChange}
                  required
                  className="mt-0.5 h-4 w-4 accent-[#14432F]"
                />
                Acepto las políticas de tratamiento de datos personales.
              </label>

              <button
                type="submit"
                disabled={enviando}
                className="min-h-11 rounded-xl bg-[#14432F] py-3 text-sm font-bold text-white transition-colors hover:bg-[#0E3323] disabled:opacity-60"
              >
                {enviando ? "Enviando..." : "Enviar PQR"}
              </button>
            </form>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Ayuda;

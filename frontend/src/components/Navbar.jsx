import {
  ShoppingCartIcon,
  UserCircleIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowRightOnRectangleIcon,
  WrenchScrewdriverIcon,
  ChevronDownIcon,
  TruckIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  HeartIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";

import { useContext, useState, useEffect, useRef, useMemo } from "react";
import { CarritoContext } from "../context/CarritoContext";
import { useFavoritos } from "../context/FavoritosContext";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { formatoPrecio } from "../utils/ofertas";

const API = "https://agrimarket-yfbo.onrender.com/api";
const DEPARTAMENTO_PERMITIDO = "25"; // Cundinamarca
const CLAVE_UBICACION = "agrimarket_ubicacion_v1";

const theme = {
  accentBg: "bg-[#14432F]",
  transition: "transition-all duration-300 ease-in-out",
};

const obtenerUrlImagen = (ruta) => {
  if (!ruta) return "/images/placeholder.jpg";
  if (ruta.startsWith("/uploads/")) return `https://agrimarket-yfbo.onrender.com${ruta}`;
  return ruta;
};

const normalizar = (texto = "") =>
  texto.toString().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Cierra un desplegable al hacer clic fuera de él
const useClickFuera = (ref, alCerrar) => {
  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) alCerrar();
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [ref, alCerrar]);
};

/**
 * Buscador de productos con sugerencias. Una sugerencia lleva al detalle del producto;
 * Enter (o la lupa) lleva al inicio y filtra la grilla por el texto escrito.
 */
function BuscadorProductos({ id, className = "", onBuscar }) {
  const { productos } = useContext(CarritoContext);
  const navigate = useNavigate();
  const [texto, setTexto] = useState("");
  const [abierto, setAbierto] = useState(false);
  const contenedorRef = useRef(null);

  useClickFuera(contenedorRef, () => setAbierto(false));

  const sugerencias = useMemo(() => {
    const q = normalizar(texto.trim());
    if (q.length < 2) return [];
    return productos
      .filter((p) => Number(p.estado_id) === 1 && normalizar(p.nombre).includes(q))
      .slice(0, 6);
  }, [productos, texto]);

  const buscar = (e) => {
    e.preventDefault();
    setAbierto(false);
    onBuscar?.();
    navigate("/", { state: { scrollTo: "productos", busqueda: texto.trim() } });
  };

  const irAProducto = (id) => {
    setAbierto(false);
    setTexto("");
    onBuscar?.();
    navigate(`/producto/${id}`);
  };

  return (
    <form role="search" onSubmit={buscar} ref={contenedorRef} className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Buscar productos
      </label>
      <input
        id={id}
        type="search"
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setAbierto(true);
        }}
        onFocus={() => setAbierto(true)}
        onKeyDown={(e) => e.key === "Escape" && setAbierto(false)}
        placeholder="Buscar frutas, verduras, lácteos..."
        autoComplete="off"
        className="h-10 w-full rounded-xl border border-[#C9D6C0] bg-[#F5F7F1] pl-4 pr-12 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-500 focus:border-[#14432F] focus:bg-white focus:ring-2 focus:ring-[#CFE7D6]"
      />
      <button
        type="submit"
        aria-label="Buscar"
        className="absolute right-1 top-1 flex h-8 w-10 items-center justify-center rounded-lg text-[#14432F] hover:bg-[#EAF0E2]"
      >
        <MagnifyingGlassIcon className="h-5 w-5" />
      </button>

      {abierto && texto.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl">
          {sugerencias.length === 0 ? (
            <p className="px-4 py-3 text-sm text-gray-500">
              Sin coincidencias. Presiona Enter para buscar «{texto.trim()}».
            </p>
          ) : (
            <ul>
              {sugerencias.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => irAProducto(p.id)}
                    className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-[#F5F7F1]"
                  >
                    <img
                      src={obtenerUrlImagen(p.imagen)}
                      alt=""
                      className="h-9 w-9 shrink-0 rounded-lg bg-[#DCE6D3] object-cover"
                    />
                    <span className="min-w-0 flex-1 truncate text-sm text-gray-900">{p.nombre}</span>
                    <span className="text-sm font-bold text-[#14432F]">{formatoPrecio(p.precio)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}

function Navbar() {
  const { carrito, setCarritoVisible, categorias } = useContext(CarritoContext);
  const { favoritos } = useFavoritos();

  const { isAuthenticated, logout, usuario } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [categoriasOpen, setCategoriasOpen] = useState(false);
  const [categoriasMovilOpen, setCategoriasMovilOpen] = useState(false);
  const [ubicacionOpen, setUbicacionOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Ubicación preferida del comprador (municipio de Cundinamarca), guardada en el navegador
  const [ubicacion, setUbicacion] = useState(() => localStorage.getItem(CLAVE_UBICACION) || "");
  const [municipios, setMunicipios] = useState([]);
  const [filtroMunicipio, setFiltroMunicipio] = useState("");

  const userMenuRef = useRef(null);
  const categoriasRef = useRef(null);
  const ubicacionRef = useRef(null);

  useClickFuera(userMenuRef, () => setUserMenuOpen(false));
  useClickFuera(categoriasRef, () => setCategoriasOpen(false));
  useClickFuera(ubicacionRef, () => setUbicacionOpen(false));

  const totalItems = carrito.reduce((t, i) => t + i.cantidad, 0);

  const isAdmin = usuario?.rol === 1;

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // cierra el menú móvil si la pantalla pasa a desktop
  useEffect(() => {
    if (!isMobile) setMenuOpen(false);
  }, [isMobile]);

  // bloquea el scroll del body mientras el menú móvil está abierto
  useEffect(() => {
    if (isMobile && menuOpen) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
  }, [isMobile, menuOpen]);

  // Carga los municipios la primera vez que se abre el selector de ubicación (o el menú móvil)
  useEffect(() => {
    if ((!ubicacionOpen && !menuOpen) || municipios.length > 0) return;
    fetch(`${API}/municipios`)
      .then((res) => res.json())
      .then((data) =>
        setMunicipios(
          data
            .filter((m) => m.departamento_code === DEPARTAMENTO_PERMITIDO)
            .map((m) => m.nombre)
            .sort((a, b) => a.localeCompare(b))
        )
      )
      .catch((err) => console.error("Error cargando municipios:", err));
  }, [ubicacionOpen, menuOpen, municipios.length]);

  const municipiosVisibles = useMemo(() => {
    const q = normalizar(filtroMunicipio.trim());
    return q ? municipios.filter((m) => normalizar(m).includes(q)) : municipios;
  }, [municipios, filtroMunicipio]);

  const handleLogout = () => {
    setUserMenuOpen(false);
    navigate("/");
    setTimeout(() => logout(), 50);
  };

  // Ir a una sección del inicio (si estás en otra página, vuelve al home primero)
  const irASeccion = (id, extra = {}) => {
    setMenuOpen(false);

    if (location.pathname !== "/" || Object.keys(extra).length > 0) {
      navigate("/", { state: { scrollTo: id, ...extra } });
      return;
    }

    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const elegirCategoria = (categoria) => {
    setCategoriasOpen(false);
    setCategoriasMovilOpen(false);
    irASeccion("productos", { categoria });
  };

  const elegirUbicacion = (municipio) => {
    setUbicacion(municipio);
    setUbicacionOpen(false);
    setFiltroMunicipio("");
    if (municipio) localStorage.setItem(CLAVE_UBICACION, municipio);
    else localStorage.removeItem(CLAVE_UBICACION);
    irASeccion("productos", { municipio });
  };

  // Al llegar al home con una sección pendiente, hace el scroll
  useEffect(() => {
    if (location.pathname === "/" && location.state?.scrollTo) {
      const id = location.state.scrollTo;

      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);

      // limpia el estado para que no se repita al recargar
      navigate("/", { replace: true, state: null });
    }
  }, [location]);

  const navLinks = [
    { name: "Ofertas", path: "/ofertas" },
    { name: "Últimos ingresos", path: "/ultimos-ingresos" },
    { name: "Favoritos", path: "/favoritos", icon: HeartIcon, badge: favoritos.length },
    { name: "Mis pedidos", path: "/pedidos" },
    { name: "Ayuda / PQR", path: "/ayuda", icon: QuestionMarkCircleIcon },
    { name: "Contacto", path: "/contacto" },
  ];

  const linkActivo = (path) => location.pathname === path;

  return (
    <header className="fixed top-0 w-full z-50">
      {/* Barra de envíos (h-9 = 36px) */}
      <div className="h-9 bg-[#14432F] text-white flex items-center justify-center gap-2 px-4 text-xs sm:text-sm">
        <TruckIcon className="h-4 w-4 shrink-0 text-[#F6D77A]" />
        <p className="truncate">
          <span className="sm:hidden">Envíos en 24 h · Pago contra entrega</span>
          <span className="hidden sm:inline">
            Envíos a Cundinamarca en 24 h · Pago contra entrega disponible
          </span>
        </p>
      </div>

      <nav className="bg-white w-full border-b border-gray-100 shadow-sm">
        {/* Fila principal (h-16 = 64px): logo, buscador, carrito y usuario */}
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <div className="flex items-center gap-3 shrink-0">
            {isMobile && (
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
                className="p-2 hover:bg-gray-50 rounded-lg"
              >
                {menuOpen ? (
                  <XMarkIcon className="h-6 w-6 text-gray-900" />
                ) : (
                  <Bars3Icon className="h-6 w-6 text-gray-900" />
                )}
              </button>
            )}

            <Link
              to="/"
              className="flex items-center gap-2 text-xl font-extrabold text-[#14432F] tracking-tight"
            >
              <img src="/favicon.svg" alt="" className="h-8 w-8" />
              AgrilMarket
            </Link>
          </div>

          {/* Buscador (escritorio) */}
          <BuscadorProductos id="buscador-escritorio" className="hidden md:block flex-1 max-w-2xl mx-auto" />

          {/* Icons Right */}
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            {/* Carrito */}
            <button
              onClick={() => setCarritoVisible(true)}
              aria-label="Abrir carrito"
              className="p-2 text-gray-900 relative"
            >
              <ShoppingCartIcon className="h-6 w-6" />

              {totalItems > 0 && (
                <span
                  className={`absolute top-1 right-1 ${theme.accentBg} text-white text-[10px] h-4 w-4 rounded-full flex items-center justify-center font-bold`}
                >
                  {totalItems}
                </span>
              )}
            </button>

            {/* Usuario */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                aria-label="Menú de usuario"
                className="p-2 text-gray-900 hover:bg-gray-50 rounded-full transition-colors"
              >
                <UserCircleIcon className="h-7 w-7" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-100 rounded-lg shadow-xl py-2 z-50">

                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-2 border-b border-gray-50 mb-1">
                        <p className="text-[10px] uppercase font-bold text-gray-400">
                          Bienvenido
                        </p>

                        <p className="text-sm font-bold text-gray-900 truncate">
                          {`${usuario?.nombres?.split(" ")[0] || ""} ${usuario?.apellidos?.split(" ")[0] || ""
                            }`}
                        </p>
                      </div>

                      {isAdmin && (
                        <div className="border-t border-gray-100 mt-2 pt-2">
                          <p className="px-4 pb-2 text-[10px] uppercase font-bold tracking-wider text-gray-400">
                            Administración
                          </p>

                          <Link
                            to="/admin"
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <WrenchScrewdriverIcon className="h-4 w-4 mr-3 text-gray-400" />
                            Panel Administrativo
                          </Link>

                          <Link
                            to="/admin-productos"
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <WrenchScrewdriverIcon className="h-4 w-4 mr-3 text-gray-400" />
                            Administrar Productos
                          </Link>

                          <Link
                            to="/admin-categorias"
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <WrenchScrewdriverIcon className="h-4 w-4 mr-3 text-gray-400" />
                            Administrar Categorías
                          </Link>

                          <Link
                            to="/admin-etiquetas"
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <WrenchScrewdriverIcon className="h-4 w-4 mr-3 text-gray-400" />
                            Administrar Etiquetas
                          </Link>

                          <Link
                            to="/admin-users"
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <WrenchScrewdriverIcon className="h-4 w-4 mr-3 text-gray-400" />
                            Administrar Usuarios
                          </Link>
                        </div>
                      )}

                      {/*  Enlaces para Productor Agrícola (Rol 3) */}
                      {usuario?.rol === 3 && (
                        <div className="border-t border-gray-100 mt-2 pt-2">
                          <p className="px-4 pb-2 text-[10px] uppercase font-bold tracking-wider text-gray-400">
                            Panel de Productor
                          </p>
                          <Link
                            to="/admin-productos"
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <WrenchScrewdriverIcon className="h-4 w-4 mr-3 text-gray-400" />
                            Mis Productos
                          </Link>
                          <Link to="/productor-solicitudes" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                            {/* Puedes usar otro icono si prefieres, importándolo arriba */}
                            <WrenchScrewdriverIcon className="h-4 w-4 mr-3 text-gray-400" />
                            Solicitudes de Compra
                          </Link>
                        </div>
                      )}

                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <ArrowRightOnRectangleIcon className="h-4 w-4 mr-3" />
                        Cerrar sesión
                      </button>
                    </>
                  ) : (
                    <div className="px-3 py-1 flex flex-col gap-2">
                      <Link
                        to="/login"
                        className="flex items-center justify-center w-full py-2 border border-gray-200 rounded-md text-gray-900 text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm"
                      >
                        Iniciar sesión
                      </Link>

                      <Link
                        to="/registrarse"
                        className="flex items-center justify-center w-full py-2 border border-gray-200 rounded-md text-gray-900 text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm"
                      >
                        Registrarse
                      </Link>
                    </div>

                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sub-barra (h-11 = 44px). Móvil: buscador. Escritorio: ubicación, categorías y accesos */}
        <div className="border-t border-gray-100">
          <div className="container mx-auto px-4 h-11 flex items-center">
            <BuscadorProductos id="buscador-movil" className="w-full md:hidden" onBuscar={() => setMenuOpen(false)} />

            <div className="hidden md:flex w-full items-center gap-1 text-sm">
              {/* Ubicación */}
              <div className="relative shrink-0" ref={ubicacionRef}>
                <button
                  type="button"
                  onClick={() => setUbicacionOpen(!ubicacionOpen)}
                  aria-expanded={ubicacionOpen}
                  className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-left hover:bg-gray-50"
                >
                  <MapPinIcon className="h-5 w-5 text-[#14432F]" />
                  <span className="flex flex-col leading-tight">
                    <span className="text-[10px] text-gray-500">Comprar en</span>
                    <span className="max-w-[140px] truncate text-xs font-bold text-gray-900">
                      {ubicacion || "Todo Cundinamarca"}
                    </span>
                  </span>
                </button>

                {ubicacionOpen && (
                  <div className="absolute left-0 top-full z-50 mt-1 w-72 rounded-xl border border-gray-100 bg-white p-3 shadow-xl">
                    <p className="mb-2 text-sm font-bold text-gray-900">Elige tu municipio</p>
                    <input
                      type="text"
                      value={filtroMunicipio}
                      onChange={(e) => setFiltroMunicipio(e.target.value)}
                      placeholder="Buscar municipio..."
                      aria-label="Buscar municipio"
                      className="mb-2 h-9 w-full rounded-lg border border-[#C9D6C0] px-3 text-sm outline-none focus:border-[#14432F]"
                    />
                    <ul className="max-h-60 overflow-y-auto">
                      <li>
                        <button
                          type="button"
                          onClick={() => elegirUbicacion("")}
                          className="w-full rounded-lg px-3 py-2 text-left text-sm font-bold text-[#14432F] hover:bg-[#F5F7F1]"
                        >
                          Todo Cundinamarca
                        </button>
                      </li>
                      {municipios.length === 0 && (
                        <li className="px-3 py-2 text-sm text-gray-500">Cargando municipios...</li>
                      )}
                      {municipiosVisibles.map((m) => (
                        <li key={m}>
                          <button
                            type="button"
                            onClick={() => elegirUbicacion(m)}
                            className={`w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#F5F7F1] ${
                              m === ubicacion ? "font-bold text-[#14432F]" : "text-gray-700"
                            }`}
                          >
                            {m}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <span className="mx-2 h-5 w-px bg-gray-200" aria-hidden="true" />

              {/* Categorías */}
              <div className="relative shrink-0" ref={categoriasRef}>
                <button
                  type="button"
                  onClick={() => setCategoriasOpen(!categoriasOpen)}
                  aria-expanded={categoriasOpen}
                  className="flex items-center gap-1 rounded-lg px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                >
                  Categorías
                  <ChevronDownIcon
                    className={`h-3.5 w-3.5 transition-transform duration-300 ${categoriasOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {categoriasOpen && (
                  <div className="absolute left-0 top-full z-50 mt-1 min-w-[200px] rounded-xl border border-gray-100 bg-white py-1 shadow-xl">
                    {categorias.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => elegirCategoria(cat)}
                        className="block w-full px-4 py-2 text-left text-sm capitalize text-gray-700 hover:bg-[#F5F7F1] hover:text-gray-900"
                      >
                        {cat === "todos" ? "Todas las categorías" : cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Accesos rápidos */}
              <div className="flex min-w-0 items-center gap-1 overflow-x-auto whitespace-nowrap">
                {navLinks.map(({ name, path, icon: Icon, badge }) => (
                  <Link
                    key={name}
                    to={path}
                    className={`flex items-center gap-1 rounded-lg px-3 py-1.5 font-medium ${theme.transition} ${
                      linkActivo(path)
                        ? "bg-[#EAF0E2] text-[#14432F]"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    {Icon && <Icon className="h-4 w-4" />}
                    {name}
                    {badge > 0 && (
                      <span className="ml-0.5 rounded-full bg-[#14432F] px-1.5 text-[10px] font-bold text-white">
                        {badge}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu Panel - overlay a pantalla completa (36px barra + 64px navbar + 44px buscador = 144px) */}
        {isMobile && menuOpen && (
          <div className="fixed inset-x-0 top-[144px] bottom-0 bg-white overflow-y-auto z-40">
            <div className="flex flex-col py-2">
              <button
                onClick={() => irASeccion("inicio")}
                className="block w-full text-left px-4 py-4 text-base font-medium text-gray-700 hover:bg-gray-50 border-b border-gray-50"
              >
                Inicio
              </button>

              {/* Categorías (acordeón) */}
              <div className="border-b border-gray-50">
                <button
                  onClick={() => setCategoriasMovilOpen(!categoriasMovilOpen)}
                  className="flex items-center justify-between w-full px-4 py-4 text-base font-medium text-gray-700 hover:bg-gray-50"
                >
                  Categorías
                  <ChevronDownIcon
                    className={`h-4 w-4 transition-transform duration-300 ${categoriasMovilOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {categoriasMovilOpen && (
                  <div className="bg-gray-50">
                    {categorias.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => elegirCategoria(cat)}
                        className="block w-full text-left px-8 py-3 text-sm capitalize text-gray-600 hover:bg-gray-100"
                      >
                        {cat === "todos" ? "Todas las categorías" : cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Ubicación */}
              <div className="border-b border-gray-50 px-4 py-4">
                <label htmlFor="ubicacion-movil" className="flex items-center gap-2 text-base font-medium text-gray-700">
                  <MapPinIcon className="h-5 w-5 text-[#14432F]" />
                  Comprar en
                </label>
                <select
                  id="ubicacion-movil"
                  value={ubicacion}
                  onChange={(e) => elegirUbicacion(e.target.value)}
                  className="mt-2 h-11 w-full rounded-xl border border-[#C9D6C0] bg-white px-3 text-sm"
                >
                  <option value="">Todo Cundinamarca</option>
                  {ubicacion && !municipios.includes(ubicacion) && <option value={ubicacion}>{ubicacion}</option>}
                  {municipios.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {navLinks.map(({ name, path, icon: Icon, badge }) => (
                <Link
                  key={name}
                  to={path}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-4 text-base font-medium text-gray-700 hover:bg-gray-50 border-b border-gray-50 last:border-b-0"
                >
                  {Icon && <Icon className="h-5 w-5" />}
                  {name}
                  {badge > 0 && (
                    <span className="rounded-full bg-[#14432F] px-2 text-xs font-bold text-white">{badge}</span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;

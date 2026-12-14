import { createContext, useState, useEffect, useMemo, useCallback } from "react";
import { toast } from "react-hot-toast";

export const CarritoContext = createContext();

// El carrito se guarda en el navegador para que no se pierda al refrescar
const CLAVE_CARRITO = "agrimarket_carrito_v1";

const leerCarritoGuardado = () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO) || "[]");
    return Array.isArray(guardado)
      ? guardado.filter((item) => item && item.id != null && Number(item.cantidad) > 0)
      : [];
  } catch {
    return [];
  }
};

export const CarritoProvider = ({ children }) => {
  const [productos, setProductos] = useState([]);
  const [estados, setEstados] = useState([]);
  const [carrito, setCarrito] = useState(leerCarritoGuardado);
  const [carritoVisible, setCarritoVisible] = useState(false);
  const [comprarVisible, setComprarVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("todos");

  // 🔄 Cargar productos completos (se puede volver a llamar al crear/editar/eliminar productos)
  const recargarProductos = useCallback(async ({ silencioso = false } = {}) => {
    try {
      if (!silencioso) setLoading(true);
      const response = await fetch("https://agrimarket-yfbo.onrender.com/api/productos");
      if (!response.ok) throw new Error("Error al cargar productos");
      const data = await response.json();

      const productosNormalizados = data.map((prod) => ({
        ...prod,
        categoria: prod.categoria || "general",
      }));

      setProductos(productosNormalizados);
      setError(null);
    } catch (err) {
      setError(err.message);
      toast.error("Error al cargar productos");
    } finally {
      if (!silencioso) setLoading(false);
    }
  }, []);

  useEffect(() => {
    recargarProductos();
  }, [recargarProductos]);

  // 💾 Guardar el carrito en el navegador cada vez que cambia (también cuando se vacía tras comprar)
  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    } catch {
      /* sin almacenamiento disponible: el carrito solo vive en esta pestaña */
    }
  }, [carrito]);

  // 🔁 Al cargar los productos, actualiza el carrito guardado con los datos actuales:
  // precio, stock y estado pueden haber cambiado desde que se agregó.
  const [carritoSincronizado, setCarritoSincronizado] = useState(false);
  useEffect(() => {
    if (carritoSincronizado || productos.length === 0) return;
    setCarritoSincronizado(true);

    let ajustados = 0;
    setCarrito((prev) =>
      prev
        .map((item) => {
          const actual = productos.find((p) => p.id === item.id);
          // Ya no existe, está inactivo o agotado: se quita
          if (!actual || Number(actual.estado_id) !== 1 || actual.stock <= 0) {
            ajustados++;
            return null;
          }
          const cantidad = Math.min(item.cantidad, actual.stock);
          if (cantidad !== item.cantidad || actual.precio !== item.precio) ajustados++;
          return {
            ...item,
            nombre: actual.nombre,
            precio: actual.precio,
            stock: actual.stock,
            etiqueta: actual.etiqueta,
            unidad: actual.unidad,
            estado_id: actual.estado_id,
            cantidad,
          };
        })
        .filter(Boolean)
    );

    if (ajustados > 0) {
      toast("Actualizamos tu carrito con los precios y unidades disponibles hoy");
    }
  }, [productos, carritoSincronizado]);

  // 🔄 Cargar estados
  useEffect(() => {
    const fetchEstados = async () => {
      try {
        const response = await fetch("https://agrimarket-yfbo.onrender.com/api/estados");
        if (!response.ok) throw new Error("Error al cargar estados");
        const data = await response.json();
        setEstados(data);
      } catch (err) {
        console.error(err);
        toast.error("Error al cargar estados");
      }
    };

    fetchEstados();
  }, []);

  // 🔄 Obtener productos paginados desde el backend
  const obtenerProductosPaginados = async ({ page, pageSize, search = "", categoria = "" }) => {
    try {
      const response = await fetch(
        `https://agrimarket-yfbo.onrender.com/api/productos/paginados?page=${page}&pageSize=${pageSize}&search=${encodeURIComponent(search)}&categoria=${encodeURIComponent(categoria)}`
      );

      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      const data = await response.json();

      if (!data.productos || !data.total) throw new Error("Formato de respuesta inválido");

      return { productos: data.productos, total: data.total };
    } catch (err) {
      console.error("Error al obtener productos paginados:", err.message);
      return { productos: [], total: 0 };
    }
  };

  // 📦 Categorías dinámicas
  const categorias = useMemo(() => {
    const cats = [...new Set(productos.map((prod) => prod.categoria))].sort();
    return ["todos", ...cats];
  }, [productos]);

  // 🔍 Productos filtrados por categoría
  const productosFiltrados = useMemo(() => {
    return categoriaSeleccionada === "todos"
      ? productos
      : productos.filter((prod) => prod.categoria === categoriaSeleccionada);
  }, [productos, categoriaSeleccionada]);

  // 🛒 Agregar producto al carrito (solo estado local)
  const agregarAlCarrito = (producto) => {
    // Si el producto es nuevo y aún no está en la lista local, se usan los datos recibidos
    const productoEnTienda = productos.find((p) => p.id === producto.id) || producto;
    const inactivo =
      productoEnTienda.estado_id != null && Number(productoEnTienda.estado_id) !== 1;
    if (Number(productoEnTienda.stock) < 1 || inactivo) {
      toast.error("Producto agotado");
      return;
    }

    setCarrito((prev) => {
      const existe = prev.find((item) => item.id === producto.id);
      return existe
        ? prev.map((item) =>
            item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
          )
        : [...prev, { ...producto, cantidad: 1 }];
    });

    setProductos((prev) =>
      prev.map((p) => (p.id === producto.id ? { ...p, stock: p.stock - 1 } : p))
    );

    toast.success("Producto agregado al carrito");
  };

  // ❌ Eliminar producto del carrito (solo estado local)
  const eliminarDelCarrito = (productoId, eliminarTodo = false) => {
    const productoEnCarrito = carrito.find((item) => item.id === productoId);
    if (!productoEnCarrito) return;

    const cantidadARestaurar = eliminarTodo ? productoEnCarrito.cantidad : 1;

    setCarrito((prev) =>
      eliminarTodo
        ? prev.filter((item) => item.id !== productoId)
        : prev
            .map((item) =>
              item.id === productoId ? { ...item, cantidad: item.cantidad - 1 } : item
            )
            .filter((item) => item.cantidad > 0)
    );

    setProductos((prev) =>
      prev.map((p) =>
        p.id === productoId ? { ...p, stock: p.stock + cantidadARestaurar } : p
      )
    );
  };

  // ✅ Finalizar compra (ahí sí actualizas BD)
  const finalizarCompra = async () => {
    try {
      for (const item of carrito) {
        await fetch(`https://agrimarket-yfbo.onrender.com/api/productos/${item.id}/stock`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cantidad: item.cantidad }),
        });
      }
      setCarrito([]);
      setCarritoVisible(false);
      setComprarVisible(true);
      toast.success("¡Gracias por tu compra!");
    } catch (err) {
      toast.error("Error al procesar la compra");
    }
  };

  // 🚫 Inactivar producto
  const inactivarProducto = async (productoId) => {
    try {
      const response = await fetch(
        `https://agrimarket-yfbo.onrender.com/api/productos/${productoId}/estado`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado_id: 2 }),
        }
      );

      if (!response.ok) throw new Error("Error al inactivar producto");

      setProductos((prev) =>
        prev.map((p) => (p.id === productoId ? { ...p, estado_id: 2 } : p))
      );

      toast.success("Producto inactivado correctamente");
    } catch (err) {
      toast.error("Error al inactivar producto");
    }
  };

  return (
    <CarritoContext.Provider
      value={{
        productos,
        productosFiltrados,
        categorias,
        categoriaSeleccionada,
        setCategoriaSeleccionada,
        carrito,
        carritoVisible,
        setCarritoVisible,
        agregarAlCarrito,
        eliminarDelCarrito,
        finalizarCompra,
        loading,
        error,
        estados,
        inactivarProducto,
        obtenerProductosPaginados,
        recargarProductos,
        comprarVisible,
        setComprarVisible,
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
};

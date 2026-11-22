import { createContext, useState, useContext, useMemo, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import { CarritoContext } from "./CarritoContext";

const API = "https://agrimarket-yfbo.onrender.com/api";

export const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
    const [loadingProducts, setLoadingProducts] = useState(false);
    // Para que el catálogo del carrito se entere de productos nuevos/editados/eliminados
    const { recargarProductos } = useContext(CarritoContext) || {};

    // 🏷️ Categorías registradas (tabla categorias del backend), con su imagen
    const [listaCategorias, setListaCategorias] = useState([]);

    const recargarCategorias = useCallback(async () => {
        try {
            const response = await fetch(`${API}/categorias`);
            if (!response.ok) throw new Error("Error al obtener categorías");
            setListaCategorias(await response.json());
        } catch (err) {
            console.error("Error cargando categorías:", err);
        }
    }, []);

    useEffect(() => {
        recargarCategorias();
    }, [recargarCategorias]);

    // Solo los nombres, para selects y filtros
    const categorias = useMemo(() => listaCategorias.map((c) => c.nombre), [listaCategorias]);

    const guardarCategoria = async ({ id, nombre, imagen, imagenExistente }) => {
        try {
            const formData = new FormData();
            formData.append("nombre", nombre);
            if (imagen) formData.append("imagen", imagen);
            if (imagenExistente !== undefined) formData.append("imagenExistente", imagenExistente);

            const response = await fetch(id ? `${API}/categorias/${id}` : `${API}/categorias`, {
                method: id ? "PUT" : "POST",
                body: formData,
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Error al guardar la categoría");

            toast.success(id ? "Categoría actualizada" : "Categoría creada");
            await recargarCategorias();
            // Renombrar una categoría también cambia sus productos
            if (id) recargarProductos?.({ silencioso: true });
            return true;
        } catch (err) {
            toast.error(err.message);
            return false;
        }
    };

    const eliminarCategoria = async (id) => {
        try {
            const response = await fetch(`${API}/categorias/${id}`, { method: "DELETE" });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Error al eliminar la categoría");
            toast.success("Categoría eliminada");
            await recargarCategorias();
            return true;
        } catch (err) {
            toast.error(err.message);
            return false;
        }
    };

    // 🔖 Etiquetas registradas (tabla etiquetas del backend): "Fresco", "Oferta", "-15%"...
    const [listaEtiquetas, setListaEtiquetas] = useState([]);

    const recargarEtiquetas = useCallback(async () => {
        try {
            const response = await fetch(`${API}/etiquetas`);
            if (!response.ok) throw new Error("Error al obtener etiquetas");
            setListaEtiquetas(await response.json());
        } catch (err) {
            console.error("Error cargando etiquetas:", err);
        }
    }, []);

    useEffect(() => {
        recargarEtiquetas();
    }, [recargarEtiquetas]);

    const guardarEtiqueta = async ({ id, nombre }) => {
        try {
            const response = await fetch(id ? `${API}/etiquetas/${id}` : `${API}/etiquetas`, {
                method: id ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nombre }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Error al guardar la etiqueta");

            toast.success(id ? "Etiqueta actualizada" : "Etiqueta creada");
            await recargarEtiquetas();
            // Renombrar una etiqueta cambia cómo se ven sus productos (y si son oferta)
            if (id) recargarProductos?.({ silencioso: true });
            return true;
        } catch (err) {
            toast.error(err.message);
            return false;
        }
    };

    const eliminarEtiqueta = async (id) => {
        try {
            const response = await fetch(`${API}/etiquetas/${id}`, { method: "DELETE" });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Error al eliminar la etiqueta");
            toast.success("Etiqueta eliminada");
            await recargarEtiquetas();
            return true;
        } catch (err) {
            toast.error(err.message);
            return false;
        }
    };

    const obtenerProductosPaginados = async ({
        page,
        pageSize,
        search = "",
        categoria = "",
        etiqueta_id = "",
        usuario_id = "",
        estado_id = "",
        stock = "",
        precio_min = "",
        precio_max = "",
        sort_by = "",
        sort_dir = "",
    }) => {
        try {
            setLoadingProducts(true);
            const queryParams = new URLSearchParams({
                page,
                pageSize,
                search,
                categoria,
                etiqueta_id,
                usuario_id,
                estado_id,
                stock,
                precio_min,
                precio_max,
                sort_by,
                sort_dir,
            });

            const response = await fetch(
                `https://agrimarket-yfbo.onrender.com/api/productos/paginados?${queryParams.toString()}`
            );

            if (!response.ok) throw new Error("Error al obtener productos");

            const data = await response.json();
            return {
                productos: data.productos,
                total: data.total
            };
        } catch (err) {
            console.error("Error ProductContext:", err);
            toast.error("No se pudieron cargar los productos");
            return { productos: [], total: 0 };
        } finally {
            setLoadingProducts(false);
        }
    };

    const eliminarProducto = async (id) => {
        try {
            const response = await fetch(`https://agrimarket-yfbo.onrender.com/api/productos/${id}`, {
                method: 'DELETE',
            });
            const data = await response.json();

            if (!response.ok) throw new Error(data.error || "Error al eliminar");

            toast.success("Producto eliminado correctamente");
            recargarProductos?.({ silencioso: true });
            recargarCategorias();
            recargarEtiquetas();
            return true;
        } catch (err) {
            toast.error(err.message);
            return false;
        }
    };

    const guardarProducto = async (producto) => {
        try {
            const url = producto.id
                ? `https://agrimarket-yfbo.onrender.com/api/productos/${producto.id}`
                : `https://agrimarket-yfbo.onrender.com/api/productos`;

            const method = producto.id ? 'PUT' : 'POST';

            // 1. Creamos el "formulario virtual" vacío
            const formData = new FormData();

            // 2. Agregamos los campos de texto manualmente, uno por uno
            formData.append('nombre', producto.nombre);
            formData.append('categoria_id', producto.categoria_id);
            formData.append('precio', producto.precio);
            formData.append('stock', producto.stock);
            formData.append('etiqueta_id', producto.etiqueta_id);
            formData.append('estado_id', producto.estado_id);
            formData.append('usuario_id', producto.usuario_id);
            formData.append('municipio_code', producto.municipio_code);
            formData.append('unidad', producto.unidad || 'kg');

            // 3. Agregamos la imagen SOLO si el usuario seleccionó una
            if (producto.imagen) {
                formData.append('imagen', producto.imagen);
            }

            // Opcional: Si estamos editando y hay una imagen vieja, la mandamos por si acaso
            if (producto.imagenExistente) {
                formData.append('imagenExistente', producto.imagenExistente);
            }

            // 4. Enviamos el formulario al servidor
            const response = await fetch(url, {
                method: method,
                body: formData, // Envíamos la "caja" con los datos y el archivo
                // Nota: NO ponemos headers de "Content-Type", el navegador lo hace automático para FormData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Error al procesar la solicitud");
            }

            toast.success(producto.id ? "Producto actualizado" : "Producto creado");
            recargarProductos?.({ silencioso: true });
            recargarCategorias();
            recargarEtiquetas();
            return true;

        } catch (err) {
            toast.error(err.message);
            return false;
        }
    };

    return (
        <ProductContext.Provider value={{
            obtenerProductosPaginados,
            eliminarProducto,
            guardarProducto,
            loadingProducts,
            categorias,
            listaCategorias,
            recargarCategorias,
            guardarCategoria,
            eliminarCategoria,
            listaEtiquetas,
            recargarEtiquetas,
            guardarEtiqueta,
            eliminarEtiqueta,
        }}>
            {children}
        </ProductContext.Provider>
    );
};
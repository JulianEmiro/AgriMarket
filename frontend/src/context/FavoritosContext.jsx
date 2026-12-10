import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-hot-toast";

const CLAVE_FAVORITOS = "agrimarket_favoritos_v1";

const leerFavoritos = () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_FAVORITOS) || "[]");
    return Array.isArray(guardado) ? guardado : [];
  } catch {
    return [];
  }
};

export const FavoritosContext = createContext();

/**
 * Favoritos del comprador. Se guardan en el navegador (localStorage),
 * así que no requieren iniciar sesión ni cambios en el backend.
 */
export const FavoritosProvider = ({ children }) => {
  const [favoritos, setFavoritos] = useState(leerFavoritos);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(favoritos));
    } catch {
      /* sin almacenamiento disponible: los favoritos solo viven en esta pestaña */
    }
  }, [favoritos]);

  const esFavorito = (id) => favoritos.includes(id);

  const alternarFavorito = (producto) => {
    const yaEsta = favoritos.includes(producto.id);
    setFavoritos((prev) =>
      yaEsta ? prev.filter((id) => id !== producto.id) : [...prev, producto.id]
    );
    toast.success(
      yaEsta ? `${producto.nombre} se quitó de favoritos` : `${producto.nombre} se agregó a favoritos`
    );
  };

  return (
    <FavoritosContext.Provider value={{ favoritos, esFavorito, alternarFavorito }}>
      {children}
    </FavoritosContext.Provider>
  );
};

export const useFavoritos = () => useContext(FavoritosContext);

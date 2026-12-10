import { useMemo } from "react";
import ListadoProductosPagina from "../components/ListadoProductosPagina";
import useProductosActivos from "../hooks/useProductosActivos";
import { useFavoritos } from "../context/FavoritosContext";

const Favoritos = () => {
  const { productos, cargando, error } = useProductosActivos();
  const { favoritos } = useFavoritos();

  // Solo productos activos marcados como favoritos, en el orden en que se guardaron
  const lista = useMemo(
    () => favoritos.map((id) => productos.find((p) => p.id === id)).filter(Boolean),
    [productos, favoritos]
  );

  return (
    <ListadoProductosPagina
      titulo="Mis favoritos"
      descripcion="Los productos que marcaste con el corazón para encontrarlos rápido."
      productos={lista}
      cargando={cargando}
      error={error}
      vacio="Aún no tienes favoritos. Toca el corazón de un producto para guardarlo aquí."
    />
  );
};

export default Favoritos;

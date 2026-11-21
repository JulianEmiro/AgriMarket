import { createContext, useState } from "react";
import { toast } from "react-hot-toast";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [loadingUsers, setLoadingUsers] = useState(false);

  const obtenerUsuariosPaginados = async ({ page, pageSize, search = "", rol_id = "", fecha_desde = "", fecha_hasta = "", sort_by = "", sort_dir = "" }) => {
    try {
      setLoadingUsers(true);
      const queryParams = new URLSearchParams({
        page,
        pageSize,
        search,
        rol_id,
        fecha_desde,
        fecha_hasta,
        sort_by,
        sort_dir,
      });
      const response = await fetch(
        `https://agrimarket-yfbo.onrender.com/api/usuarios/paginados?${queryParams.toString()}`
      );

      if (!response.ok) throw new Error("Error al obtener usuarios");

      const data = await response.json();
      return {
        usuarios: data.usuarios,
        total: data.total
      };
    } catch (err) {
      console.error("Error UserContext:", err);
      toast.error("No se pudieron cargar los usuarios");
      return { usuarios: [], total: 0 };
    } finally {
      setLoadingUsers(false);
    }
  };

  const eliminarUsuario = async (id) => {
    try {
      const response = await fetch(`https://agrimarket-yfbo.onrender.com/api/usuarios/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error || "Error al eliminar");
      
      toast.success("Usuario eliminado correctamente");
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  // --- Nueva función para guardar (Crear o Editar) ---
  const guardarUsuario = async (usuario) => {
    try {
      const url = usuario.id 
        ? `https://agrimarket-yfbo.onrender.com/api/usuarios/${usuario.id}` 
        : `https://agrimarket-yfbo.onrender.com/api/usuarios`;
      
      const method = usuario.id ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(usuario),
      });

      if (!response.ok) throw new Error("Error al guardar usuario");

      toast.success(usuario.id ? "Usuario actualizado" : "Usuario creado");
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  return (
    <UserContext.Provider value={{ 
      obtenerUsuariosPaginados, 
      eliminarUsuario, 
      guardarUsuario, // Agregada
      loadingUsers 
    }}>
      {children}
    </UserContext.Provider>
  );
};
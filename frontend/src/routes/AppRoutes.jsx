import { Routes, Route, Navigate } from "react-router-dom";
import App from "../App";
import DetalleProducto from "../components/DetalleProducto";
import Dashboard from "../pages/Dashboard";
import Admin from "../pages/Admin";
import AdminUsers from "../pages/AdminUsers";
import AdminCategorias from "../pages/AdminCategorias";
import AdminEtiquetas from "../pages/AdminEtiquetas";
import Login from "../pages/Login";
import Registrarse from "../pages/Registrarse";
import ContactoPage from "../pages/Contact";
import PrivateRoute from "./PrivateRoute";
import ProductorSolicitudes from "../pages/ProductorSolicitudes";
import Ofertas from "../pages/Ofertas";
import UltimosIngresos from "../pages/UltimosIngresos";
import Favoritos from "../pages/Favoritos";
import Ayuda from "../pages/Ayuda";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/producto/:id" element={<DetalleProducto />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registrarse" element={<Registrarse />} />
      <Route path="/contacto" element={<ContactoPage  />} />
      <Route path="/ofertas" element={<Ofertas />} />
      <Route path="/ultimos-ingresos" element={<UltimosIngresos />} />
      <Route path="/favoritos" element={<Favoritos />} />
      <Route path="/ayuda" element={<Ayuda />} />

      {/* Rutas Protegidas (Solo Admin) */}
      <Route
        path="/admin"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin-productos"
        element={
          <PrivateRoute>
            <Admin />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin-categorias"
        element={
          <PrivateRoute>
            <AdminCategorias />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin-etiquetas"
        element={
          <PrivateRoute>
            <AdminEtiquetas />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin-users"
        element={
          <PrivateRoute>
            <AdminUsers />
          </PrivateRoute>
        }
      />
      <Route
        path="/productor-Solicitudes"
        element={
          <PrivateRoute>
            <ProductorSolicitudes />
          </PrivateRoute>
        }
      />

      {/* Redirección por defecto */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default AppRoutes;

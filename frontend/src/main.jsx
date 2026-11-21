import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import BotonSubir from "./components/BotonSubir";
import "./index.css";
import { CarritoProvider } from "./context/CarritoContext";
import { AuthProvider } from "./context/AuthContext";
import { UserProvider } from "./context/UserContext"; // 1. Importamos el nuevo provider

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <UserProvider> {/* 2. Envolvemos aquí */}
        <CarritoProvider>
          <BrowserRouter>
            <AppRoutes />
            <BotonSubir />
          </BrowserRouter>
        </CarritoProvider>
      </UserProvider>
    </AuthProvider>
  </React.StrictMode>
);
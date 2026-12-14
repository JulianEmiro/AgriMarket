import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";
import { AuthContext } from "../context/AuthContext";

const renderizar = (isAuthenticated) =>
  render(
    <AuthContext.Provider value={{ isAuthenticated }}>
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route path="/login" element={<p>Página de login</p>} />
          <Route
            path="/admin"
            element={
              <PrivateRoute>
                <p>Panel privado</p>
              </PrivateRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );

describe("PrivateRoute", () => {
  it("muestra el contenido si hay sesión", () => {
    renderizar(true);
    expect(screen.getByText("Panel privado")).toBeInTheDocument();
  });

  it("redirige a /login si no hay sesión", () => {
    renderizar(false);
    expect(screen.getByText("Página de login")).toBeInTheDocument();
    expect(screen.queryByText("Panel privado")).not.toBeInTheDocument();
  });
});

import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthProvider, useAuth } from "./AuthContext";

function Prueba() {
  const { usuario, isAuthenticated, login, logout } = useAuth();
  return (
    <div>
      <span>{isAuthenticated ? `Hola ${usuario.nombres}` : "Sin sesión"}</span>
      <button onClick={() => login({ id: 1, nombres: "Ana", rol: 2 })}>Entrar</button>
      <button onClick={logout}>Salir</button>
    </div>
  );
}

const renderizar = () =>
  render(
    <AuthProvider>
      <Prueba />
    </AuthProvider>
  );

describe("AuthContext", () => {
  it("empieza sin sesión", () => {
    renderizar();
    expect(screen.getByText("Sin sesión")).toBeInTheDocument();
  });

  it("inicia sesión y guarda el usuario en localStorage", async () => {
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(screen.getByText("Hola Ana")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("usuario")).nombres).toBe("Ana");
  });

  it("cierra sesión y borra el usuario", async () => {
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    await userEvent.click(screen.getByRole("button", { name: "Salir" }));
    expect(screen.getByText("Sin sesión")).toBeInTheDocument();
    expect(localStorage.getItem("usuario")).toBeNull();
  });

  it("recupera la sesión guardada al recargar", () => {
    localStorage.setItem("usuario", JSON.stringify({ id: 1, nombres: "Luis" }));
    renderizar();
    expect(screen.getByText("Hola Luis")).toBeInTheDocument();
  });

  it("ignora un valor guardado inválido", () => {
    // Silencia el console.error esperado para no ensuciar la salida
    const consola = vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("usuario", "{no es json");
    renderizar();
    expect(screen.getByText("Sin sesión")).toBeInTheDocument();
    expect(consola).toHaveBeenCalled();
    expect(localStorage.getItem("usuario")).toBeNull();
  });
});

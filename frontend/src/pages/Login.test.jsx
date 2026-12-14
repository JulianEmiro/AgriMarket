import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Login from "./Login";
import { AuthContext } from "../context/AuthContext";

// Navbar y Footer no son parte de lo que se prueba aquí
vi.mock("../components/Navbar", () => ({ default: () => <nav /> }));
vi.mock("../components/Footer", () => ({ default: () => <footer /> }));

// Espía la navegación
const navigate = vi.fn();
vi.mock("react-router-dom", async (original) => ({
  ...(await original()),
  useNavigate: () => navigate,
}));

const login = vi.fn();

const renderizar = () =>
  render(
    <AuthContext.Provider value={{ login }}>
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    </AuthContext.Provider>
  );

// Simula la respuesta del servidor
const respuesta = (ok, data) =>
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok, json: async () => data }));

const llenarYEnviar = async () => {
  await userEvent.type(screen.getByPlaceholderText("Ingresa tu correo electrónico"), "ana@mail.com");
  await userEvent.type(screen.getByPlaceholderText("Ingresa tu contraseña"), "123456");
  await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));
};

describe("Login", () => {
  beforeEach(() => {
    navigate.mockClear();
    login.mockClear();
  });

  it("muestra el formulario", () => {
    renderizar();
    expect(screen.getByRole("heading", { name: "Iniciar Sesión" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Ingresa tu correo electrónico")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Ingresa tu contraseña")).toBeInTheDocument();
  });

  it("envía correo y contraseña al servidor", async () => {
    respuesta(true, { usuario: { id: 1, rol: 2 } });
    renderizar();
    await llenarYEnviar();

    const [url, opciones] = fetch.mock.calls[0];
    expect(url).toContain("/api/login");
    expect(JSON.parse(opciones.body)).toEqual({ correo: "ana@mail.com", password: "123456" });
  });

  it("un administrador entra y va a /admin", async () => {
    respuesta(true, { usuario: { id: 1, rol: 1 } });
    renderizar();
    await llenarYEnviar();
    expect(login).toHaveBeenCalledWith({ id: 1, rol: 1 });
    expect(navigate).toHaveBeenCalledWith("/admin");
  });

  it("cualquier otro usuario también va a /admin", async () => {
    respuesta(true, { usuario: { id: 2, rol: 3 } });
    renderizar();
    await llenarYEnviar();
    expect(login).toHaveBeenCalledWith({ id: 2, rol: 3 });
    expect(navigate).toHaveBeenCalledWith("/admin");
  });

  it("muestra el error si las credenciales son incorrectas", async () => {
    respuesta(false, { error: "Credenciales inválidas" });
    renderizar();
    await llenarYEnviar();
    expect(await screen.findByText("Credenciales inválidas")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("muestra un error si no hay conexión", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    renderizar();
    await llenarYEnviar();
    expect(await screen.findByText("Error de conexión con el servidor")).toBeInTheDocument();
  });

  it("el botón Registrarse lleva a /registrarse", async () => {
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: "Registrarse" }));
    expect(navigate).toHaveBeenCalledWith("/registrarse");
  });
});

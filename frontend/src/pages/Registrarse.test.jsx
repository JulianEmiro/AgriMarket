import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Registrarse from "./Registrarse";
import { AuthContext } from "../context/AuthContext";

vi.mock("../components/Navbar", () => ({ default: () => <nav /> }));
vi.mock("../components/Footer", () => ({ default: () => <footer /> }));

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
        <Registrarse />
      </MemoryRouter>
    </AuthContext.Provider>
  );

const llenarFormulario = async ({ confirmar = "secreto1" } = {}) => {
  await userEvent.type(screen.getByLabelText("Nombres"), "Ana");
  await userEvent.type(screen.getByLabelText("Apellidos"), "Pérez");
  await userEvent.type(screen.getByLabelText("Número de documento"), "1003510994");
  await userEvent.selectOptions(screen.getByLabelText("Género"), "2");
  await userEvent.type(screen.getByLabelText("Correo Electrónico"), "Ana@Mail.com");
  await userEvent.type(screen.getByLabelText("Contraseña"), "secreto1");
  await userEvent.type(screen.getByLabelText("Confirmar contraseña"), confirmar);
};

const enviar = () => userEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

describe("Registrarse", () => {
  beforeEach(() => {
    navigate.mockClear();
    login.mockClear();
  });

  it("muestra los errores si el formulario está vacío", async () => {
    vi.stubGlobal("fetch", vi.fn());
    renderizar();
    await enviar();

    expect(screen.getByText("Ingresa tus nombres")).toBeInTheDocument();
    expect(screen.getByText("Ingresa tu correo")).toBeInTheDocument();
    expect(screen.getByText("Selecciona una opción")).toBeInTheDocument();
    expect(screen.getByText("Mínimo 6 caracteres")).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("valida que las contraseñas coincidan", async () => {
    renderizar();
    await llenarFormulario({ confirmar: "otra123" });
    await enviar();
    expect(screen.getByText("Las contraseñas no coinciden")).toBeInTheDocument();
  });

  it("el documento solo acepta números", async () => {
    renderizar();
    await userEvent.type(screen.getByLabelText("Número de documento"), "12ab34");
    expect(screen.getByLabelText("Número de documento")).toHaveValue("1234");
  });

  it("el botón del ojo muestra la contraseña", async () => {
    renderizar();
    const password = screen.getByLabelText("Contraseña");
    expect(password).toHaveAttribute("type", "password");
    await userEvent.click(screen.getByTitle("Mostrar contraseña"));
    expect(password).toHaveAttribute("type", "text");
  });

  it("crea la cuenta, inicia sesión y redirige", async () => {
    const usuario = { id: 5, rol: 2 };
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({ ok: true, json: async () => ({}) }) // registro
        .mockResolvedValueOnce({ ok: true, json: async () => ({ usuario }) }) // login
    );
    renderizar();
    await llenarFormulario();
    await enviar();

    const cuerpo = JSON.parse(fetch.mock.calls[0][1].body);
    expect(cuerpo.correo).toBe("ana@mail.com"); // se guarda en minúsculas
    expect(cuerpo.rol_id).toBe(2);
    expect(login).toHaveBeenCalledWith(usuario);
    expect(navigate).toHaveBeenCalledWith("/admin");
  });

  it("muestra el error que devuelve el servidor", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: "El correo ya existe" }) })
    );
    renderizar();
    await llenarFormulario();
    await enviar();
    expect(await screen.findByText("El correo ya existe")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });
});

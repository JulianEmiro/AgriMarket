import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FavoritosProvider, useFavoritos } from "./FavoritosContext";

// Evita mostrar los toasts reales durante las pruebas
vi.mock("react-hot-toast", () => ({ toast: { success: vi.fn() } }));

const producto = { id: 7, nombre: "Mango" };

// Componente de prueba que usa el contexto
function Prueba() {
  const { favoritos, esFavorito, alternarFavorito } = useFavoritos();
  return (
    <div>
      <span>Total: {favoritos.length}</span>
      <span>{esFavorito(producto.id) ? "Es favorito" : "No es favorito"}</span>
      <button onClick={() => alternarFavorito(producto)}>Alternar</button>
    </div>
  );
}

const renderizar = () =>
  render(
    <FavoritosProvider>
      <Prueba />
    </FavoritosProvider>
  );

describe("FavoritosContext", () => {
  it("empieza sin favoritos", () => {
    renderizar();
    expect(screen.getByText("Total: 0")).toBeInTheDocument();
    expect(screen.getByText("No es favorito")).toBeInTheDocument();
  });

  it("agrega y quita un favorito", async () => {
    renderizar();
    const boton = screen.getByRole("button", { name: "Alternar" });

    await userEvent.click(boton);
    expect(screen.getByText("Es favorito")).toBeInTheDocument();
    expect(screen.getByText("Total: 1")).toBeInTheDocument();

    await userEvent.click(boton);
    expect(screen.getByText("No es favorito")).toBeInTheDocument();
  });

  it("guarda los favoritos en localStorage", async () => {
    renderizar();
    await userEvent.click(screen.getByRole("button", { name: "Alternar" }));
    expect(JSON.parse(localStorage.getItem("agrimarket_favoritos_v1"))).toEqual([7]);
  });

  it("carga los favoritos guardados previamente", () => {
    localStorage.setItem("agrimarket_favoritos_v1", JSON.stringify([7]));
    renderizar();
    expect(screen.getByText("Es favorito")).toBeInTheDocument();
  });
});

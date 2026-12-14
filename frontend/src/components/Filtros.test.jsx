import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Filtros from "./Filtros";

describe("Filtros", () => {
  const categorias = ["todos", "Frutas", "Verduras"];

  it("muestra un botón por categoría ('todos' se ve como 'Todos')", () => {
    render(<Filtros categorias={categorias} categoriaSeleccionada="todos" onCambiarCategoria={() => {}} />);
    expect(screen.getAllByRole("button")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Todos" })).toBeInTheDocument();
  });

  it("resalta la categoría seleccionada", () => {
    render(<Filtros categorias={categorias} categoriaSeleccionada="Frutas" onCambiarCategoria={() => {}} />);
    expect(screen.getByRole("button", { name: "Frutas" })).toHaveClass("bg-[#14432F]");
    expect(screen.getByRole("button", { name: "Verduras" })).not.toHaveClass("bg-[#14432F]");
  });

  it("avisa la categoría elegida al hacer clic", async () => {
    const onCambiar = vi.fn();
    render(<Filtros categorias={categorias} categoriaSeleccionada="todos" onCambiarCategoria={onCambiar} />);
    await userEvent.click(screen.getByRole("button", { name: "Verduras" }));
    expect(onCambiar).toHaveBeenCalledWith("Verduras");
  });
});

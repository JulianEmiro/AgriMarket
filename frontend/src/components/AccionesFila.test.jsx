import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AccionesFila from "./AccionesFila";

describe("AccionesFila", () => {
  it("muestra los botones con el nombre en su etiqueta accesible", () => {
    render(<AccionesFila nombre="Tomate" onEditar={() => {}} onEliminar={() => {}} />);
    expect(screen.getByRole("button", { name: "Editar Tomate" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Eliminar Tomate" })).toBeInTheDocument();
  });

  it("llama a onEditar y onEliminar al hacer clic", async () => {
    const onEditar = vi.fn();
    const onEliminar = vi.fn();
    render(<AccionesFila onEditar={onEditar} onEliminar={onEliminar} />);

    await userEvent.click(screen.getByRole("button", { name: "Editar" }));
    await userEvent.click(screen.getByRole("button", { name: "Eliminar" }));

    expect(onEditar).toHaveBeenCalledTimes(1);
    expect(onEliminar).toHaveBeenCalledTimes(1);
  });
});

import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Modal from "./Modal";

describe("Modal", () => {
  it("no muestra nada si está cerrado", () => {
    render(<Modal isOpen={false} onClose={() => {}}>Contenido</Modal>);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("muestra el título y el contenido si está abierto", () => {
    render(
      <Modal isOpen onClose={() => {}} title="Mi modal">
        <p>Hola</p>
      </Modal>
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Mi modal" })).toBeInTheDocument();
    expect(screen.getByText("Hola")).toBeInTheDocument();
  });

  it("llama a onClose al hacer clic en 'Cerrar'", async () => {
    const onClose = vi.fn();
    render(<Modal isOpen onClose={onClose}>X</Modal>);
    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("llama a onClose al presionar Escape", async () => {
    const onClose = vi.fn();
    render(<Modal isOpen onClose={onClose}>X</Modal>);
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("bloquea el scroll del fondo mientras está abierto", () => {
    const { unmount } = render(<Modal isOpen onClose={() => {}}>X</Modal>);
    expect(document.body.style.overflow).toBe("hidden");
    unmount();
    expect(document.body.style.overflow).toBe("");
  });
});

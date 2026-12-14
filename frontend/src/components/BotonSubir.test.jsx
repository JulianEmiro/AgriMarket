import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BotonSubir from "./BotonSubir";

describe("BotonSubir", () => {
  it("está oculto arriba de la página y aparece al bajar", () => {
    render(<BotonSubir />);
    const boton = screen.getByRole("button", { name: "Volver al inicio de la página" });
    expect(boton).toHaveClass("opacity-0");

    window.scrollY = 800;
    fireEvent.scroll(window);
    expect(boton).toHaveClass("opacity-100");
    window.scrollY = 0;
  });

  it("sube al inicio al hacer clic", async () => {
    window.scrollTo = vi.fn();
    window.matchMedia = vi.fn().mockReturnValue({ matches: false });
    render(<BotonSubir />);
    await userEvent.click(screen.getByRole("button", { name: "Volver al inicio de la página" }));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });
});

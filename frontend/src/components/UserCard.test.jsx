import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import UserCard from "./UserCard";

describe("UserCard", () => {
  it("muestra nombre, iniciales, rol y correo", () => {
    render(
      <UserCard usuario={{ nombres: "Ana María", apellidos: "Pérez Gómez", rol: 1, correo: "ana@mail.com" }} />
    );
    expect(screen.getByText("Ana Pérez")).toBeInTheDocument();
    expect(screen.getByText("AP")).toBeInTheDocument();
    expect(screen.getByText("Administrador")).toBeInTheDocument();
    expect(screen.getByText("ana@mail.com")).toBeInTheDocument();
  });

  it("no repite el nombre si nombre y apellido son iguales", () => {
    render(<UserCard usuario={{ nombres: "admin", apellidos: "admin", rol: 3 }} />);
    expect(screen.getByRole("heading")).toHaveTextContent(/^admin$/);
    expect(screen.getByText("Agricultor Aliado")).toBeInTheDocument();
  });

  it("usa valores por defecto si no hay usuario", () => {
    render(<UserCard />);
    expect(screen.getByText("Usuario")).toBeInTheDocument();
    expect(screen.getByText("?")).toBeInTheDocument();
    expect(screen.getByText("Cliente")).toBeInTheDocument();
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useContext } from "react";
import { CarritoProvider, CarritoContext } from "./CarritoContext";

vi.mock("react-hot-toast", () => {
  const toast = vi.fn();
  toast.success = vi.fn();
  toast.error = vi.fn();
  return { toast };
});
import { toast } from "react-hot-toast";

const PRODUCTOS = [
  { id: 1, nombre: "Tomate", precio: 3000, stock: 5, estado_id: 1, categoria: "Verduras" },
  { id: 2, nombre: "Mango", precio: 4000, stock: 0, estado_id: 1, categoria: "Frutas" },
  { id: 3, nombre: "Papa", precio: 2000, stock: 10, estado_id: 1, categoria: null },
];

// Simula el backend: /productos y /estados
const mockBackend = () =>
  vi.stubGlobal(
    "fetch",
    vi.fn((url) =>
      Promise.resolve({
        ok: true,
        json: async () => (url.includes("/estados") ? [{ id: 1, nombre: "Activo" }] : PRODUCTOS),
      })
    )
  );

function Prueba() {
  const ctx = useContext(CarritoContext);
  const total = ctx.carrito.reduce((s, p) => s + p.precio * p.cantidad, 0);
  return (
    <div>
      <span>{ctx.loading ? "Cargando" : "Listo"}</span>
      <span>Categorías: {ctx.categorias.join(",")}</span>
      <span>Filtrados: {ctx.productosFiltrados.length}</span>
      <span>Items: {ctx.carrito.reduce((s, p) => s + p.cantidad, 0)}</span>
      <span>Total: {total}</span>
      <button onClick={() => ctx.agregarAlCarrito(PRODUCTOS[0])}>Agregar tomate</button>
      <button onClick={() => ctx.agregarAlCarrito(PRODUCTOS[1])}>Agregar mango</button>
      <button onClick={() => ctx.eliminarDelCarrito(1)}>Quitar uno</button>
      <button onClick={() => ctx.eliminarDelCarrito(1, true)}>Quitar todo</button>
      <button onClick={() => ctx.setCategoriaSeleccionada("Frutas")}>Ver frutas</button>
    </div>
  );
}

const renderizar = async () => {
  render(
    <CarritoProvider>
      <Prueba />
    </CarritoProvider>
  );
  await screen.findByText("Listo");
};

describe("CarritoContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockBackend();
  });

  it("carga los productos y arma las categorías", async () => {
    await renderizar();
    expect(screen.getByText("Categorías: todos,Frutas,Verduras,general")).toBeInTheDocument();
    expect(screen.getByText("Filtrados: 3")).toBeInTheDocument();
  });

  it("filtra los productos por categoría", async () => {
    await renderizar();
    await userEvent.click(screen.getByRole("button", { name: "Ver frutas" }));
    expect(screen.getByText("Filtrados: 1")).toBeInTheDocument();
  });

  it("agrega productos y suma la cantidad y el total", async () => {
    await renderizar();
    const agregar = screen.getByRole("button", { name: "Agregar tomate" });
    await userEvent.click(agregar);
    await userEvent.click(agregar);
    expect(screen.getByText("Items: 2")).toBeInTheDocument();
    expect(screen.getByText("Total: 6000")).toBeInTheDocument();
    expect(toast.success).toHaveBeenCalledWith("Producto agregado al carrito");
  });

  it("no agrega un producto agotado", async () => {
    await renderizar();
    await userEvent.click(screen.getByRole("button", { name: "Agregar mango" }));
    expect(screen.getByText("Items: 0")).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith("Producto agotado");
  });

  it("quita de a uno o todo el producto", async () => {
    await renderizar();
    const agregar = screen.getByRole("button", { name: "Agregar tomate" });
    await userEvent.click(agregar);
    await userEvent.click(agregar);
    await userEvent.click(agregar);

    await userEvent.click(screen.getByRole("button", { name: "Quitar uno" }));
    expect(screen.getByText("Items: 2")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Quitar todo" }));
    expect(screen.getByText("Items: 0")).toBeInTheDocument();
  });

  it("guarda el carrito en localStorage", async () => {
    await renderizar();
    await userEvent.click(screen.getByRole("button", { name: "Agregar tomate" }));
    const guardado = JSON.parse(localStorage.getItem("agrimarket_carrito_v1"));
    expect(guardado).toHaveLength(1);
    expect(guardado[0]).toMatchObject({ id: 1, cantidad: 1 });
  });

  it("ajusta el carrito guardado al stock y quita productos agotados", async () => {
    localStorage.setItem(
      "agrimarket_carrito_v1",
      JSON.stringify([
        { id: 1, nombre: "Tomate", precio: 3000, cantidad: 9 }, // stock real 5
        { id: 2, nombre: "Mango", precio: 4000, cantidad: 1 }, // agotado
      ])
    );
    await renderizar();
    // Tomate queda en 5 (su stock) y el mango agotado se quita
    await waitFor(() => expect(screen.getByText("Items: 5")).toBeInTheDocument());
  });

  it("muestra un error si el servidor falla", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    vi.spyOn(console, "error").mockImplementation(() => {});
    await renderizar();
    expect(toast.error).toHaveBeenCalledWith("Error al cargar productos");
  });
});

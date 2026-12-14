import { describe, it, expect } from "vitest";
import { obtenerDescuento, esOferta, precioAntes, formatoPrecio } from "./ofertas";

describe("obtenerDescuento", () => {
  it("lee el porcentaje de la etiqueta", () => {
    expect(obtenerDescuento("-20%")).toBe(20);
    expect(obtenerDescuento("15 %")).toBe(15);
  });

  it("devuelve null si no hay porcentaje válido", () => {
    expect(obtenerDescuento(null)).toBeNull();
    expect(obtenerDescuento("Nuevo")).toBeNull();
    expect(obtenerDescuento("0%")).toBeNull();
    expect(obtenerDescuento("95%")).toBeNull();
  });
});

describe("esOferta", () => {
  it("es oferta con porcentaje o con la palabra 'Oferta'", () => {
    expect(esOferta({ etiqueta: "-10%" })).toBe(true);
    expect(esOferta({ etiqueta: " oferta " })).toBe(true);
  });

  it("no es oferta con otra etiqueta o sin producto", () => {
    expect(esOferta({ etiqueta: "Orgánico" })).toBe(false);
    expect(esOferta(undefined)).toBe(false);
  });
});

describe("precioAntes", () => {
  it("calcula el precio original redondeado a la centena", () => {
    // 8000 con 20% de descuento → 10000 antes
    expect(precioAntes({ precio: 8000, etiqueta: "-20%" })).toBe(10000);
  });

  it("devuelve null si no hay descuento", () => {
    expect(precioAntes({ precio: 8000, etiqueta: "Oferta" })).toBeNull();
  });
});

describe("formatoPrecio", () => {
  it("antepone el signo $", () => {
    expect(formatoPrecio(500)).toBe("$500");
  });
});

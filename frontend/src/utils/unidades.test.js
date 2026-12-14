import { describe, it, expect } from "vitest";
import { obtenerUnidad, sufijoUnidad, UNIDAD_POR_DEFECTO } from "./unidades";

describe("unidades", () => {
  it("encuentra una unidad por su valor", () => {
    expect(obtenerUnidad("litro").nombre).toBe("Litro");
  });

  it("usa la unidad por defecto si el valor no existe", () => {
    expect(obtenerUnidad("inventada").valor).toBe(UNIDAD_POR_DEFECTO);
  });

  it("devuelve el sufijo para mostrar junto al precio", () => {
    expect(sufijoUnidad({ unidad: "unidad" })).toBe("unid.");
    expect(sufijoUnidad({})).toBe("kg");
  });
});

// Se ejecuta antes de cada archivo de pruebas.
// Agrega los "matchers" de jest-dom: toBeInTheDocument, toHaveClass, etc.
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Desmonta lo renderizado, limpia el almacenamiento y restaura fetch entre pruebas
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

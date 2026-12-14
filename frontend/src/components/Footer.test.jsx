import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Footer from "./Footer";

describe("Footer", () => {
  it("muestra la marca y el enlace de WhatsApp", () => {
    render(<Footer />);
    expect(screen.getByText("AgrilMarket")).toBeInTheDocument();
    const whatsapp = screen.getByRole("link", { name: /WhatsApp/ });
    expect(whatsapp).toHaveAttribute("href", "https://wa.link/rnqsri");
    expect(whatsapp).toHaveAttribute("target", "_blank");
  });
});

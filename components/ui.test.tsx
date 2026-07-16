import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState, ErrorState, StatusBadge } from "./ui";

describe("global states", () => {
  it("muestra estados vacios y errores comprensibles", () => {
    const { rerender } = render(<EmptyState title="Sin modelos" description="No hay artefactos cargados." />);
    expect(screen.getByText("Sin modelos")).toBeInTheDocument();
    rerender(<ErrorState message="FastAPI no disponible" />);
    expect(screen.getByText("FastAPI no disponible")).toBeInTheDocument();
  });

  it("clasifica visualmente un estado disponible", () => {
    render(<StatusBadge value="AVAILABLE" />);
    expect(screen.getByText("AVAILABLE")).toHaveClass("success");
  });
});

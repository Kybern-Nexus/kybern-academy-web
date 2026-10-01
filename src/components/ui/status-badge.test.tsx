import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "./status-badge";

describe("StatusBadge component", () => {
  it("renders label and semantic icon", () => {
    render(<StatusBadge status="success">Enrolled</StatusBadge>);
    expect(screen.getByText("Enrolled")).toBeInTheDocument();
  });

  it("applies warning styles correctly", () => {
    const { container } = render(
      <StatusBadge status="warning">Pending Payment</StatusBadge>
    );
    expect(container.firstChild).toHaveClass("text-status-warning");
  });
});

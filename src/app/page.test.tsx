import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as academy from "@/lib/api/academy";
import HomePage from "./page";

function renderHome() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <HomePage />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(academy, "listPublicLabs").mockResolvedValue({
    data: [],
    meta: { limit: 2, offset: 0, total: 0 },
  });
  vi.spyOn(academy, "listPublicAlumni").mockResolvedValue({
    data: [],
    meta: { limit: 3, offset: 0, total: 0 },
  });
});

describe("Academy homepage data integrity", () => {
  it("shows an honest empty catalogue without sample programmes or testimonials", async () => {
    vi.spyOn(academy, "listOpenCohorts").mockResolvedValue({
      data: [],
      meta: { limit: 10, offset: 0, total: 0 },
    });
    renderHome();
    expect(
      await screen.findByText("No programmes currently open"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Product Design")).not.toBeInTheDocument();
    expect(screen.queryByText("Tomi Ojo")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("5 out of 5 stars")).not.toBeInTheDocument();
  });

  it("distinguishes a failed request from an empty catalogue and offers retry", async () => {
    vi.spyOn(academy, "listOpenCohorts").mockRejectedValue(
      new Error("Unavailable"),
    );
    renderHome();
    expect(
      await screen.findByText("Programmes are temporarily unavailable"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Try again" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("No programmes currently open"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("Cloud Native Infrastructure & Kubernetes"),
    ).not.toBeInTheDocument();
  });
});

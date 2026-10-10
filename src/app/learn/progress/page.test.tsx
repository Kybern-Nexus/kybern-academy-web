import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Page from "./page";
import { KybernApiError } from "@/lib/errors";
const enrollment = vi.hoisted(() => ({
  query: {
    isLoading: true,
    isSuccess: false,
    data: undefined,
    error: null as Error | null,
    refetch: vi.fn(),
  },
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ isAuthenticated: true, isLoading: false }),
}));
vi.mock("@/components/academy/workspace", async (original) => ({
  ...(await original<typeof import("@/components/academy/workspace")>()),
  useEnrollments: () => enrollment.query,
}));
function mount() {
  render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: { queries: { retry: false, gcTime: 0 } },
        })
      }
    >
      <Page />
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  enrollment.query.isLoading = true;
  enrollment.query.isSuccess = false;
  enrollment.query.error = null;
});
afterEach(cleanup);
it("renders safely before an enrollment has loaded", () => {
  mount();
  expect(screen.getByRole("status")).toBeInTheDocument();
  expect(
    screen.queryByText("No course enrollments yet"),
  ).not.toBeInTheDocument();
});
it("shows a real empty state when no enrollment exists", () => {
  enrollment.query.isLoading = false;
  enrollment.query.isSuccess = true;
  mount();
  expect(screen.getByText("No course enrollments yet")).toBeInTheDocument();
});
it("shows denied access instead of a misleading empty state", () => {
  enrollment.query.isLoading = false;
  enrollment.query.error = new KybernApiError({
    status: 403,
    code: "ACADEMY_FORBIDDEN",
    message: "Denied",
  });
  mount();
  expect(screen.getByText("Access unavailable")).toBeInTheDocument();
  expect(
    screen.queryByText("No course enrollments yet"),
  ).not.toBeInTheDocument();
});
